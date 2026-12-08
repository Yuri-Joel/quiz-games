import { defineTemplate } from "../../src/define-template";

function offByOne(fn: string, guard: boolean) {
  const lines = [
    `function ${fn}(lista) {`,
    ...(guard ? [`  if (!Array.isArray(lista)) return 0;`] : []),
    `  let soma = 0;`,
    `  for (let i = 0; i <= lista.length; i++) {`,
    `    soma += lista[i];`,
    `  }`,
    `  return soma;`,
    `}`,
  ];
  return {
    code: lines.join("\n"),
    answer: guard ? 4 : 3,
    explanation:
      "O ciclo vai até i <= lista.length. Na última volta lista[i] é undefined e " +
      "soma + undefined dá NaN. A condição certa é i < lista.length.",
  };
}

function assignmentInCondition(fn: string, guard: boolean) {
  const lines = [
    `function ${fn}(lista, alvo) {`,
    ...(guard ? [`  if (lista.length === 0) return false;`] : []),
    `  for (const item of lista) {`,
    `    if (item = alvo) return true;`,
    `  }`,
    `  return false;`,
    `}`,
  ];
  return {
    code: lines.join("\n"),
    answer: guard ? 4 : 3,
    explanation:
      "item = alvo é uma atribuição, não uma comparação. Com const no for...of dá " +
      "TypeError; com let daria sempre true para qualquer alvo verdadeiro. Devia ser ===.",
  };
}

export default defineTemplate({
  id: "loop-bug",
  version: 1,
  level: "kamba",
  topic: "arrays",
  type: "find-bug",
  author: "yuri-gomes",

  generate({ pick, chance }) {
    const guard = chance(0.5);
    if (chance(0.5)) {
      return offByOne(pick(["somar", "total", "somaTudo"]), guard);
    }
    return assignmentInCondition(pick(["contem", "existe", "temItem"]), guard);
  },
});
