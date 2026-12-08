import { defineTemplate, uniqueOptions } from "../../src/define-template";

export default defineTemplate({
  id: "closure-counter",
  version: 1,
  level: "kamba",
  topic: "closures",
  type: "output",
  author: "yuri-gomes",

  generate({ int, pick }) {
    const fn = pick(["makeCounter", "createTally", "buildClicker"]);
    const start = int(0, 5);
    const calls = int(2, 4);
    const expected = start + calls;

    const code = [
      `function ${fn}() {`,
      `  let n = ${start};`,
      `  return () => ++n;`,
      `}`,
      ``,
      `const next = ${fn}();`,
      ...Array.from({ length: calls - 1 }, () => `next();`),
      `console.log(next());`,
    ].join("\n");

    return {
      code,
      options: uniqueOptions(String(expected), [
        String(start + 1),
        String(expected - 1),
        String(start),
        String(expected + 1),
      ]),
      answer: String(expected),
      explanation:
        `Cada chamada a next() usa o mesmo n guardado na closure. ` +
        `Começa em ${start} e é incrementado ${calls} vezes, por isso o último valor é ${expected}.`,
    };
  },
});
