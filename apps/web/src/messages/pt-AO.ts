import type { Level, QuestionType, Topic } from "@kamba/shared";

export const messages = {
  brand: {
    name: "Kamba",
    signature: "uma solução Suez Inovações",
    section: "Desenvolvedores",
  },

  nav: {
    arcade: "Arcade",
    daily: "Desafio do dia",
    ranking: "Ranking",
    login: "Entrar",
    logout: "Sair",
  },

  levels: {
    ndengue: { name: "Ndengue", tier: "Iniciante" },
    kamba: { name: "Kamba", tier: "Júnior" },
    "mais-velho": { name: "Mais-velho", tier: "Pleno" },
    kota: { name: "Kota", tier: "Fullstack" },
    soba: { name: "Soba", tier: "Master" },
  } satisfies Record<Level, { name: string; tier: string }>,

  topics: {
    basics: { name: "Fundamentos", hint: "tipos, coerção, this, prototype e hoisting" },
    arrays: { name: "Arrays", hint: "map, filter, reduce e ciclos" },
    closures: { name: "Closures", hint: "funções que guardam o âmbito onde nasceram" },
    async: { name: "Async", hint: "Promises, async e await" },
    "event-loop": { name: "Event loop", hint: "microtasks, timers e ordem de execução" },
  } satisfies Record<Topic, { name: string; hint: string }>,

  questionPrompt: {
    output: "O que é que este código imprime?",
    "find-bug": "Toca na linha que tem o bug.",
    "order-execution": "Em que ordem aparecem os logs? Toca nos itens pela ordem certa.",
    "complete-code": "O que falta no espaço ___ para o código funcionar?",
    "true-false": "Verdadeiro ou falso?",
    "short-value": "Escreve o valor que aparece na consola.",
    "open-code": "Escreve o código.",
  } satisfies Record<QuestionType, string>,

  question: {
    codeLabel: (lines: number) => `Código da pergunta, ${lines} linhas`,
    claimLead: "Este código imprime",
    true: "Verdadeiro",
    false: "Falso",
    shortValuePlaceholder: "sem aspas, por exemplo: object",
    selectedLine: (line: number) => `Linha ${line}`,
    noLineSelected: "Nenhuma linha escolhida",
    orderUndo: "Desfazer",
    confirm: "Confirmar",
    correct: "Certo",
    wrong: "Errado",
    answerWas: "Resposta certa:",
    timeLeft: (seconds: number) => `${seconds} s`,
    timeUp: "Acabou o tempo",
  },

  home: {
    title: "Desafios de JavaScript a contra-relógio",
    intro:
      "Kamba é um jogo para devs: perguntas curtas de JavaScript, com 10 a 25 segundos para responder. " +
      "Não dá tempo de perguntar a uma IA, por isso conta mesmo o que sabes.",
    dailyCta: "Jogar o desafio de hoje",
    arcadeCta: "Treinar no Arcade",
    modesTitle: "Modos",
    available: "Disponível",
    soon: "Em breve",
    modes: [
      {
        name: "Desafio do dia",
        text: "A mesma pergunta para toda a gente, uma vez por dia. Partilha o resultado no WhatsApp.",
        available: true,
      },
      {
        name: "Arcade",
        text: "Sem tempo e com explicação depois de cada resposta. Escolhe o tema e o nível.",
        available: true,
      },
      {
        name: "Contra o PC",
        text: "Bots com nível e personalidade, para treinar a velocidade.",
        available: false,
      },
      {
        name: "Duelo online",
        text: "Salas de 4 a 8 jogadores, com cartas, golos e defesa do servidor.",
        available: false,
      },
      {
        name: "Pair Programming",
        text: "Dois jogadores contra um boss, cada um só vê metade do código.",
        available: false,
      },
    ],
    leaguesTitle: "Ligas",
    leaguesText: "Cada pergunta tem um nível. No ranking, os níveis são as ligas.",
    contributeTitle: "Escreve perguntas para o jogo",
    contributeText:
      "As perguntas vivem num repositório aberto. Cada uma é um ficheiro TypeScript com variáveis, " +
      "e os testes confirmam a resposta antes do merge.",
    contributeLink: "Ver o guia de contribuição",
    repoUrl: "https://github.com/SUEZ-WORKSPACE/kamba/blob/main/CONTRIBUTING.md",
  },

  login: {
    title: "Entrar",
    intro: "Precisas de conta para jogar o desafio do dia e aparecer no ranking. O Arcade é livre.",
    github: "Entrar com GitHub",
    or: "ou recebe um link por e-mail",
    email: "E-mail",
    send: "Enviar link",
    sent: (email: string) =>
      `Enviámos um link para ${email}. Abre-o neste dispositivo nos próximos 15 minutos.`,
    errors: {
      github: "Não foi possível entrar com o GitHub. Tenta outra vez.",
      link: "O link expirou ou já foi usado. Pede um novo.",
      generic: "Algo correu mal. Tenta outra vez daqui a pouco.",
    },
  },

  arcade: {
    title: "Arcade",
    intro:
      "Aqui não há relógio. Responde, lê a explicação e passa à seguinte. As respostas contam para o teu histórico se tiveres sessão iniciada.",
    allLevels: "Todos os níveis",
    questionsCount: (n: number) => (n === 1 ? "1 modelo" : `${n} modelos`),
    start: "Começar",
    next: "Próxima pergunta",
    back: "Mudar de tema",
    score: (right: number, total: number) => `${right} certas em ${total}`,
  },

  daily: {
    title: "Desafio do dia",
    intro: (seconds: number) =>
      `Uma pergunta, ${seconds} segundos e uma tentativa. O relógio começa quando carregares em começar e não pára se recarregares a página.`,
    levelOfDay: "Nível de hoje",
    topicOfDay: "Tema",
    loginToPlay: "Entra para jogar",
    start: "Começar",
    tabWarning: "Sair do separador durante a pergunta tira pontos.",
    resultTitle: "O teu resultado de hoje",
    points: (n: number) => `${n} pontos`,
    timeLabel: "Tempo",
    time: (ms: number) => `${(ms / 1000).toFixed(1).replace(".", ",")} s`,
    rank: (rank: number, players: number) => `${rank}.º de ${players}`,
    noRank: "Sem lugar no ranking",
    comeBack: "Volta amanhã para a próxima.",
    share: "Partilhar no WhatsApp",
    copy: "Copiar texto",
    copied: "Copiado",
    seeRanking: "Ver o ranking de hoje",
    shareText: (input: {
      date: string;
      correct: boolean;
      time: string;
      points: number;
      rank: string;
      url: string;
    }) =>
      [
        `Kamba, desafio do dia ${input.date}`,
        input.correct
          ? `Acertei em ${input.time} e fiz ${input.points} pontos (${input.rank}).`
          : "Hoje falhei. Amanhã há mais.",
        input.url,
      ].join("\n"),
  },

  ranking: {
    title: "Ranking do desafio do dia",
    date: (date: string) => `Dia ${date}`,
    empty: "Ainda ninguém jogou hoje. Podes ser o primeiro.",
    position: "Lugar",
    player: "Jogador",
    points: "Pontos",
  },

  errors: {
    generic: "Algo correu mal. Tenta outra vez.",
    offline: "Sem ligação ao servidor. Confirma a tua rede.",
    alreadyPlayed: "Já jogaste o desafio de hoje.",
  },
};

export type Messages = typeof messages;
