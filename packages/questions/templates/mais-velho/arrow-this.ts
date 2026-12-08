import { defineTemplate, uniqueOptions } from "../../src/define-template";

const NAMES = ["Nzinga", "Mandume", "Ekuikui", "Lueji", "Kimpa"];

// Uses a class on purpose: class bodies are always strict mode, so a detached
// method gets this === undefined in Node, browsers and ES modules alike.
export default defineTemplate({
  id: "arrow-this",
  version: 1,
  level: "mais-velho",
  topic: "basics",
  type: "output",
  author: "yuri-gomes",

  generate({ pick, chance }) {
    const name = pick(NAMES);
    const instance = pick(["perfil", "jogador", "conta"]);
    const useArrow = chance(0.5);
    const called = useArrow ? "saudarSeta" : "saudar";
    const answer = useArrow ? name : "TypeError";

    return {
      code: [
        `class Jogador {`,
        `  nome = "${name}";`,
        `  saudarSeta = () => this.nome;`,
        `  saudar() {`,
        `    return this.nome;`,
        `  }`,
        `}`,
        ``,
        `const ${instance} = new Jogador();`,
        `const fn = ${instance}.${called};`,
        `console.log(fn());`,
      ].join("\n"),
      options: uniqueOptions(answer, [name, "TypeError", "undefined", '""']),
      answer,
      explanation: useArrow
        ? "A arrow function num campo da classe captura o this da instância quando é criada. " +
          `Mesmo separada do objecto, continua a devolver "${name}".`
        : "Ao guardar o método numa variável perde-se a ligação ao objecto. Dentro de uma classe " +
          "o código é sempre strict mode, por isso this é undefined e ler this.nome lança TypeError.",
    };
  },
});
