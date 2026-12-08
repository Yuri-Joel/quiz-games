# Contribuir para o Kamba

Obrigado por quereres ajudar. Há duas formas de contribuir: escrever perguntas, que não exige conhecer o resto do projecto, e mexer no código da web ou da API.

Antes de começar, lê o [código de conduta](CODE_OF_CONDUCT.md).

## Escrever perguntas

Cada pergunta é um **modelo**: um ficheiro TypeScript em `packages/questions/templates/<nível>/` com uma função `generate` que recebe um gerador aleatório e devolve uma variação da pergunta. O servidor chama essa função com uma seed diferente para cada jogo, por isso dois jogadores na mesma sala vêem nomes, números e ordens diferentes.

Os níveis são `ndengue`, `kamba`, `mais-velho`, `kota` e `soba`. Os temas são `basics`, `arrays`, `closures`, `async` e `event-loop`.

### Tipos de pergunta

| Tipo              | O que o jogador faz                         | O que `generate` devolve                                     |
| ----------------- | ------------------------------------------- | ------------------------------------------------------------ |
| `output`          | Escolhe o que o código imprime              | `code`, `options` (4, com a certa), `answer`                 |
| `short-value`     | Escreve o valor impresso                    | `code`, `answer`                                             |
| `true-false`      | Diz se a afirmação "imprime X" é verdadeira | `code`, `claim`, `answer` (boolean)                          |
| `find-bug`        | Toca na linha com o bug                     | `code`, `answer` (número da linha, a começar em 1)           |
| `order-execution` | Ordena os logs                              | `code`, `answer` (array de etiquetas pela ordem em que saem) |
| `complete-code`   | Escolhe o que preenche `___`                | `code` com um `___`, `options`, `answer`, `expectedOutput`   |

Todos os tipos devolvem também uma `explanation`: duas ou três frases que explicam o porquê da resposta e não se limitam a repeti-la. É o que o jogador lê no modo Arcade.

### Exemplo

```ts
// packages/questions/templates/kamba/closure-counter.ts
import { defineTemplate, uniqueOptions } from "../../src/define-template";

export default defineTemplate({
  id: "closure-counter",
  version: 1,
  level: "kamba",
  topic: "closures",
  type: "output",
  author: "o-teu-utilizador-do-github",

  generate({ int, pick }) {
    const fn = pick(["makeCounter", "createTally", "buildClicker"]);
    const start = int(0, 5);
    const calls = int(2, 4);
    const expected = start + calls;

    const code = [
      `function ${fn}() {`,
      `  let n = ${start};`,
      `  return () => ++n;`,
      `}`,
      ``,
      `const next = ${fn}();`,
      ...Array.from({ length: calls - 1 }, () => `next();`),
      `console.log(next());`,
    ].join("\n");

    return {
      code,
      options: uniqueOptions(String(expected), [
        String(start + 1),
        String(expected - 1),
        String(start),
        String(expected + 1),
      ]),
      answer: String(expected),
      explanation:
        `Cada chamada a next() usa o mesmo n guardado na closure. ` +
        `Começa em ${start} e é incrementado ${calls} vezes.`,
    };
  },
});
```

O gerador aleatório tem `int(min, max)`, `pick(lista)`, `shuffle(lista)` e `chance(probabilidade)`. Não uses `Math.random()`: a mesma seed tem de dar sempre a mesma pergunta.

`uniqueOptions` junta a resposta às alternativas, tira repetidas e falha se ficarem menos de 4. Assim, se a tua pergunta puder gerar opções iguais, és tu que o descobres nos testes e não um jogador a meio de uma partida.

### Regras

- O código da pergunta tem de caber num ecrã de telemóvel: até 12 linhas e 50 caracteres por linha.
- Uma pergunta deve ler-se no tempo do nível (25 s em Ndengue, 10 s em Soba).
- Só uma resposta pode estar certa. Se houver discussão possível, reescreve a pergunta.
- O que conta é o que o Node imprime. Se o código lançar um erro, a resposta é o nome do erro (`TypeError`, `ReferenceError`).
- Evita código que dependa do ambiente, como o `this` no topo de um ficheiro, que é diferente no browser, em CommonJS e em módulos ES.
- Os textos (explicações, nomes de variáveis em português) seguem o português de Angola.

### Como testar

1. Regista o modelo em `packages/questions/src/registry.ts`. O teste falha se houver um ficheiro em `templates/` por registar.
2. Vê como a pergunta fica:

   ```bash
   pnpm --filter @kamba/questions preview closure-counter
   pnpm --filter @kamba/questions preview closure-counter 1234   # com uma seed fixa
   ```

3. Corre os testes:

   ```bash
   pnpm --filter @kamba/questions test
   ```

Os testes geram 50 variações de cada modelo e executam o código. Nos tipos `output`, `short-value`, `true-false` e `order-execution`, confirmam que o Node imprime mesmo a resposta. Nos `complete-code`, confirmam que só a opção certa produz `expectedOutput`. Nos `find-bug`, o teste só verifica que a linha existe, por isso explica bem o bug no PR.

Para mudar um modelo que já existe, sobe o `version`. As respostas antigas continuam ligadas à versão com que foram jogadas.

## Contribuir com código

Precisas de Node.js 22, pnpm 10 e Docker. Os passos para correr o projecto estão no [README](README.md#correr-localmente).

- Abre uma issue antes de começar algo grande, para combinarmos a abordagem.
- Código, nomes e comentários em inglês. Textos da interface em português de Angola, sempre em `apps/web/src/messages/pt-AO.ts`.
- Comentários só para explicar o porquê.
- Valida com zod todas as entradas da API e todos os eventos do socket. Os schemas partilhados ficam em `packages/shared`.
- O servidor é a autoridade. O cliente nunca recebe a resposta certa antes da revelação nem calcula pontos.
- Commits pequenos, um assunto por commit, no formato [Conventional Commits](https://www.conventionalcommits.org/): `feat(api): ...`, `fix(web): ...`, `test(questions): ...`.

Antes de abrir o PR:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm format
```

O CI corre as mesmas verificações em cada PR.

## Licença

Ao contribuir, aceitas que o teu contributo seja distribuído sob a licença [AGPL-3.0](LICENSE).
