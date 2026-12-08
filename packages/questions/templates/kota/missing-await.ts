import { defineTemplate } from "../../src/define-template";

const RESOURCES = ["jogadores", "partidas", "escolas", "cartas"];

export default defineTemplate({
  id: "missing-await",
  version: 1,
  level: "kota",
  topic: "async",
  type: "find-bug",
  author: "yuri-gomes",

  generate({ pick, chance }) {
    const resource = pick(RESOURCES);
    const guard = chance(0.5);
    const lines = [
      `async function carregar(id) {`,
      ...(guard ? [`  if (!id) throw new Error("id em falta");`] : []),
      `  const url = \`/api/${resource}/\${id}\`;`,
      `  const resposta = fetch(url);`,
      `  if (!resposta.ok) return null;`,
      `  return await resposta.json();`,
      `}`,
    ];

    return {
      code: lines.join("\n"),
      answer: guard ? 4 : 3,
      explanation:
        "fetch devolve uma Promise. Sem await, resposta é a Promise e não a Response: " +
        "resposta.ok é undefined e a função devolve sempre null. Falta await antes de fetch.",
    };
  },
});
