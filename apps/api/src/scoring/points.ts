// Network latency allowance. An answer that arrives up to this long after the
// deadline still counts, scored as if it came in at the last moment.
export const ANSWER_GRACE_MS = 1500;

export const MAX_POINTS = 1000;
export const MIN_CORRECT_POINTS = 500;
export const ARCADE_POINTS = 100;

const TAB_HIDDEN_PENALTY = 0.25;

interface TimedAnswer {
  correct: boolean;
  elapsedMs: number;
  limitMs: number;
}

export function isLate(elapsedMs: number, limitMs: number): boolean {
  return elapsedMs > limitMs + ANSWER_GRACE_MS;
}

// A correct answer is worth between 500 and 1000 points, falling linearly with
// time, so speed matters but a slow right answer always beats a wrong one.
export function timedPoints({ correct, elapsedMs, limitMs }: TimedAnswer): number {
  if (!correct || isLate(elapsedMs, limitMs)) return 0;
  const used = Math.min(Math.max(elapsedMs, 0), limitMs) / limitMs;
  return Math.round(MIN_CORRECT_POINTS + (MAX_POINTS - MIN_CORRECT_POINTS) * (1 - used));
}

// Each time the player leaves the tab in a ranked mode costs a quarter of the
// points for that question.
export function applyTabPenalty(points: number, hiddenCount: number): number {
  return Math.round(points * Math.max(0, 1 - TAB_HIDDEN_PENALTY * hiddenCount));
}
