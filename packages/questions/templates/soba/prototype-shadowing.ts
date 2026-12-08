import { defineTemplate, uniqueOptions } from "../../src/define-template";

export default defineTemplate({
  id: "prototype-shadowing",
  version: 1,
  level: "soba",
  topic: "basics",
  type: "output",
  author: "yuri-gomes",

  generate({ shuffle, pick }) {
    const [p1, own, p2] = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]) as [number, number, number];
    const ctor = pick(["Peca", "Carta", "Unidade"]);
    const answer = own + p2;

    return {
      code: [
        `function ${ctor}() {}`,
        `${ctor}.prototype.forca = ${p1};`,
        ``,
        `const x = new ${ctor}();`,
        `const y = new ${ctor}();`,
        `x.forca = ${own};`,
        `${ctor}.prototype.forca = ${p2};`,
        ``,
        `console.log(x.forca + y.forca);`,
      ].join("\n"),
      options: uniqueOptions(String(answer), [
        String(own + p1),
        String(p2 + p2),
        String(p1 + p1),
        String(own + own),
      ]),
      answer: String(answer),
      explanation:
        `x.forca = ${own} cria uma propriedade própria em x, que esconde a do prototype. ` +
        `y não tem forca própria e lê do prototype, que entretanto passou a ${p2}.`,
    };
  },
});
