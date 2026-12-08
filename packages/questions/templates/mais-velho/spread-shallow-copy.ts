import { defineTemplate, uniqueOptions } from "../../src/define-template";

export default defineTemplate({
  id: "spread-shallow-copy",
  version: 1,
  level: "mais-velho",
  topic: "basics",
  type: "output",
  author: "yuri-gomes",

  generate({ pick, shuffle }) {
    const [v1, v2] = shuffle([10, 20, 30, 40, 50]) as [number, number];
    const [m1, m2] = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]) as [number, number];
    const key = pick(["nivel", "vidas", "moedas"]);
    const answer = v1 + m2;

    return {
      code: [
        `const original = { ${key}: ${v1}, extra: { n: ${m1} } };`,
        `const copia = { ...original };`,
        `copia.${key} = ${v2};`,
        `copia.extra.n = ${m2};`,
        `console.log(original.${key} + original.extra.n);`,
      ].join("\n"),
      options: uniqueOptions(String(answer), [String(v1 + m1), String(v2 + m2), String(v2 + m1)]),
      answer: String(answer),
      explanation:
        `O spread faz uma cópia superficial. ${key} foi copiado por valor, por isso o original ` +
        `mantém ${v1}. Mas extra é o mesmo objecto nas duas variáveis, e a alteração para ${m2} ` +
        `aparece no original.`,
    };
  },
});
