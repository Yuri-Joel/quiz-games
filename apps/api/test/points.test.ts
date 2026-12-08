import { describe, expect, it } from "vitest";
import {
  ANSWER_GRACE_MS,
  MAX_POINTS,
  MIN_CORRECT_POINTS,
  applyTabPenalty,
  timedPoints,
} from "../src/scoring/points";

const limitMs = 20_000;

describe("timedPoints", () => {
  it("gives the maximum for an instant correct answer", () => {
    expect(timedPoints({ correct: true, elapsedMs: 0, limitMs })).toBe(MAX_POINTS);
  });

  it("falls linearly with time", () => {
    expect(timedPoints({ correct: true, elapsedMs: limitMs / 2, limitMs })).toBe(750);
  });

  it("gives the minimum at the deadline and within the grace period", () => {
    expect(timedPoints({ correct: true, elapsedMs: limitMs, limitMs })).toBe(MIN_CORRECT_POINTS);
    expect(timedPoints({ correct: true, elapsedMs: limitMs + ANSWER_GRACE_MS, limitMs })).toBe(
      MIN_CORRECT_POINTS,
    );
  });

  it("gives nothing after the grace period or for a wrong answer", () => {
    expect(timedPoints({ correct: true, elapsedMs: limitMs + ANSWER_GRACE_MS + 1, limitMs })).toBe(
      0,
    );
    expect(timedPoints({ correct: false, elapsedMs: 100, limitMs })).toBe(0);
  });

  it("treats a negative elapsed time from clock skew as instant", () => {
    expect(timedPoints({ correct: true, elapsedMs: -50, limitMs })).toBe(MAX_POINTS);
  });
});

describe("applyTabPenalty", () => {
  it("keeps the points when the tab never lost focus", () => {
    expect(applyTabPenalty(800, 0)).toBe(800);
  });

  it("takes a quarter per hide and never goes below zero", () => {
    expect(applyTabPenalty(800, 1)).toBe(600);
    expect(applyTabPenalty(800, 2)).toBe(400);
    expect(applyTabPenalty(800, 5)).toBe(0);
  });
});
