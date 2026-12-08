import { BLANK, defineTemplate } from "../../src/define-template";

export default defineTemplate({
  id: "generator-yield",
  version: 1,
  level: "soba",
  topic: "basics",
  type: "complete-code",
  author: "yuri-gomes",

  generate({ int, pick, shuffle }) {
    const start = int(1, 50);
    const skips = int(1, 3);
    const fn = pick(["ids", "senhas", "tickets"]);
    const expected = start + skips;

    return {
      code: [
        `function* ${fn}() {`,
        `  let n = ${start};`,
        `  while (true) ${BLANK} n++;`,
        `}`,
        ``,
        `const it = ${fn}();`,
        ...Array.from({ length: skips }, () => `it.next();`),
        `console.log(it.next().value);`,
      ].join("\n"),
      options: shuffle(["yield", "return", "await", "yield*"]),
      answer: "yield",
      expectedOutput: String(expected),
      explanation:
        `yield pausa o gerador e entrega n++. Cada next() retoma o ciclo, por isso depois de ` +
        `${skips} chamada(s) o valor seguinte é ${expected}. return terminava o gerador, await ` +
        "não é válido fora de funções async e yield* espera um iterável.",
    };
  },
});
