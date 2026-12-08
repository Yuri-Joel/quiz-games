import { findTemplates, instantiate, type Template } from "@kamba/questions";
import {
  ROOM_CODE_ALPHABET,
  ROOM_CODE_LENGTH,
  TIME_LIMIT_SECONDS,
  type AnswerValue,
  type Level,
  type QueueStatus,
  type RoomAck,
} from "@kamba/shared";
import type { FastifyInstance } from "fastify";
import { randomInt } from "node:crypto";
import type { Prisma } from "../../generated/prisma/client";
import { toDbEnum } from "../../lib/enums";
import { randomSeed } from "../../lib/tokens";
import { ANSWER_GRACE_MS } from "../../scoring/points";
import { createVariant } from "../questions/service";
import { canOpenRoom, type RoomLimits } from "./limits";
import { Room, type RoomUser, type RoundQuestion } from "./room";

const PUBLIC_START_DELAY_MS = 10_000;
const PRIVATE_START_DELAY_MS = 3_000;
const REVEAL_MS = 5_000;
const RESULTS_MS = 15_000;
const RECONNECT_GRACE_MS = 8_000;

interface QueuedRequest {
  user: RoomUser;
  level: Level;
  isPrivate: boolean;
}

export interface RoomEvents {
  state: (userId: string, room: Room) => void;
  queue: (userId: string, status: QueueStatus) => void;
  admitted: (userId: string, code: string) => void;
}

// Room state lives in this process. Running more than one API instance needs
// the Socket.IO Redis adapter and room ownership in Redis first.
export class RoomManager {
  private readonly rooms = new Map<string, Room>();
  private readonly roomOfUser = new Map<string, string>();
  private readonly serverQueue: QueuedRequest[] = [];
  private readonly timers = new Map<string, NodeJS.Timeout>();
  private readonly leaveTimers = new Map<string, NodeJS.Timeout>();

  constructor(
    private readonly app: FastifyInstance,
    private readonly limits: RoomLimits,
    private readonly minPlayers: number,
    private readonly events: RoomEvents,
  ) {}

  stats() {
    const rooms = [...this.rooms.values()];
    return {
      rooms: rooms.length,
      privateRooms: rooms.filter((r) => r.isPrivate).length,
      players: rooms.reduce((sum, r) => sum + r.players.size, 0),
      queued: this.serverQueue.length + rooms.reduce((sum, r) => sum + r.queue.length, 0),
    };
  }

  quickJoin(user: RoomUser, level: Level): RoomAck {
    const current = this.currentRoom(user.id);
    if (current) return { ok: true, code: current.code };

    const open = [...this.rooms.values()].find(
      (r) => !r.isPrivate && r.level === level && r.isOpen && !r.isFull,
    );
    if (open) return this.join(user, open.code);
    return this.open(user, level, false);
  }

  createPrivate(user: RoomUser, level: Level): RoomAck {
    const current = this.currentRoom(user.id);
    if (current) return { ok: true, code: current.code };
    return this.open(user, level, true);
  }

  join(user: RoomUser, code: string): RoomAck {
    const room = this.rooms.get(code);
    if (!room) return { ok: false, error: "room-not-found" };
    const current = this.currentRoom(user.id);
    if (current && current.code !== code) this.leave(user.id);

    this.cancelLeave(user.id);
    const result = room.join(user);
    if (result === "queued") {
      const status = this.roomQueueStatus(room, user.id);
      this.events.queue(user.id, status);
      return { ok: true, queue: status };
    }
    this.roomOfUser.set(user.id, code);
    this.afterChange(room);
    return { ok: true, code };
  }

  start(userId: string): RoomAck {
    const room = this.currentRoom(userId);
    if (!room) return { ok: false, error: "not-in-room" };
    if (room.hostId !== userId) return { ok: false, error: "not-host" };
    if (room.status !== "waiting") return { ok: false, error: "already-started" };
    if (!room.canStart()) return { ok: false, error: "not-enough-players" };
    this.scheduleStart(room, PRIVATE_START_DELAY_MS);
    return { ok: true, code: room.code };
  }

