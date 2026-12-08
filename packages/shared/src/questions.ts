import { z } from "zod";
import { levelSchema } from "./levels";

export const QUESTION_TYPES = [
  "output",
  "find-bug",
  "order-execution",
  "complete-code",
  "true-false",
  "short-value",
  "open-code",
] as const;

export const questionTypeSchema = z.enum(QUESTION_TYPES);
export type QuestionType = z.infer<typeof questionTypeSchema>;

export const TOPICS = ["basics", "arrays", "closures", "async", "event-loop"] as const;

export const topicSchema = z.enum(TOPICS);
export type Topic = z.infer<typeof topicSchema>;

// What the client is allowed to see. The answer and the explanation stay on
// the server until the reveal.
export const publicQuestionSchema = z.object({
  variantId: z.string(),
  templateId: z.string(),
  type: questionTypeSchema,
  level: levelSchema,
  topic: topicSchema,
  code: z.string(),
  options: z.array(z.string()).optional(),
  items: z.array(z.string()).optional(),
  claim: z.string().optional(),
});
export type PublicQuestion = z.infer<typeof publicQuestionSchema>;

export const answerValueSchema = z.union([
  z.string().max(200),
  z.number().int().min(1).max(200),
  z.boolean(),
  z.array(z.string().max(40)).max(12),
]);
export type AnswerValue = z.infer<typeof answerValueSchema>;

export const revealSchema = z.object({
  correct: z.boolean(),
  answer: answerValueSchema,
  explanation: z.string(),
});
export type Reveal = z.infer<typeof revealSchema>;
