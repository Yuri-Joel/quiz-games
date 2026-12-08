import { defineTemplate, uniqueOptions } from "../../src/define-template";

const MESSAGES = ["sem rede", "timeout", "token expirado", "servidor em baixo"];

export default defineTemplate({
  id: "promise-all-reject",
  version: 1,
  level: "kota",
  topic: "async",
  type: "output",
  author: "yuri-gomes",

  generate({ int, pick, chance }) {
    const message = pick(MESSAGES);
    const method = chance(0.6) ? "all" : "allSettled";
    const a = int(1, 9);
    const b = int(1, 9);
    const answer = method === "all" ? message : "3";

    return {
      code: [
        `Promise.${method}([`,
        `  Promise.resolve(${a}),`,
        `  Promise.reject(new Error("${message}")),`,
        `  Promise.resolve(${b}),`,
        `])`,
        `  .then((valores) => console.log(valores.length))`,
        `  .catch((erro) => console.log(erro.message));`,
      ].join("\n"),
      options: uniqueOptions(answer, [message, "3", "2", "undefined"]),
      answer,
      explanation:
        method === "all"
          ? "Promise.all rejeita assim que uma das Promises rejeita, e o then nunca corre. " +
            `O catch recebe o erro "${message}".`
          : "Promise.allSettled nunca rejeita. Espera por todas e devolve um array com um " +
            "objecto por Promise, por isso length é 3.",
    };
  },
});
