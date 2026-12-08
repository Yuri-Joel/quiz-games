import { defineTemplate } from "../../src/define-template";

const CASES = [
  {
    expr: "null",
    type: "object",
    why: "É um erro antigo da linguagem que nunca foi corrigido para não partir código existente.",
  },
  {
    expr: "[1, 2, 3]",
    type: "object",
    why: "Arrays são objectos. Para os distinguir usa-se Array.isArray().",
  },
  {
    expr: "NaN",
    type: "number",
    why: 'NaN quer dizer "not a number", mas o seu tipo continua a ser number.',
  },
  { expr: "undefined", type: "undefined", why: "undefined tem um tipo só para si." },
  {
    expr: "function () {}",
    type: "function",
    why: 'Funções são objectos, mas typeof devolve "function" para elas.',
  },
  { expr: "`${1 + 1}`", type: "string", why: "Um template literal produz sempre uma string." },
  { expr: "42n", type: "bigint", why: "O sufixo n cria um BigInt." },
] as const;

export default defineTemplate({
  id: "typeof-value",
  version: 1,
  level: "ndengue",
  topic: "basics",
  type: "short-value",
  author: "yuri-gomes",

  generate({ pick }) {
    const chosen = pick(CASES);
    return {
      code: `console.log(typeof ${chosen.expr});`,
      answer: chosen.type,
      explanation: `typeof ${chosen.expr} é "${chosen.type}". ${chosen.why}`,
    };
  },
});