  async answer(
    userId: string,
    variantId: string,
    value: AnswerValue,
    tabHiddenCount: number,
  ): Promise<RoomAck> {
    const room = this.currentRoom(userId);
    if (!room) return { ok: false, error: "not-in-room" };
    const scored = room.answer(userId, variantId, value, tabHiddenCount, Date.now());
    if (!scored) return { ok: false, error: "answer-rejected" };

    if (room.matchId) {
      await this.app.prisma.answer.create({
        data: {
          userId,
          variantId,
          matchId: room.matchId,
          mode: "ONLINE",
          value: value as Prisma.InputJsonValue,
          correct: scored.correct,
          points: scored.points,
          sentAt: new Date(room.roundStartedAt),
          elapsedMs: scored.elapsedMs,
          tabHidden: tabHiddenCount,
        },
      });
    }
    if (room.everyoneAnswered()) this.endRound(room);
    else this.broadcast(room);
    return { ok: true, code: room.code };
  }

  leave(userId: string): void {
    this.cancelLeave(userId);
    this.leaveServerQueue(userId);
    for (const room of this.rooms.values()) room.leaveQueue(userId);

    const room = this.currentRoom(userId);
    if (!room) return;
    room.leave(userId);
    if (!room.players.has(userId)) this.roomOfUser.delete(userId);
    this.afterChange(room);
  }

  // A reload drops the socket for a moment; only leave if they do not return.
  disconnected(userId: string): void {
    this.cancelLeave(userId);
    this.leaveTimers.set(
      userId,
      setTimeout(() => this.leave(userId), RECONNECT_GRACE_MS),
    );
  }

  reconnected(userId: string): void {
    this.cancelLeave(userId);
    const room = this.currentRoom(userId);
    if (room) this.events.state(userId, room);
  }

  leaveServerQueue(userId: string): void {
    const index = this.serverQueue.findIndex((q) => q.user.id === userId);
    if (index === -1) return;
    this.serverQueue.splice(index, 1);
    this.notifyServerQueue();
  }

  closeAll(): void {
    for (const timer of [...this.timers.values(), ...this.leaveTimers.values()]) {
      clearTimeout(timer);
    }
  }

  private open(user: RoomUser, level: Level, isPrivate: boolean): RoomAck {
    const blocked = canOpenRoom(this.limits, this.stats(), isPrivate);
    if (blocked) {
      if (!this.serverQueue.some((q) => q.user.id === user.id)) {
        this.serverQueue.push({ user, level, isPrivate });
      }
      const status = this.serverQueueStatus(user.id);
      this.events.queue(user.id, status);
      return { ok: true, queue: status };
    }

    const room = new Room(this.newCode(), level, isPrivate, this.minPlayers, user);
    this.rooms.set(room.code, room);
    this.roomOfUser.set(user.id, room.code);
    this.afterChange(room);
    return { ok: true, code: room.code };
  }

  private afterChange(room: Room): void {
    if (room.players.size === 0 && room.isOpen) {
      this.closeRoom(room);
      return;
    }
    for (const user of room.admitQueued()) this.admit(user, room);

    if (room.status === "starting" && !room.canStart()) {
      this.clearTimer(room.code);
      room.cancelStart();
    }
    if (room.status === "waiting" && !room.isPrivate && room.canStart()) {
      this.scheduleStart(room, PUBLIC_START_DELAY_MS);
    }
    this.broadcast(room);
    this.notifyRoomQueue(room);
  }

  private scheduleStart(room: Room, delayMs: number): void {
    room.scheduleStart(Date.now() + delayMs);
    this.setTimer(room.code, delayMs, () => void this.startMatch(room));
    this.broadcast(room);
  }

  private async startMatch(room: Room): Promise<void> {
    if (!room.canStart()) {
      room.cancelStart();
      this.broadcast(room);
      return;
    }
    const match = await this.app.prisma.match.create({
      data: {
        mode: "ONLINE",
        roomCode: room.code,
        isPrivate: room.isPrivate,
        level: toDbEnum(room.level),
        status: "RUNNING",
        startedAt: new Date(),
        players: { create: [...room.players.keys()].map((userId) => ({ userId })) },
      },
    });
    room.matchId = match.id;
    await this.nextRound(room);
  }

  private async nextRound(room: Room): Promise<void> {
    const template = this.pickTemplate(room);
    room.usedTemplates.add(template.id);

    const questions = new Map<string, RoundQuestion>();
    for (const player of room.players.values()) {
      if (!player.connected) continue;
      // Same template for everyone, a different variation per player.
      const seed = randomSeed();
      const question = await createVariant(this.app.prisma, template, seed, seed);
      const { key } = instantiate(template, seed, seed);
      questions.set(player.id, { question, key, type: template.type });
    }

    const limitMs = TIME_LIMIT_SECONDS[room.level] * 1000;
    room.startRound(questions, Date.now(), limitMs);
    this.setTimer(room.code, limitMs + ANSWER_GRACE_MS, () => this.endRound(room));
    this.broadcast(room);
  }

