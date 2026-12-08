import { getTemplate, instantiate } from "@kamba/questions";
import { describe, expect, it } from "vitest";
import { canOpenRoom } from "../src/modules/rooms/limits";
import { Room, type RoundQuestion } from "../src/modules/rooms/room";

const user = (n: number) => ({ id: `u${n}`, email: `dev${n}@kamba.ao` });

function roomWith(players: number, minPlayers = 2, maxPlayers = 4) {
  const room = new Room("ABC234", "kamba", true, minPlayers, user(1), maxPlayers, 2);
  for (let n = 2; n <= players; n++) room.join(user(n));
  return room;
}

function questionsFor(room: Room): Map<string, RoundQuestion> {
  const template = getTemplate("closure-counter")!;
  const result = new Map<string, RoundQuestion>();
  for (const id of room.players.keys()) {
    const seed = Number(id.slice(1));
    const { question, key } = instantiate(template, seed);
    result.set(id, { question: { variantId: `v-${id}`, ...question }, key, type: template.type });
  }
  return result;
}

describe("Room", () => {
  it("queues players when the room is full and lets them in when a seat frees", () => {
    const room = roomWith(4);
    expect(room.join(user(5))).toBe("queued");
    expect(room.queuePosition("u5")).toBe(1);

    room.leave("u2");
    expect(room.admitQueued().map((u) => u.id)).toEqual(["u5"]);
    expect(room.players.has("u5")).toBe(true);
  });

  it("queues players who arrive mid-match and admits them on reset", () => {
    const room = roomWith(2);
    room.startRound(questionsFor(room), 0, 20_000);
    expect(room.join(user(3))).toBe("queued");

    room.finish();
    expect(room.reset().map((u) => u.id)).toEqual(["u3"]);
    expect(room.status).toBe("waiting");
  });

  it("only starts with the minimum number of players", () => {
    expect(roomWith(1).canStart()).toBe(false);
    expect(roomWith(2).canStart()).toBe(true);
  });

  it("gives each player their own variation and scores by time", () => {
    const room = roomWith(2);
    room.startRound(questionsFor(room), 0, 20_000);

    const mine = room.snapshotFor("u1", 0).question!;
    const theirs = room.snapshotFor("u2", 0).question!;
    expect(mine.variantId).not.toBe(theirs.variantId);
    expect(mine).not.toHaveProperty("answer");

    const key = questionsFor(room).get("u1")!.key;
    const scored = room.answer("u1", mine.variantId, key.answer, 0, 10_000);
    expect(scored).toEqual({ correct: true, points: 750, elapsedMs: 10_000 });
    expect(room.answer("u1", mine.variantId, key.answer, 0, 11_000)).toBeNull();
  });

  it("rejects an answer for someone else's question", () => {
    const room = roomWith(2);
    room.startRound(questionsFor(room), 0, 20_000);
    expect(room.answer("u1", "v-u2", "1", 0, 1000)).toBeNull();
  });

  it("ends the round when every connected player has answered", () => {
    const room = roomWith(2);
    const questions = questionsFor(room);
    room.startRound(questions, 0, 20_000);
    room.leave("u2");
    room.answer("u1", "v-u1", "wrong", 0, 1000);
    expect(room.everyoneAnswered()).toBe(true);

    room.endRound();
    expect(room.snapshotFor("u2", 2000).reveal?.points).toBe(0);
  });

  it("hides e-mails behind a mask", () => {
    const handles = roomWith(2)
      .snapshotFor("u1", 0)
      .players.map((p) => p.handle);
    expect(handles).toEqual(["dev*****@***.ao", "dev*****@***.ao"]);
  });
});

describe("canOpenRoom", () => {
  const limits = { maxRooms: 3, maxPrivateRooms: 1, maxOnlinePlayers: 10 };

  it("allows rooms within the limits", () => {
    expect(canOpenRoom(limits, { rooms: 1, privateRooms: 0, players: 4 }, true)).toBeNull();
  });

  it("queues once private rooms, rooms or players reach the limit", () => {
    expect(canOpenRoom(limits, { rooms: 1, privateRooms: 1, players: 4 }, true)).toBe(
      "server-full",
    );
    expect(canOpenRoom(limits, { rooms: 1, privateRooms: 1, players: 4 }, false)).toBeNull();
    expect(canOpenRoom(limits, { rooms: 3, privateRooms: 0, players: 4 }, false)).toBe(
      "server-full",
    );
    expect(canOpenRoom(limits, { rooms: 1, privateRooms: 0, players: 10 }, false)).toBe(
      "server-full",
    );
  });
});
