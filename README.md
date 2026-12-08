# Kamba

Jogo online de desafios de JavaScript em que devs competem em salas de 4 a 8 jogadores. As perguntas têm tempo curto (10 a 25 s) para que a resposta saia da cabeça de quem joga, e não de um chat de IA.

Uma solução Suez Inovações.

> Estado: em desenvolvimento. Já dá para jogar o Arcade, o Desafio do dia e o modo online (salas públicas e privadas com rondas de perguntas). As cartas e as fases Golo e Ataque/Defesa vêm a seguir.

## Como se joga

Há cinco ligas, que são também os níveis das perguntas:

| Nível     | Liga       |
| --------- | ---------- |
| Iniciante | Ndengue    |
| Júnior    | Kamba      |
| Pleno     | Mais-velho |
| Fullstack | Kota       |
| Master    | Soba       |

Modos de jogo:

- **Arcade**: sem tempo, com explicação depois de cada resposta e trilhas por tema (arrays, async, closures, event loop).
- **Desafio do dia**: a mesma pergunta para toda a gente, uma vez por dia. O resultado sai num texto curto para partilhar no WhatsApp.
- **Contra o PC**: bots com nível e personalidade próprios.
- **Duelo online**: salas públicas ou privadas (código de 6 caracteres).
- **Pair Programming**: dois jogadores contra um boss, cada um só vê metade do código.

Para jogar basta o e-mail: sem palavra-passe e sem confirmação, porque a ideia é estar a jogar em segundos. Nas salas e no ranking, os outros só vêem o e-mail mascarado (`yuri*****@***.com`).

No modo online entras numa sala pública, que começa sozinha quando há 4 devs, ou crias uma sala privada e envias o link aos amigos. Cada partida tem 6 rondas, e cada dev recebe uma variação diferente da mesma pergunta. Se o servidor estiver na capacidade máxima de salas, ou se a sala estiver cheia ou a meio de uma partida, ficas numa fila e entras quando houver lugar.

A partida online completa vai ter três fases. Nas **Cartas**, cada jogador começa com 8 MB de memória e um baralho de cartas-conceito (`try/catch`, `Promise.all`, `Closure`...); quem acerta mais depressa ataca, e quem fica sem memória sofre Stack Overflow e sai. No **Golo**, escreve-se ou completa-se código como `bola.chutar(angulo, forca)` para marcar. No **Ataque/Defesa**, defende-se um servidor de ondas de SQL injection, XSS e força bruta.

As perguntas são modelos com variáveis, e não perguntas fixas. O servidor preenche nomes, números e ordem, por isso dois jogadores na mesma sala recebem variações diferentes da mesma pergunta. O código aparece desenhado em canvas com uma marca de água com o nome do jogador, o tempo é controlado pelo servidor e a resposta certa só chega ao cliente depois da revelação.

## Stack

Monorepo com pnpm workspaces e Turborepo.

```
apps/
  web/          Next.js (App Router), PixiJS para o código das perguntas e Phaser para as salas
  api/          Fastify, Socket.IO e Prisma
packages/
  shared/       tipos, eventos do socket e schemas zod usados pela web e pela api
  questions/    modelos de pergunta (onde a comunidade contribui)
  config/       tsconfig, eslint e prettier partilhados
```

PostgreSQL guarda utilizadores, partidas e ranking. Redis guarda os leaderboards. As salas vivem em memória no processo da API, com limites configuráveis no `.env` (`MAX_ROOMS`, `MAX_PRIVATE_ROOMS`, `MAX_ONLINE_PLAYERS`); para correr mais do que uma instância é preciso passar esse estado para o Redis.

## Correr localmente

Precisas de Node.js 22, pnpm 10 e Docker.

```bash
git clone https://github.com/Yuri-Joel/quiz-games.git
cd quiz-games
cp .env.example .env
docker compose up -d          # PostgreSQL e Redis
pnpm install
pnpm db:migrate
pnpm dev
```

A web abre em `http://localhost:3000` e a API em `http://localhost:4000`.

Para testar uma sala sozinho, põe `ROOM_MIN_PLAYERS=2` no `.env` e abre o jogo em duas janelas privadas com e-mails diferentes.

Para correr os testes, o lint e a verificação de tipos:

```bash
pnpm test
pnpm lint
pnpm typecheck
```

## Contribuir

A forma mais simples de ajudar é escrever perguntas. Cada pergunta é um ficheiro em `packages/questions`, e o `CONTRIBUTING.md` explica o formato, mostra um exemplo e diz como testar o modelo antes de abrir o PR. Para código, bugs e ideias, abre uma issue primeiro.

## Sobre

O Kamba nasceu de uma ideia do Yuri Gomes, desenvolvedor da Suez Inovações e jogador de jogos online há muitos anos. Queria um sítio onde os devs de Luanda e do resto do país medissem forças em JavaScript a sério, com ranking por província e por universidade, e onde quem está a começar pudesse aprender no modo Arcade sem pressão.

É o primeiro projecto open-source da Suez Inovações, empresa angolana de software e audiovisual sediada em Luanda. O jogo vive na secção Desenvolvedores do site da Suez.

## Licença

Copyright (C) 2026 Suez Inovações. Distribuído sob a licença AGPL-3.0: ver [LICENSE](LICENSE). Se puseres uma versão modificada do jogo a correr num servidor público, tens de disponibilizar o código dessa versão.

---

## In English

Kamba is an online JavaScript challenge game where developers compete in rooms of 4 to 8 players, with 10 to 25 seconds per question so there is no time to ask an AI. Questions are templates filled in by the server, so each player gets a different variation. It has a learning mode (Arcade), a daily challenge, bots, online duels and a co-op mode, plus ELO rankings by league, province and university. Players log in with just an e-mail and appear masked in rooms and rankings. Built with Next.js, PixiJS, Phaser, Fastify, Socket.IO, Prisma, PostgreSQL and Redis. Made in Luanda by Suez Inovações. Contributions, especially new question templates, are welcome; see `CONTRIBUTING.md`.
