import type { AnswerValue, PublicQuestion } from "@kamba/shared";
import type { Template, Variants } from "./define-template";
import { createRandom } from "./random";

export interface AnswerKey {
  answer: AnswerValue;
  explanation: string;
}

export type QuestionContent = Omit<PublicQuestion, "variantId">;

export interface Instance {
  question: QuestionContent;
  key: AnswerKey;
}

// The template seed decides the question itself; the shuffle seed only
// changes the order of options. The daily challenge uses one template seed
// for everyone and a different shuffle seed per player.
export function instantiate(template: Template, seed: number, shuffleSeed = seed): Instance {
  const variant = template.generate(createRandom(seed));
  const { shuffle } = createRandom(shuffleSeed ^ 0x9e3779b9);

  const question: QuestionContent = {
    templateId: template.id,
    type: template.type,
    level: template.level,
    topic: template.topic,
    code: variant.code,
  };

  switch (template.type) {
    case "output":
    case "complete-code":
      question.options = shuffle((variant as Variants["output"]).options);
      break;
    case "order-execution":
      question.items = shuffle((variant as Variants["order-execution"]).answer);
      break;
    case "true-false":
      question.claim = (variant as Variants["true-false"]).claim;
      break;
  }

  return {
    question,
    key: { answer: variant.answer, explanation: variant.explanation },
  };
}

export function isCorrect(type: Template["type"], key: AnswerKey, value: AnswerValue): boolean {
  const expected = key.answer;
  if (type === "short-value") {
    return typeof value === "string" && value.trim() === expected;
  }
  if (Array.isArray(expected)) {
    return (
      Array.isArray(value) &&
      value.length === expected.length &&
      value.every((item, i) => item === expected[i])
    );
  }
  return value === expected;
}
