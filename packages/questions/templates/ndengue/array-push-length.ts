import { defineTemplate, uniqueOptions } from "../../src/define-template";

const NAMES = ["Ana", "Bruno", "Celeste", "Domingos", "Edna", "Filipe", "Graça", "Hélder"];
const LISTS = ["nomes", "equipa", "convidados", "alunos"];

export default defineTemplate({
  id: "array-push-length",
  version: 1,
  level: "ndengue",
  topic: "arrays",
  type: "output",
  author: "yuri-gomes",

  generate({ int, pick, shuffle }) {
    const list = pick(LISTS);
    const people = shuffle(NAMES);
    const initial = int(1, 4);
    const pushed = int(1, 3);
    const total = initial + pushed;

    const startValues = people
      .slice(0, initial)
      .map((name) => `"${name}"`)
      .join(", ");
    const pushes = people.slice(initial, total).map((name) => `${list}.push("${name}");`);

    const code = [
      `const ${list} = [${startValues}];`,
      ...pushes,
      `console.log(${list}.length);`,
    ].join("\n");

    return {
      code,
      options: uniqueOptions(String(total), [
        String(total - 1),
        String(total + 1),
        String(initial),
        "TypeError",
      ]),
      answer: String(total),
      explanation:
        `push() acrescenta ao fim e altera o próprio array, mesmo declarado com const. ` +
        `O array começa com ${initial} e recebe mais ${pushed}, por isso length é ${total}.`,
    };
  },
});
