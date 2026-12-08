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
    playCta: "Jogar Online →",
    arcadeCta: "Ver Salas Disponíveis",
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
        hash: "c3e8f17",
        name: "Fase 1 · Cartas (Ataque & Defesa)",
        text: "Salas de 4 a 8 devs com 1 GB ou 2 GB de memória RAM. 6 rondas de cartas: acertas para atacar a memória dos outros.",
        available: true,
      },
      {
        hash: "b72d04a",
        name: "Desafio do dia",
        text: "Uma pergunta igual para toda a gente, uma vez por dia. O resultado vai para o WhatsApp.",
        available: true,
      },
      {
        hash: "d40b9e2",
        name: "Fase 2 · Golo (Campo 2D)",
        text: "Completa o código da jogada para desviar da defesa e marcar golo.",
        available: false,
      },
      {
        hash: "e5a1c6d",
        name: "Fase 3 & Pair Programming",
        text: "Tower defense de cibersegurança no servidor e modo cooperativo com amigos contra um boss.",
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
        name: "Salas Online (Ataque & Defesa)",
        text: "Vê as salas disponíveis, escolhe 1 GB ou 2 GB de RAM e entra no duelo de 6 cartas.",
      },
      { href: "/diario", name: "Desafio do dia", text: "Uma pergunta, uma tentativa." },
    ],
    errors: {
      invalid: "Esse e-mail não parece válido.",
      generic: "Não foi possível entrar. Tenta outra vez.",
    },
  },

  online: {
    title: "Arena Online · Ataque & Defesa",
    intro:
      "Escolhe uma sala disponível para entrar já, ou cria uma sala privada com 1 GB ou 2 GB de memória para jogar com amigos.",
    level: "Nível da sala",
    memory: "Memória inicial (RAM)",
    memoryLabel: (mb: number) => (mb >= 1024 ? `${mb / 1024} GB` : `${mb} MB`),
    roomsTitle: "Salas disponíveis agora",
    roomsEmpty: "Nenhuma sala aberta neste momento. Podes criar uma ou entrar na fila automática.",
    roomJoin: "Entrar na sala →",
    roomQueue: "Entrar na fila",
    roomOpen: "Aberta",
    roomPlaying: "Em jogo",
    quickJoin: "Entrar numa sala pública →",
    quickJoinHint: "Começa com 4 devs · 6 rondas de cartas (Ataque & Defesa).",
    createPrivate: "Criar sala privada",
    createPrivateHint: "Recebes um código para convidar amigos. Tu decides quando começa.",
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
    title: "Estás na fila de espera",
    position: (n: number) => `${n}.º na fila`,
    eta: (minutes: number) =>
      minutes === 1
        ? "Tempo estimado para entrar na sala: ~1 minuto"
        : `Tempo estimado para entrar na sala: ~${minutes} minutos`,
    reasons: {
      "server-full":
        "Todas as salas estão ocupadas. Entras automaticamente assim que abrir uma vaga.",
      "room-full": "A sala está cheia. Entras assim que alguém sair.",
      "room-busy": "Está uma partida a decorrer. Entras quando ela acabar.",
    },
    leave: "Sair da fila",
  },

  room: {
    code: "Código da sala",
    publicRoom: "Sala pública",
    privateRoom: "Sala privada",
    leader: "Em frente",
    last: "Em último",
    eliminated: "Stack Overflow",
    shield: "Escudo",
    reactLabel: "Reagir na sala",
    emojis: {
      laugh: { icon: "😂", label: "Riso" },
      cool: { icon: "😎", label: "Óculos" },
      cry: { icon: "😭", label: "Choro" },
      smart: { icon: "🤓", label: "Inteligente" },
      angry: { icon: "😡", label: "Com raiva" },
    },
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
    round: (n: number, total: number) => `Carta ${n} de ${total}`,
    nextRound: "A próxima carta está a chegar",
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
