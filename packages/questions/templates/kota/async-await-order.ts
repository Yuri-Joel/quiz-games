import { defineTemplate } from "../../src/define-template";

export default defineTemplate({
  id: "async-await-order",
  version: 1,
  level: "kota",
  topic: "event-loop",
  type: "order-execution",
  author: "yuri-gomes",

  generate({ shuffle, pick, chance }) {
    const [a, b, c, d, e, f] = shuffle(["A", "B", "C", "D", "E", "F", "G", "H"]) as string[];
    const fn = pick(["carregar", "buscar", "sincronizar"]);
    const callFirst = chance(0.5);

    const call = `${fn}();`;
    const then = `Promise.resolve().then(() => console.log("${e}"));`;

    const code = [
      `async function ${fn}() {`,
      `  console.log("${a}");`,
      `  await null;`,
      `  console.log("${b}");`,
      `}`,
      ``,
      `console.log("${c}");`,
      `setTimeout(() => console.log("${d}"), 0);`,
      ...(callFirst ? [call, then] : [then, call]),
      `console.log("${f}");`,
    ].join("\n");

    const microtasks = callFirst ? [b, e] : [e, b];

    return {
      code,
      answer: [c, a, f, ...microtasks, d] as string[],
      explanation:
        `${fn}() corre de forma síncrona até ao primeiro await, por isso "${a}" sai logo. ` +
        "O resto da função entra na fila de microtasks, na ordem em que foi agendado em relação " +
        `ao then. O setTimeout fica para o fim.`,
    };
  },
});
