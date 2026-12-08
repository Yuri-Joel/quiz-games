import type { Level, QuestionType, Topic } from "@kamba/shared";

export const messages = {
  brand: {
    name: "Kamba",
    signature: "uma solução Suez Inovações",
    section: "Desenvolvedores",
    footer: "Desafios de JavaScript a contra-relógio. Uma solução Suez Inovações, feita em Luanda.",
  },

  nav: {
    arcade: "arcade",
    online: "online",
    daily: "desafio-do-dia",
    ranking: "ranking",
    play: "Iniciar jogo",
    logout: "sair",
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
    status: "salas abertas · Luanda · online",
    title: "Prova que és dev. Em 10 segundos.",
    intro:
      "Kamba é um jogo de JavaScript a contra-relógio, feito em Luanda pela Suez Inovações. " +
      "Perguntas curtas, 10 a 25 segundos para responder: não dá tempo de perguntar a uma IA.",
    playCta: "Iniciar jogo →",
    arcadeCta: "▶ Treinar no Arcade",
    ticker: [
      "closures",
      "event loop",
      "Promise.all",
      "hoisting",
      "this",
      "async/await",
      "prototype",
      "setTimeout",
      "typeof null",
      "spread",
      "generators",
      "try/catch",
    ],
    devsEyebrow: "// devs online",
    devsTitle: "Estes são os devs que estão a jogar.",
    devsOnline: (n: number) => (n === 1 ? "1 dev numa sala" : `${n} devs em salas`),
    roomsOpen: (n: number) => (n === 1 ? "1 sala aberta" : `${n} salas abertas`),
    devsEmpty: "Ninguém no ranking de hoje ainda. O primeiro lugar está livre.",
    devsRankingLink: "Ver o ranking completo →",
    modesEyebrow: "// git log --modos",
    modesTitle: "Escolhe como queres jogar.",
    modes: [
      {
        hash: "a1f9c3e",
        name: "Arcade",
        text: "Sem relógio e com explicação depois de cada resposta. Para aprender por tema.",
        available: true,
      },
      {
        hash: "b72d04a",
        name: "Desafio do dia",
        text: "Uma pergunta igual para toda a gente, uma vez por dia. O resultado vai para o WhatsApp.",
        available: true,
      },
      {
        hash: "c3e8f17",
        name: "Modo online",
        text: "Salas de 4 a 8 devs, públicas ou privadas. Convidas os amigos com um código.",
        available: true,
      },
      {
        hash: "d40b9e2",
        name: "Contra o PC",
        text: "Bots com nível e personalidade.",
        available: false,
      },
      {
        hash: "e5a1c6d",
        name: "Pair Programming",
        text: "Dois devs contra um boss, cada um só vê metade do código.",
        available: false,
      },
    ],
    available: "HEAD",
    soon: "em breve",
    leaguesEyebrow: "// ligas",
    leaguesTitle: "Do Ndengue ao Soba.",
    leaguesText: "Cada pergunta tem um nível. Quanto mais alto, menos tempo tens.",
    contributeCommand: '$ git commit -m "adicionei uma pergunta"',
    contributeTitle: "Escreve perguntas para o jogo.",
    contributeText:
      "O código é aberto. Cada pergunta é um ficheiro TypeScript com variáveis, " +
      "e os testes confirmam a resposta antes do merge.",
    contributeLink: "Ver o guia de contribuição →",
    repoUrl: "https://github.com/Yuri-Joel/quiz-games",
    contributingUrl: "https://github.com/Yuri-Joel/quiz-games/blob/main/CONTRIBUTING.md",
  },

  play: {
    title: "Iniciar jogo",
    prompt: "dev@kamba:~$ login",
    intro: "Só precisamos do teu e-mail. Sem palavra-passe, sem confirmação.",
    email: "E-mail",
    enter: "Entrar →",
    privacy:
      "No ranking e nas salas, os outros só vêem o teu e-mail mascarado, por exemplo yuri*****@***.com.",
    signedAs: "Estás a jogar como",
    chooseTitle: "O que vamos jogar?",
    options: [
      {
        href: "/online",
        name: "Modo online",
        text: "Salas de 4 a 8 devs, a contar para o ranking.",
      },
      { href: "/arcade", name: "Arcade", text: "Sem relógio, com explicação." },
      { href: "/diario", name: "Desafio do dia", text: "Uma pergunta, uma tentativa." },
    ],
    errors: {
      invalid: "Esse e-mail não parece válido.",
      generic: "Não foi possível entrar. Tenta outra vez.",
    },
  },

  online: {
    title: "Modo online",
    intro:
      "Entra numa sala pública para jogar com quem estiver online, ou cria uma sala privada e convida os teus amigos.",
    level: "Nível da sala",
    quickJoin: "Entrar numa sala pública →",
    quickJoinHint: "Começa sozinha quando houver 4 devs.",
    createPrivate: "Criar sala privada",
    createPrivateHint: "Recebes um código para partilhar. Tu decides quando começa.",
    joinWithCode: "Entrar com código",
    codePlaceholder: "ABC234",
    join: "Entrar",
    stats: (players: number, rooms: number) =>
      `${players} ${players === 1 ? "dev" : "devs"} em ${rooms} ${rooms === 1 ? "sala" : "salas"}`,
    connecting: "A ligar ao servidor...",
    errorFor: (code: string): string =>
      ({
        "room-not-found": "Não existe nenhuma sala com esse código.",
        "not-authenticated": "Inicia o jogo com o teu e-mail primeiro.",
        "not-host": "Só quem criou a sala pode começar.",
        "not-enough-players": "Ainda não há devs suficientes.",
      })[code] ?? "Algo correu mal. Tenta outra vez.",
  },

  queue: {
    title: "Estás na fila",
    position: (n: number) => `${n}.º na fila`,
    reasons: {
      "server-full":
        "O servidor está na capacidade máxima de salas. Entras assim que uma sala fechar.",
      "room-full": "A sala está cheia. Entras assim que alguém sair.",
      "room-busy": "Está uma partida a decorrer. Entras quando ela acabar.",
    },
    leave: "Sair da fila",
  },

  room: {
    code: "Código da sala",
    publicRoom: "Sala pública",
    privateRoom: "Sala privada",
    waiting: (have: number, need: number) =>
      have >= need ? "Já há devs suficientes." : `A aguardar outros devs (${have}/${need})`,
    emptySeat: "à espera de um dev",
    host: "anfitrião",
    you: "tu",
    invite: "Convida amigos",
    inviteText: (code: string, url: string) =>
      `Bora jogar Kamba? Entra na minha sala de JavaScript com o código ${code}: ${url}`,
    copyLink: "Copiar link",
    copied: "Link copiado",
    shareWhatsApp: "Enviar por WhatsApp",
    start: "Começar partida →",
    starting: "A partida vai começar. Prepara-te.",
    round: (n: number, total: number) => `Ronda ${n} de ${total}`,
    nextRound: "A próxima ronda está a chegar",
    finished: "Fim da partida",
    rematch: "Fica na sala para jogar outra vez. A próxima partida abre daqui a pouco.",
    leave: "Sair da sala",
    answered: "respondeu",
    points: (n: number) => `${n} pts`,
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