  private endRound(room: Room): void {
    if (room.status !== "playing") return;
    room.endRound();
    this.broadcast(room);
    this.setTimer(room.code, REVEAL_MS, () => {
      if (room.isLastRound) void this.finishMatch(room);
      else void this.nextRound(room);
    });
  }

  private async finishMatch(room: Room): Promise<void> {
    room.finish();
    this.broadcast(room);
    if (room.matchId) {
      const standings = room.standings();
      await this.app.prisma.$transaction([
        this.app.prisma.match.update({
          where: { id: room.matchId },
          data: { status: "FINISHED", endedAt: new Date() },
        }),
        ...standings.map((player, index) =>
          this.app.prisma.matchPlayer.updateMany({
            where: { matchId: room.matchId!, userId: player.id },
            data: { score: player.score, placement: index + 1 },
          }),
        ),
      ]);
    }
    this.setTimer(room.code, RESULTS_MS, () => {
      for (const [id, player] of room.players) {
        if (!player.connected) this.roomOfUser.delete(id);
      }
      for (const user of room.reset()) this.admit(user, room);
      this.afterChange(room);
    });
  }

  private closeRoom(room: Room): void {
    this.clearTimer(room.code);
    this.rooms.delete(room.code);
    for (const queued of room.queue) {
      this.events.queue(queued.id, { position: 1, reason: "room-busy", code: null });
    }
    this.drainServerQueue();
  }

  // A room closed, so there may be space for the people waiting longest.
  private drainServerQueue(): void {
    while (this.serverQueue.length > 0) {
      const next = this.serverQueue[0]!;
      if (canOpenRoom(this.limits, this.stats(), next.isPrivate)) break;
      this.serverQueue.shift();
      const ack = next.isPrivate
        ? this.createPrivate(next.user, next.level)
        : this.quickJoin(next.user, next.level);
      if ("code" in ack) this.events.admitted(next.user.id, ack.code);
    }
    this.notifyServerQueue();
  }

  private admit(user: RoomUser, room: Room): void {
    this.roomOfUser.set(user.id, room.code);
    this.events.admitted(user.id, room.code);
  }

  private broadcast(room: Room): void {
    for (const id of room.players.keys()) this.events.state(id, room);
  }

  private notifyRoomQueue(room: Room): void {
    for (const queued of room.queue) {
      this.events.queue(queued.id, this.roomQueueStatus(room, queued.id));
    }
  }

  private notifyServerQueue(): void {
    for (const queued of this.serverQueue) {
      this.events.queue(queued.user.id, this.serverQueueStatus(queued.user.id));
    }
  }

  private roomQueueStatus(room: Room, userId: string): QueueStatus {
    return {
      position: room.queuePosition(userId) ?? 1,
      reason: room.isOpen ? "room-full" : "room-busy",
      code: room.code,
    };
  }

  private serverQueueStatus(userId: string): QueueStatus {
    const index = this.serverQueue.findIndex((q) => q.user.id === userId);
    return { position: index + 1, reason: "server-full", code: null };
  }

  private pickTemplate(room: Room): Template {
    const pool = findTemplates({ level: room.level });
    const fresh = pool.filter((t) => !room.usedTemplates.has(t.id));
    const choices = fresh.length > 0 ? fresh : pool;
    return choices[randomInt(choices.length)]!;
  }

  private currentRoom(userId: string): Room | undefined {
    const code = this.roomOfUser.get(userId);
    return code ? this.rooms.get(code) : undefined;
  }

  private newCode(): string {
    let code: string;
    do {
      code = Array.from(
        { length: ROOM_CODE_LENGTH },
        () => ROOM_CODE_ALPHABET[randomInt(ROOM_CODE_ALPHABET.length)],
      ).join("");
    } while (this.rooms.has(code));
    return code;
  }

  private setTimer(code: string, ms: number, run: () => void): void {
    this.clearTimer(code);
    this.timers.set(
      code,
      setTimeout(() => {
        this.timers.delete(code);
        run();
      }, ms),
    );
  }

  private clearTimer(code: string): void {
    const timer = this.timers.get(code);
    if (timer) clearTimeout(timer);
    this.timers.delete(code);
  }

  private cancelLeave(userId: string): void {
    const timer = this.leaveTimers.get(userId);
    if (timer) clearTimeout(timer);
    this.leaveTimers.delete(userId);
  }
}
