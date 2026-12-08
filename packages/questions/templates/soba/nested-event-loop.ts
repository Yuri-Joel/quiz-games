import { defineTemplate } from "../../src/define-template";

export default defineTemplate({
  id: "nested-event-loop",
  version: 1,
  level: "soba",
  topic: "event-loop",
  type: "order-execution",
  author: "yuri-gomes",

  generate({ shuffle, chance }) {
    const [a, b, c, d, e, f] = shuffle(["A", "B", "C", "D", "E", "F", "G", "H"]) as string[];
    const nestedFirst = chance(0.5);

    const nested = [
      `setTimeout(() => {`,
      `  console.log("${a}");`,
      `  Promise.resolve().then(() => console.log("${b}"));`,
      `}, 0);`,
    ];
    const plain = [`setTimeout(() => console.log("${c}"), 0);`];

    const code = [
      ...(nestedFirst ? [...nested, ...plain] : [...plain, ...nested]),
      `Promise.resolve().then(() => {`,
      `  console.log("${d}");`,
      `  setTimeout(() => console.log("${e}"), 0);`,
      `});`,
      `console.log("${f}");`,
    ].join("\n");

    const timers = nestedFirst ? [a, b, c] : [c, a, b];

    return {
      code,
      answer: [f, d, ...timers, e] as string[],
      explanation:
        `"${f}" é síncrono. Depois corre a microtask "${d}", que agenda um timer novo no fim da ` +
        "fila. Os dois setTimeout originais correm pela ordem em que foram criados, e a microtask " +
        `"${b}" corre logo a seguir a "${a}", antes do próximo timer. "${e}" é o último.`,
    };
  },
});
