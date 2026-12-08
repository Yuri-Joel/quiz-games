import { z } from "zod";
import { answerValueSchema, revealSchema } from "./questions";
import { ROOM_CODE_LENGTH, cardIdSchema, gameStateSchema, matchPhaseSchema } from "./game-state";
import { levelSchema } from "./levels";

// Online rooms arrive in a later phase. The payloads are defined now so the
// database schema and the client scenes are designed against the same shapes.

export const roomCodeSchema = z
  .string()
  .length(ROOM_CODE_LENGTH)
  .regex(/^[A-Z0-9]+$/);

export const clientEventSchemas = {
  "room:create": z.object({ level: levelSchema, isPrivate: z.boolean() }),
  "room:join": z.object({ code: roomCodeSchema }),
  "room:leave": z.object({}),
  "room:ready": z.object({ ready: z.boolean() }),
  "answer:submit": z.object({
    variantId: z.string(),
    value: answerValueSchema,
  }),
  "card:play": z.object({ cardId: cardIdSchema, targetPlayerId: z.string().optional() }),
  "goal:shoot": z.object({ code: z.string().max(2000) }),
  "defense:deploy": z.object({ waveId: z.string(), code: z.string().max(2000) }),
  "tab:hidden": z.object({ hiddenMs: z.number().int().min(0) }),
} as const;

export const serverEventSchemas = {
  "room:joined": z.object({ code: roomCodeSchema, matchId: z.string() }),
  "room:error": z.object({ reason: z.string() }),
  "state:update": gameStateSchema,
  "phase:transition": z.object({ to: matchPhaseSchema, startsAt: z.number().int() }),
  "answer:reveal": revealSchema.extend({ points: z.number().int() }),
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
