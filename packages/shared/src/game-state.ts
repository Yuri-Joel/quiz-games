import { z } from "zod";
import { levelSchema } from "./levels";
import { publicQuestionSchema, revealSchema } from "./questions";

// The three phases of a full online match. Phase 1 rooms only play question
// rounds; cards, goal and defense arrive later on top of the same room flow.
export const MATCH_PHASES = ["cards", "goal", "defense"] as const;
export const matchPhaseSchema = z.enum(MATCH_PHASES);
export type MatchPhase = z.infer<typeof matchPhaseSchema>;

export const GAME_MODES = ["arcade", "daily", "vs-bot", "online", "coop"] as const;
export const gameModeSchema = z.enum(GAME_MODES);
export type GameMode = z.infer<typeof gameModeSchema>;

export const ROOM_MIN_PLAYERS = 4;
export const ROOM_MAX_PLAYERS = 8;
export const ROOM_CODE_LENGTH = 6;
export const ROOM_ROUNDS = 6;
export const MEMORY_OPTIONS_MB = [1024, 2048] as const;
export const memoryOptionSchema = z.union([z.literal(1024), z.literal(2048)]);
export type MemoryOption = z.infer<typeof memoryOptionSchema>;
export const DEFAULT_MEMORY_MB: MemoryOption = 2048;
export const STARTING_MEMORY_MB = DEFAULT_MEMORY_MB;
export const HAND_SIZE = 5;
export const PHASE_TRANSITION_MS = 3000;

export const ROOM_EMOJIS = ["laugh", "cool", "cry", "smart", "angry"] as const;
export const roomEmojiSchema = z.enum(ROOM_EMOJIS);
export type RoomEmoji = z.infer<typeof roomEmojiSchema>;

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

export const ROOM_STATUSES = ["waiting", "starting", "playing", "reveal", "finished"] as const;
export const roomStatusSchema = z.enum(ROOM_STATUSES);
export type RoomStatus = z.infer<typeof roomStatusSchema>;

export const roomPlayerSchema = z.object({
  id: z.string(),
  handle: z.string(),
  score: z.number().int(),
  memoryMb: z.number().int(),
  maxMemoryMb: z.number().int(),
  shielded: z.boolean(),
  eliminated: z.boolean(),
  lastDamage: z.number().int(),
  connected: z.boolean(),
  answered: z.boolean(),
  isHost: z.boolean(),
});
export type RoomPlayer = z.infer<typeof roomPlayerSchema>;

// The server is the authority and sends each player their own snapshot: the
// question is a different variation per player, and the reveal is personal.
export const roomStateSchema = z.object({
  code: z.string(),
  isPrivate: z.boolean(),
  level: levelSchema,
  phase: matchPhaseSchema,
  memoryMb: z.number().int(),
  status: roomStatusSchema,
  minPlayers: z.number().int(),
  maxPlayers: z.number().int(),
  players: z.array(roomPlayerSchema),
  round: z.number().int().min(0),
  totalRounds: z.number().int(),
  startsAt: z.number().int().nullable(),
  deadline: z.number().int().nullable(),
  serverNow: z.number().int(),
  question: publicQuestionSchema.nullable(),
  reveal: revealSchema.extend({ points: z.number().int() }).nullable(),
});
export type RoomState = z.infer<typeof roomStateSchema>;

export const publicRoomSummarySchema = z.object({
  code: z.string(),
  level: levelSchema,
  status: roomStatusSchema,
  memoryMb: z.number().int(),
  playersCount: z.number().int(),
  maxPlayers: z.number().int(),
  round: z.number().int(),
  totalRounds: z.number().int(),
  estimatedWaitMinutes: z.number().int().min(1),
});
export type PublicRoomSummary = z.infer<typeof publicRoomSummarySchema>;
