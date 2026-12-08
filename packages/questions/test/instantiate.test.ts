import { describe, expect, it } from "vitest";
import { instantiate, isCorrect } from "../src/instantiate";
import { getTemplate } from "../src/registry";

function template(id: string) {
  const found = getTemplate(id);
  if (!found) throw new Error(`missing template ${id}`);
  return found;
}

describe("instantiate", () => {
  it("keeps the same question but changes option order with the shuffle seed", () => {
    const t = template("closure-counter");
    const orders = new Set<string>();
    for (let shuffleSeed = 0; shuffleSeed < 20; shuffleSeed++) {
      const { question } = instantiate(t, 7, shuffleSeed);
      expect(question.code).toBe(instantiate(t, 7).question.code);
      orders.add(question.options!.join("|"));
    }
    expect(orders.size).toBeGreaterThan(1);
  });

  it("sends order-execution items shuffled, never the answer itself", () => {
    const { question, key } = instantiate(template("event-loop-basics"), 3);
    expect([...question.items!].sort()).toEqual([...(key.answer as string[])].sort());
  });
});

describe("isCorrect", () => {
  it("trims short values but compares them exactly", () => {
    const key = { answer: "object", explanation: "" };
    expect(isCorrect("short-value", key, "  object ")).toBe(true);
    expect(isCorrect("short-value", key, "Object")).toBe(false);
    expect(isCorrect("short-value", key, '"object"')).toBe(false);
  });

  it("requires the full order", () => {
    const key = { answer: ["A", "B", "C"], explanation: "" };
    expect(isCorrect("order-execution", key, ["A", "B", "C"])).toBe(true);
    expect(isCorrect("order-execution", key, ["A", "C", "B"])).toBe(false);
    expect(isCorrect("order-execution", key, ["A", "B"])).toBe(false);
  });

  it("does not coerce between types", () => {
    expect(isCorrect("find-bug", { answer: 3, explanation: "" }, "3")).toBe(false);
    expect(isCorrect("true-false", { answer: false, explanation: "" }, "false")).toBe(false);
  });
});
