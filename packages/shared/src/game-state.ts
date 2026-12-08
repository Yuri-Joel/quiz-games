import { z } from "zod";
import { levelSchema } from "./levels";
import { publicQuestionSchema } from "./questions";

export const MATCH_PHASES = ["cards", "goal", "defense"] as const;
export const matchPhaseSchema = z.enum(MATCH_PHASES);
export type MatchPhase = z.infer<typeof matchPhaseSchema>;

export const GAME_MODES = ["arcade", "daily", "vs-bot", "online", "coop"] as const;
export const gameModeSchema = z.enum(GAME_MODES);
export type GameMode = z.infer<typeof gameModeSchema>;

export const ROOM_MIN_PLAYERS = 4;
export const ROOM_MAX_PLAYERS = 8;
export const ROOM_CODE_LENGTH = 6;
export const STARTING_MEMORY_MB = 8;
export const HAND_SIZE = 5;
export const PHASE_TRANSITION_MS = 3000;

export const CARD_IDS = [
  "try-catch",
  "set-timeout",
  "promise-all",
  "debugger",
  "garbage-collector",
  "hoisting",
  "closure",
] as const;
export const cardIdSchema = z.enum(CARD_IDS);
export type CardId = z.infer<typeof cardIdSchema>;

export const playerStateSchema = z.object({
  id: z.string(),
  username: z.string(),
  isBot: z.boolean(),
  memoryMb: z.number().int().min(0),
  score: z.number().int(),
  hand: z.array(cardIdSchema).optional(),
  connected: z.boolean(),
});
export type PlayerState = z.infer<typeof playerStateSchema>;

// The server is the authority. Clients receive this snapshot and draw the
// scene for the current phase; they never compute game outcomes.
export const gameStateSchema = z.object({
  matchId: z.string(),
  level: levelSchema,
  phase: matchPhaseSchema,
  round: z.number().int().min(1),
  question: publicQuestionSchema.nullable(),
  deadline: z.number().int().nullable(),
  players: z.array(playerStateSchema),
});
export type GameState = z.infer<typeof gameStateSchema>;
