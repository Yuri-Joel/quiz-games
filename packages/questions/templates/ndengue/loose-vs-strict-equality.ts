import { defineTemplate } from "../../src/define-template";

export default defineTemplate({
  id: "loose-vs-strict-equality",
  version: 1,
  level: "ndengue",
  topic: "basics",
  type: "true-false",
  author: "yuri-gomes",

  generate({ int, chance }) {
    const n = int(0, 99);
    const strict = chance(0.5);
    const operator = strict ? "===" : "==";
    const actual = String(!strict);
    const claim = chance(0.5) ? actual : String(strict);

    return {
      code: `console.log(${n} ${operator} "${n}");`,
      claim,
      answer: claim === actual,
      explanation: strict
        ? `=== compara o valor e o tipo sem conversões. ${n} é number e "${n}" é string, por isso dá false.`
        : `== converte a string para número antes de comparar, por isso ${n} == "${n}" dá true.`,
    };
  },
});
