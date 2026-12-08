// Usage: pnpm --filter @kamba/questions preview <template-id> [seed]
import { instantiate } from "../src/instantiate";
import { getTemplate, templates } from "../src/registry";
import { runSnippet } from "../src/run-snippet";

const [id, seedArg] = process.argv.slice(2);
const template = id ? getTemplate(id) : undefined;

if (!template) {
  console.error(
    `Modelo não encontrado. Disponíveis:\n${templates.map((t) => `  ${t.id}`).join("\n")}`,
  );
  process.exit(1);
}

const seed = seedArg ? Number(seedArg) : Math.floor(Math.random() * 1_000_000);
const { question, key } = instantiate(template, seed);

console.log(`${template.id} (${template.level}, ${template.type}), seed ${seed}\n`);
console.log(question.code);
console.log();
if (question.options) console.log("Opções:", question.options.join(" | "));
if (question.items) console.log("Itens:", question.items.join(" "));
if (question.claim) console.log("Afirmação: imprime", question.claim);
console.log("Resposta:", JSON.stringify(key.answer));
console.log("Explicação:", key.explanation);
if (template.type !== "find-bug" && template.type !== "complete-code") {
  console.log("\nO Node imprime:\n" + (await runSnippet(question.code)));
}
