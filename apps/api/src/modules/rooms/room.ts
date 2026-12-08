import { isCorrect, type AnswerKey, type TemplateType } from "@kamba/questions";
import {
  DEFAULT_MEMORY_MB,
  ROOM_MAX_PLAYERS,
  ROOM_ROUNDS,
  maskEmail,
  type AnswerValue,
  type Level,
  type MemoryOption,
  type PublicQuestion,
  type Reveal,
  type RoomState,
  type RoomStatus,
} from "@kamba/shared";
import { applyTabPenalty, isLate, timedPoints } from "../../scoring/points";

const ATTACK_DAMAGE_MB = 128;
const FAST_ATTACK_DAMAGE_MB = 256;
const MISS_DAMAGE_MB = 256;
const FAST_ANSWER_MS = 6000;

export interface RoomUser {
  id: string;
  email: string;
}

export interface RoundQuestion {
  question: PublicQuestion;
  key: AnswerKey;
  type: TemplateType;
}

interface Player extends RoomUser {
  score: number;
  memoryMb: number;
  maxMemoryMb: number;
  shielded: boolean;
  eliminated: boolean;
  lastDamage: number;
  connected: boolean;
  current: RoundQuestion | null;
  reveal: (Reveal & { points: number }) | null;
}

export interface ScoredAnswer {
  correct: boolean;
  points: number;
  elapsedMs: number;
}

// Pure game state for one room. No timers, sockets or database here: the
// manager drives it and passes the clock in, which keeps it easy to test.
export class Room {
  readonly players = new Map<string, Player>();
  readonly queue: RoomUser[] = [];
  status: RoomStatus = "waiting";
  hostId: string;
  round = 0;
  startsAt: number | null = null;
  deadline: number | null = null;
  roundStartedAt = 0;
  matchId: string | null = null;
  usedTemplates = new Set<string>();

  constructor(
    readonly code: string,
    readonly level: Level,
    readonly isPrivate: boolean,
    readonly minPlayers: number,
    host: RoomUser,
    readonly maxPlayers = ROOM_MAX_PLAYERS,
    readonly totalRounds = ROOM_ROUNDS,
    readonly memoryMb: MemoryOption = DEFAULT_MEMORY_MB,
  ) {
    this.hostId = host.id;
    this.add(host);
  }

  get isOpen(): boolean {
    return this.status === "waiting" || this.status === "starting";
  }

  get isFull(): boolean {
    return this.players.size >= this.maxPlayers;
  }

  get connectedCount(): number {
    return [...this.players.values()].filter((p) => p.connected).length;
  }

  // Players who arrive while the room is full or mid-match wait in line and
  // are let in when a seat frees up or the next match is about to begin.
  join(user: RoomUser): "joined" | "queued" {
    const existing = this.players.get(user.id);
    if (existing) {
      existing.connected = true;
      return "joined";
    }
    if (!this.isOpen || this.isFull) {
      if (!this.queue.some((q) => q.id === user.id)) this.queue.push(user);
      return "queued";
    }
    this.add(user);
    return "joined";
  }

  queuePosition(userId: string): number | null {
    const index = this.queue.findIndex((q) => q.id === userId);
    return index === -1 ? null : index + 1;
  }

  leaveQueue(userId: string): void {
    const index = this.queue.findIndex((q) => q.id === userId);
    if (index !== -1) this.queue.splice(index, 1);
  }

  // Mid-match the seat is kept so a dropped connection can come back.
  leave(userId: string): void {
    this.leaveQueue(userId);
    const player = this.players.get(userId);
    if (!player) return;
    if (this.isOpen || this.status === "finished") {
      this.players.delete(userId);
    } else {
      player.connected = false;
    }
    if (this.hostId === userId) this.pickNewHost();
  }

  admitQueued(): RoomUser[] {
    const admitted: RoomUser[] = [];
    while (this.isOpen && !this.isFull && this.queue.length > 0) {
      const next = this.queue.shift()!;
      this.add(next);
      admitted.push(next);
    }
    return admitted;
  }

  canStart(): boolean {
    return this.isOpen && this.players.size >= this.minPlayers;
  }

  scheduleStart(at: number): void {
    this.status = "starting";
    this.startsAt = at;
  }

  cancelStart(): void {
    this.status = "waiting";
    this.startsAt = null;
  }

  startRound(questions: Map<string, RoundQuestion>, now: number, limitMs: number): void {
    this.round += 1;
    this.status = "playing";
    this.startsAt = null;
    this.roundStartedAt = now;
    this.deadline = now + limitMs;
    for (const player of this.players.values()) {
      player.current = player.eliminated ? null : (questions.get(player.id) ?? null);
      player.reveal = null;
      player.lastDamage = 0;
    }
  }

