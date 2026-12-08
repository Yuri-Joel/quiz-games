import type { Level, Topic } from "@kamba/shared";
import type { Random } from "./random";

interface Base {
  code: string;
  explanation: string;
}

// For "output" and "complete-code", options always include the answer.
// For "output", "short-value" and "true-false", the expected text is what
// console.log prints in Node; if the snippet throws, it is the error name
// (for example "ReferenceError").
export interface Variants {
  output: Base & { options: string[]; answer: string };
  "short-value": Base & { answer: string };
  "true-false": Base & { claim: string; answer: boolean };
  // 1-based line number of the bug.
  "find-bug": Base & { answer: number };
  // Labels printed by the snippet, in the order they appear.
  "order-execution": Base & { answer: string[] };
  // The code has a single ___ blank; expectedOutput is what it prints once
  // the blank is filled with the answer.
  "complete-code": Base & { options: string[]; answer: string; expectedOutput: string };
}

export type TemplateType = keyof Variants;

export interface Template<T extends TemplateType = TemplateType> {
  id: string;
  version: number;
  level: Level;
  topic: Topic;
  type: T;
  author: string;
  generate: (random: Random) => Variants[T];
}

export function defineTemplate<T extends TemplateType>(template: Template<T>): Template<T> {
  return template;
}

export const BLANK = "___";

// Fails loudly instead of quietly dropping options, so a template that can
// produce duplicates is caught by the tests and not by a player.
export function uniqueOptions(answer: string, candidates: string[], size = 4): string[] {
  const options = [answer];
  for (const candidate of candidates) {
    if (options.length === size) break;
    if (!options.includes(candidate)) options.push(candidate);
  }
  if (options.length < size) {
    throw new Error(`Only ${options.length} distinct options for answer "${answer}"`);
  }
  return options;
}
