import { defineTemplate, uniqueOptions } from "../../src/define-template";

export default defineTemplate({
  id: "var-hoisting",
  version: 1,
  level: "kamba",
  topic: "basics",
  type: "output",
  author: "yuri-gomes",

  generate({ int, pick }) {
    const name = pick(["saldo", "total", "contador", "nivel"]);
    const value = int(10, 99);
    const keyword = pick(["var", "let"] as const);
    const answer = keyword === "var" ? "undefined" : "ReferenceError";

    return {
      code: [`console.log(${name});`, `${keyword} ${name} = ${value};`].join("\n"),
      options: uniqueOptions(answer, ["undefined", "ReferenceError", String(value), "null"]),
      answer,
      explanation:
        keyword === "var"
          ? `A declaração var ${name} é içada (hoisting) para o topo e inicializada com undefined. ` +
            `A atribuição = ${value} só acontece na segunda linha.`
          : `let também é içado, mas fica na "temporal dead zone" até à linha da declaração. ` +
            `Ler ${name} antes disso lança ReferenceError.`,
    };
  },
});
