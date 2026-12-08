import { defineTemplate, uniqueOptions } from "../../src/define-template";

export default defineTemplate({
  id: "string-plus-number",
  version: 1,
  level: "ndengue",
  topic: "basics",
  type: "output",
  author: "yuri-gomes",

  generate({ int, pick }) {
    const a = int(1, 9);
    const b = int(1, 9);
    const name = pick(["idade", "andar", "turma", "mesa"]);
    const code = [`const ${name} = "${a}";`, `console.log(${name} + ${b});`].join("\n");

    return {
      code,
      options: uniqueOptions(`${a}${b}`, [String(a + b), "NaN", "TypeError"]),
      answer: `${a}${b}`,
      explanation:
        `${name} é uma string. Quando um dos lados do + é string, o JavaScript ` +
        `converte o outro para string e junta os dois: "${a}" + ${b} dá "${a}${b}".`,
    };
  },
});
