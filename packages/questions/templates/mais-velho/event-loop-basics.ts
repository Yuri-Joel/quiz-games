import { defineTemplate } from "../../src/define-template";

type Kind = "sync" | "microtask" | "timeout";

const LABELS = ["A", "B", "C", "D", "E", "F", "G", "H"];

function statement(kind: Kind, label: string): string {
  if (kind === "sync") return `console.log("${label}");`;
  if (kind === "microtask") return `Promise.resolve().then(() => console.log("${label}"));`;
  return `setTimeout(() => console.log("${label}"), 0);`;
}

export default defineTemplate({
  id: "event-loop-basics",
  version: 1,
  level: "mais-velho",
  topic: "event-loop",
  type: "order-execution",
  author: "yuri-gomes",

  generate({ shuffle }) {
    const kinds = shuffle<Kind>(["sync", "sync", "microtask", "timeout", "microtask"]);
    const labels = shuffle(LABELS).slice(0, kinds.length);
    const steps = kinds.map((kind, i) => ({ kind, label: labels[i] as string }));

    const byKind = (kind: Kind) => steps.filter((s) => s.kind === kind).map((s) => s.label);
    const answer = [...byKind("sync"), ...byKind("microtask"), ...byKind("timeout")];

    return {
      code: steps.map((s) => statement(s.kind, s.label)).join("\n"),
      answer,
      explanation:
        "Primeiro corre todo o código síncrono. Depois esvazia-se a fila de microtasks " +
        "(os then das Promises) e só então correm os callbacks de setTimeout, mesmo com 0 ms.",
    };
  },
});