  answer(
    userId: string,
    variantId: string,
    value: AnswerValue,
    tabHiddenCount: number,
    now: number,
  ): ScoredAnswer | null {
    const player = this.players.get(userId);
    if (this.status !== "playing" || !player?.current || player.reveal || player.eliminated) {
      return null;
    }
    if (player.current.question.variantId !== variantId) return null;

    const limitMs = (this.deadline ?? now) - this.roundStartedAt;
    const elapsedMs = now - this.roundStartedAt;
    const correct =
      isCorrect(player.current.type, player.current.key, value) && !isLate(elapsedMs, limitMs);
    const points = applyTabPenalty(timedPoints({ correct, elapsedMs, limitMs }), tabHiddenCount);

    player.score += points;
    if (correct) {
      const dmg = elapsedMs <= FAST_ANSWER_MS ? FAST_ATTACK_DAMAGE_MB : ATTACK_DAMAGE_MB;
      const target = this.pickAttackTarget(player.id);
      if (target) this.applyDamage(target, dmg);
      if (player.memoryMb >= player.maxMemoryMb) {
        player.shielded = true;
      } else {
        player.memoryMb = Math.min(player.maxMemoryMb, player.memoryMb + ATTACK_DAMAGE_MB);
      }
    } else {
      this.applyDamage(player, MISS_DAMAGE_MB);
    }

    player.reveal = {
      correct,
      points,
      answer: player.current.key.answer,
      explanation: player.current.key.explanation,
    };
    return { correct, points, elapsedMs };
  }

  everyoneAnswered(): boolean {
    return [...this.players.values()]
      .filter((p) => p.connected && p.current && !p.eliminated)
      .every((p) => p.reveal !== null);
  }

  endRound(): void {
    this.status = "reveal";
    this.deadline = null;
    for (const player of this.players.values()) {
      if (player.current && !player.reveal) {
        if (!player.eliminated) this.applyDamage(player, MISS_DAMAGE_MB);
        const { answer, explanation } = player.current.key;
        player.reveal = { correct: false, points: 0, answer, explanation };
      }
    }
  }

  get isLastRound(): boolean {
    return this.round >= this.totalRounds;
  }

  finish(): void {
    this.status = "finished";
    this.deadline = null;
  }

  standings(): Player[] {
    return [...this.players.values()].sort((a, b) => {
      if (a.eliminated !== b.eliminated) return a.eliminated ? 1 : -1;
      if (b.score !== a.score) return b.score - a.score;
      return b.memoryMb - a.memoryMb;
    });
  }

  // After the results screen the room opens again for a rematch. Players who
  // left are dropped and the queue fills the free seats.
  reset(): RoomUser[] {
    for (const [id, player] of this.players) {
      if (!player.connected) this.players.delete(id);
    }
    for (const player of this.players.values()) {
      player.score = 0;
      player.memoryMb = this.memoryMb;
      player.maxMemoryMb = this.memoryMb;
      player.shielded = false;
      player.eliminated = false;
      player.lastDamage = 0;
      player.current = null;
      player.reveal = null;
    }
    this.status = "waiting";
    this.round = 0;
    this.matchId = null;
    this.usedTemplates.clear();
    if (!this.players.has(this.hostId)) this.pickNewHost();
    const admitted = this.admitQueued();
    if (!this.players.has(this.hostId)) this.pickNewHost();
    return admitted;
  }

  snapshotFor(userId: string, now: number): RoomState {
    const me = this.players.get(userId);
    return {
      code: this.code,
      isPrivate: this.isPrivate,
      level: this.level,
      phase: "cards",
      memoryMb: this.memoryMb,
      status: this.status,
      minPlayers: this.minPlayers,
      maxPlayers: this.maxPlayers,
      players: [...this.players.values()].map((p) => ({
        id: p.id,
        handle: maskEmail(p.email),
        score: p.score,
        memoryMb: p.memoryMb,
        maxMemoryMb: p.maxMemoryMb,
        shielded: p.shielded,
        eliminated: p.eliminated,
        lastDamage: p.lastDamage,
        connected: p.connected,
        answered: p.reveal !== null,
        isHost: p.id === this.hostId,
      })),
      round: this.round,
      totalRounds: this.totalRounds,
      startsAt: this.startsAt,
      deadline: this.deadline,
      serverNow: now,
      question: this.status === "playing" ? (me?.current?.question ?? null) : null,
      reveal: me?.reveal ?? null,
    };
  }

  private add(user: RoomUser): void {
    this.players.set(user.id, {
      ...user,
      score: 0,
      memoryMb: this.memoryMb,
      maxMemoryMb: this.memoryMb,
      shielded: false,
      eliminated: false,
      lastDamage: 0,
      connected: true,
      current: null,
      reveal: null,
    });
  }

  private pickAttackTarget(attackerId: string): Player | null {
    const opponents = [...this.players.values()].filter(
      (p) => p.id !== attackerId && p.connected && !p.eliminated,
    );
    if (opponents.length === 0) return null;
    opponents.sort((a, b) => b.memoryMb - a.memoryMb || b.score - a.score);
    return opponents[0]!;
  }

  private applyDamage(target: Player, amount: number): void {
    if (target.eliminated) return;
    if (target.shielded) {
      target.shielded = false;
      return;
    }
    target.memoryMb = Math.max(0, target.memoryMb - amount);
    target.lastDamage += amount;
    if (target.memoryMb === 0) target.eliminated = true;
  }

  private pickNewHost(): void {
    const next = [...this.players.values()].find((p) => p.connected);
    if (next) this.hostId = next.id;
  }
}
