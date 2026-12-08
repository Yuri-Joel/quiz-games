import { readdirSync } from "node:fs";
import { join } from "node:path";
import { LEVELS } from "@kamba/shared";
import { describe, expect, it } from "vitest";
import { BLANK, type Template, type Variants } from "../src/define-template";
import { instantiate, isCorrect } from "../src/instantiate";
import { createRandom } from "../src/random";
import { templates } from "../src/registry";
import { runSnippet } from "../src/run-snippet";

const SEEDS = Array.from({ length: 50 }, (_, i) => i * 7919 + 1);

function variantsOf<T extends Template["type"]>(template: Template) {
  return SEEDS.map((seed) => template.generate(createRandom(seed)) as Variants[T]);
}

describe("registry", () => {
  it("registers every file in templates/", () => {
    const dir = join(import.meta.dirname, "..", "templates");
    const files = LEVELS.flatMap((level) =>
      readdirSync(join(dir, level)).map((file) => `${level}/${file.replace(/\.ts$/, "")}`),
    );
    const registered = templates.map((t) => `${t.level}/${t.id}`);
    expect(registered.sort()).toEqual(files.sort());
  });

  it("has unique ids", () => {
    const ids = templates.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe.each(templates.map((t) => [t.id, t] as const))("%s", (_id, template) => {
  it("is deterministic for a given seed", () => {
    const a = template.generate(createRandom(42));
    const b = template.generate(createRandom(42));
    expect(a).toEqual(b);
  });

  it("has an explanation and code", () => {
    for (const variant of variantsOf(template)) {
      expect(variant.code.trim()).not.toBe("");
      expect(variant.explanation.trim()).not.toBe("");
    }
  });

  it("accepts its own answer and keeps it off the public question", () => {
    for (const seed of SEEDS) {
      const { question, key } = instantiate(template, seed, seed + 1);
      expect(isCorrect(template.type, key, key.answer)).toBe(true);
      expect(question).not.toHaveProperty("answer");
      expect(question).not.toHaveProperty("explanation");
    }
  });

  if (template.type === "output") {
    it("prints the answer, with distinct options", async () => {
      for (const variant of variantsOf<"output">(template)) {
        expect(await runSnippet(variant.code)).toBe(variant.answer);
        expect(variant.options).toContain(variant.answer);
        expect(new Set(variant.options).size).toBe(variant.options.length);
      }
    });
  }

  if (template.type === "short-value") {
    it("prints the answer", async () => {
      for (const variant of variantsOf<"short-value">(template)) {
        expect(await runSnippet(variant.code)).toBe(variant.answer);
      }
    });
  }

  if (template.type === "true-false") {
    it("claims the truth exactly when the answer is true", async () => {
      for (const variant of variantsOf<"true-false">(template)) {
        const printed = await runSnippet(variant.code);
        expect(printed === variant.claim).toBe(variant.answer);
      }
    });
  }

  if (template.type === "order-execution") {
    it("prints the labels in the answer order", async () => {
      for (const variant of variantsOf<"order-execution">(template)) {
        expect((await runSnippet(variant.code)).split("\n")).toEqual(variant.answer);
      }
    });
  }

  if (template.type === "complete-code") {
    it("only the answer fills the blank correctly", async () => {
      for (const variant of variantsOf<"complete-code">(template)) {
        expect(variant.code.split(BLANK)).toHaveLength(2);
        expect(new Set(variant.options).size).toBe(variant.options.length);
        for (const option of variant.options) {
          const printed = await runSnippet(variant.code.replace(BLANK, option));
          expect(printed === variant.expectedOutput, `option "${option}"`).toBe(
            option === variant.answer,
          );
        }
      }
    });
  }

  if (template.type === "find-bug") {
    it("points at an existing line", () => {
      for (const variant of variantsOf<"find-bug">(template)) {
        const lines = variant.code.split("\n");
        expect(variant.answer).toBeGreaterThanOrEqual(1);
        expect(variant.answer).toBeLessThanOrEqual(lines.length);
      }
    });
  }
});
