import { z } from "zod";
import { levelSchema } from "./levels";
import { answerValueSchema, publicQuestionSchema, revealSchema, topicSchema } from "./questions";

export const userSchema = z.object({
  id: z.string(),
  username: z.string(),
  displayName: z.string(),
  avatarUrl: z.string().nullable(),
  githubLogin: z.string().nullable(),
});
export type User = z.infer<typeof userSchema>;

export const emailLoginBodySchema = z.object({
  email: z.email().max(254),
});

export const trackSchema = z.object({
  topic: topicSchema,
  levels: z.array(z.object({ level: levelSchema, count: z.number().int() })),
});
export type Track = z.infer<typeof trackSchema>;

export const arcadeQuestionBodySchema = z.object({
  topic: topicSchema,
  level: levelSchema.optional(),
  previousTemplateId: z.string().optional(),
});

export const answerBodySchema = z.object({
  variantId: z.string(),
  value: answerValueSchema,
});

export const dailyStatusSchema = z.object({
  date: z.string(),
  level: levelSchema,
  topic: topicSchema,
  timeLimitSec: z.number().int(),
  played: z.boolean(),
  result: z
    .object({
      correct: z.boolean(),
      elapsedMs: z.number().int(),
      points: z.number().int(),
      rank: z.number().int().nullable(),
      players: z.number().int(),
    })
    .nullable(),
});
export type DailyStatus = z.infer<typeof dailyStatusSchema>;

export const dailyStartSchema = z.object({
  question: publicQuestionSchema,
  deadline: z.number().int(),
  serverNow: z.number().int(),
});
export type DailyStart = z.infer<typeof dailyStartSchema>;

export const dailyAnswerBodySchema = answerBodySchema.extend({
  tabHiddenCount: z.number().int().min(0).max(100),
});

export const dailyRevealSchema = revealSchema.extend({
  points: z.number().int(),
  elapsedMs: z.number().int(),
  rank: z.number().int().nullable(),
  players: z.number().int(),
});
export type DailyReveal = z.infer<typeof dailyRevealSchema>;

export const leaderboardEntrySchema = z.object({
  rank: z.number().int(),
  username: z.string(),
  displayName: z.string(),
  avatarUrl: z.string().nullable(),
  points: z.number().int(),
});
export type LeaderboardEntry = z.infer<typeof leaderboardEntrySchema>;
