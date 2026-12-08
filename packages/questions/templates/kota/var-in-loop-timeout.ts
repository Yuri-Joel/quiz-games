import { defineTemplate, uniqueOptions } from "../../src/define-template";

export default defineTemplate({
  id: "var-in-loop-timeout",
  version: 1,
  level: "kota",
  topic: "closures",
  type: "output",
  author: "yuri-gomes",

  generate({ int, pick }) {
    const n = int(2, 4);
    const keyword = pick(["var", "let"] as const);
    const sequence = Array.from({ length: n }, (_, i) => i);
    const repeated = (v: number) => Array.from({ length: n }, () => v).join(",");
    const answer = keyword === "var" ? repeated(n) : sequence.join(",");

    return {
      code: [
        `const saida = [];`,
        `for (${keyword} i = 0; i < ${n}; i++) {`,
        `  setTimeout(() => saida.push(i), 0);`,
        `}`,
        `setTimeout(() => console.log(saida.join(",")), 0);`,
      ].join("\n"),
      options: uniqueOptions(answer, [
        repeated(n),
        sequence.join(","),
        repeated(n - 1),
        sequence.map((i) => i + 1).join(","),
      ]),
      answer,
      explanation:
        keyword === "var"
          ? `var cria um único i para todo o ciclo. Quando os callbacks correm, o ciclo já ` +
            `terminou e i vale ${n} em todos.`
          : "let cria um i novo em cada volta do ciclo, e cada callback fecha sobre o seu.",
    };
  },
});
