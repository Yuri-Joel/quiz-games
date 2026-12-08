import { z } from "zod";

export const LEVELS = ["ndengue", "kamba", "mais-velho", "kota", "soba"] as const;

export const levelSchema = z.enum(LEVELS);
export type Level = z.infer<typeof levelSchema>;

// Harder levels get less time: experienced players read faster, and a short
// window leaves no room to paste the code into an AI chat.
export const TIME_LIMIT_SECONDS: Record<Level, number> = {
  ndengue: 25,
  kamba: 22,
  "mais-velho": 18,
  kota: 14,
  soba: 10,
};

export function levelIndex(level: Level): number {
  return LEVELS.indexOf(level);
}
