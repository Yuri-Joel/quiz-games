import { defineTemplate, uniqueOptions } from "../../src/define-template";

export default defineTemplate({
  id: "map-filter-length",
  version: 1,
  level: "kamba",
  topic: "arrays",
  type: "output",
  author: "yuri-gomes",

  generate({ int, pick }) {
    const values = Array.from({ length: 5 }, () => int(1, 9));
    const factor = int(2, 3);
    const limit = int(8, 16);
    const name = pick(["notas", "precos", "pontos"]);
    const kept = values.filter((v) => v * factor > limit).length;

    const code = [
      `const ${name} = [${values.join(", ")}];`,
      `const resultado = ${name}`,
      `  .map((x) => x * ${factor})`,
      `  .filter((x) => x > ${limit});`,
      `console.log(resultado.length);`,
    ].join("\n");

    return {
      code,
      options: uniqueOptions(String(kept), [
        String(values.filter((v) => v > limit).length),
        String(kept + 1),
        String(kept - 1 >= 0 ? kept - 1 : kept + 2),
        "5",
        String(kept + 3),
      ]),
      answer: String(kept),
      explanation:
        `O map multiplica cada valor por ${factor} e só depois o filter compara com ${limit}. ` +
        `Ficam ${kept} valores.`,
    };
  },
});
