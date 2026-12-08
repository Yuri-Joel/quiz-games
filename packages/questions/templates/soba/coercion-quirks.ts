import { defineTemplate } from "../../src/define-template";

const CASES = [
  {
    expr: "[] + {}",
    actual: "[object Object]",
    decoy: "{}",
    why: 'O + converte os dois lados em string: [] vira "" e {} vira "[object Object]".',
  },
  {
    expr: "0.1 + 0.2 === 0.3",
    actual: "false",
    decoy: "true",
    why: "Em vírgula flutuante 0.1 + 0.2 dá 0.30000000000000004.",
  },
  {
    expr: "null >= 0",
    actual: "true",
    decoy: "false",
    why: "Os operadores relacionais convertem null em 0, e 0 >= 0 é true (embora null == 0 seja false).",
  },
  {
    expr: "[] == ![]",
    actual: "true",
    decoy: "false",
    why: "![] é false. Depois [] == false converte os dois para número: 0 == 0.",
  },
  {
    expr: '"b" + "a" + +"a" + "a"',
    actual: "baNaNa",
    decoy: "baaa",
    why: '+"a" tenta converter "a" em número e dá NaN, que depois é concatenado.',
  },
  {
    expr: "Math.max() < Math.min()",
    actual: "true",
    decoy: "false",
    why: "Sem argumentos, Math.max() é -Infinity e Math.min() é Infinity.",
  },
] as const;

export default defineTemplate({
  id: "coercion-quirks",
  version: 1,
  level: "soba",
  topic: "basics",
  type: "true-false",
  author: "yuri-gomes",

  generate({ pick, chance }) {
    const chosen = pick(CASES);
    const claimActual = chance(0.5);
    const claim = claimActual ? chosen.actual : chosen.decoy;

    return {
      code: `console.log(${chosen.expr});`,
      claim,
      answer: claimActual,
      explanation: `Imprime ${chosen.actual}. ${chosen.why}`,
    };
  },
});
