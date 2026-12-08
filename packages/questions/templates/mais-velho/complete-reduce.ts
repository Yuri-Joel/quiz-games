import { BLANK, defineTemplate } from "../../src/define-template";

export default defineTemplate({
  id: "complete-reduce",
  version: 1,
  level: "mais-velho",
  topic: "arrays",
  type: "complete-code",
  author: "yuri-gomes",

  generate({ int, pick, shuffle }) {
    const values = Array.from({ length: int(3, 4) }, () => int(100, 900));
    const name = pick(["precos", "vendas", "despesas"]);
    const total = values.reduce((acc, v) => acc + v, 0);

    return {
      code: [
        `const ${name} = [${values.join(", ")}];`,
        `const total = ${name}.${BLANK}((acc, valor) => acc + valor, 0);`,
        `console.log(total);`,
      ].join("\n"),
      options: shuffle(["reduce", "map", "filter", "forEach"]),
      answer: "reduce",
      expectedOutput: String(total),
      explanation:
        "reduce percorre o array com um acumulador. O segundo argumento, 0, é o valor inicial " +
        `de acc, e no fim total é ${total}.`,
    };
  },
});
