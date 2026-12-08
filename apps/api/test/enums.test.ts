import { describe, expect, it } from "vitest";
import { luandaDay } from "../src/lib/dates";
import { fromDbEnum, toDbEnum } from "../src/lib/enums";

describe("enum conversion", () => {
  it("round-trips kebab-case values", () => {
    for (const value of ["mais-velho", "find-bug", "event-loop", "soba"]) {
      expect(fromDbEnum(toDbEnum(value))).toBe(value);
    }
    expect(toDbEnum("order-execution")).toBe("ORDER_EXECUTION");
  });
});

describe("luandaDay", () => {
  it("switches day at midnight in Luanda (UTC+1)", () => {
    expect(luandaDay(new Date("2026-12-08T22:59:00Z"))).toBe("2026-12-08");
    expect(luandaDay(new Date("2026-12-08T23:00:00Z"))).toBe("2026-12-09");
  });
});
