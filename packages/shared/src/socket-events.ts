import { z } from "zod";
import {
  ROOM_CODE_LENGTH,
  cardIdSchema,
  matchPhaseSchema,
  memoryOptionSchema,
  publicRoomSummarySchema,
  roomEmojiSchema,
  roomStateSchema,
} from "./game-state";
import { levelSchema } from "./levels";
import { answerValueSchema } from "./questions";

export const ROOM_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export const roomCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .length(ROOM_CODE_LENGTH)
  .refine((code) => [...code].every((c) => ROOM_CODE_ALPHABET.includes(c)));

export const clientEventSchemas = {
  "room:quick-join": z.object({ level: levelSchema, memoryMb: memoryOptionSchema.optional() }),
  "room:create": z.object({ level: levelSchema, memoryMb: memoryOptionSchema.optional() }),
  "room:join": z.object({ code: roomCodeSchema }),
  "room:leave": z.object({}),
  "queue:leave": z.object({}),
  "room:start": z.object({}),
  "room:react": z.object({ emoji: roomEmojiSchema }),
  "answer:submit": z.object({
    variantId: z.string(),
    value: answerValueSchema,
    tabHiddenCount: z.number().int().min(0).max(100),
  }),
  // Reserved for the next phases of an online match.
  "card:play": z.object({ cardId: cardIdSchema, targetPlayerId: z.string().optional() }),
  "goal:shoot": z.object({ code: z.string().max(2000) }),
  "defense:deploy": z.object({ waveId: z.string(), code: z.string().max(2000) }),
} as const;

export const QUEUE_REASONS = ["server-full", "room-full", "room-busy"] as const;
export const queueReasonSchema = z.enum(QUEUE_REASONS);
export type QueueReason = z.infer<typeof queueReasonSchema>;

export const queueStatusSchema = z.object({
  position: z.number().int().min(1),
  reason: queueReasonSchema,
  code: z.string().nullable(),
  estimatedMinutes: z.number().int().min(1),
});
export type QueueStatus = z.infer<typeof queueStatusSchema>;

export const roomAckSchema = z.union([
  z.object({ ok: z.literal(true), code: z.string() }),
  z.object({ ok: z.literal(true), queue: queueStatusSchema }),
  z.object({ ok: z.literal(false), error: z.string() }),
]);
export type RoomAck = z.infer<typeof roomAckSchema>;

export const serverEventSchemas = {
  "room:state": roomStateSchema,
  "room:closed": z.object({ reason: z.string() }),
  // Sent while waiting for a free slot, and once more with the room code when
  // the player is let in.
  "queue:update": queueStatusSchema,
  "queue:admitted": z.object({ code: z.string() }),
  "room:reaction": z.object({
    playerId: z.string(),
    handle: z.string(),
    emoji: roomEmojiSchema,
    at: z.number().int(),
  }),
  "rooms:list": z.array(publicRoomSummarySchema),
  // Reserved for the next phases of an online match.
  "phase:transition": z.object({ to: matchPhaseSchema, startsAt: z.number().int() }),
  "card:played": z.object({
    playerId: z.string(),
    cardId: cardIdSchema,
    targetPlayerId: z.string().optional(),
  }),
  "goal:result": z.object({
    playerId: z.string(),
    scored: z.boolean(),
    // Positions sampled on the server so every client animates the same shot.
    trajectory: z.array(z.tuple([z.number(), z.number()])),
  }),
  "defense:wave": z.object({
    waveId: z.string(),
    attack: z.enum(["sql-injection", "xss", "brute-force"]),
  }),
  "player:overflow": z.object({ playerId: z.string() }),
} as const;

type Payloads<T extends Record<string, z.ZodType>> = { [K in keyof T]: z.infer<T[K]> };

export type ClientEvents = Payloads<typeof clientEventSchemas>;
export type ServerEvents = Payloads<typeof serverEventSchemas>;
