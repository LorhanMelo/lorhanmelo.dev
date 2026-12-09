// All of the site's text, in every language. Both display modes render from here, so copy only
// changes in one place. English is the default and lives at /; Portuguese lives at /pt-br/.

import type { ModelId } from '../scripts/models';

export const locales = ['en', 'pt-br'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'en';

export const profile = {
  name: 'lorhan melo',
  place: 'blumenau, br',
  timeZone: 'America/Sao_Paulo',
};

export interface Section {
  id: string;
  title: string;
  /** HTML is allowed (em, a, &amp;). */
  paragraphs?: string[];
  /** Rendered as a rotating list: one item highlighted at a time, its piece shown in 3D on the stage. */
  likes?: Like[];
}

export interface Piece {
  model: ModelId;
  caption: string;
}

export interface Like {
  /** Folder name in terminal mode (`ls into/<id>`); the same in every language. */
  id: string;
  text: string;
  /** One is picked at random each time the item comes up. */
  pieces: Piece[];
}

export interface Link {
  label: string;
  href?: string;
  note: string;
}

export interface Content {
  /** Value of <html lang>. */
  htmlLang: string;
  /** Browser tab and search result title. */
  title: string;
  description: string;
  sections: Section[];
  elsewhere: string;
  links: Link[];
  hint: string;
  /** Replaces `hint` on touch screens, where there is no mouse to move. */
  hintTouch: string;
  footer: string;
  terminalSoon: string;
  /** The word between the time and the place in the status line: "12:20 in blumenau, br". */
  timeIn: string;
  doing: { asleep: string; coffee: string; work: string; guitar: string; off: string; late: string };
  terminal: TerminalText;
}

/** Terminal mode's own text. Command names stay in English in every language, as in a real shell. */
export interface TerminalText {
  /** First line after the boot sequence. `code` spans become clickable commands. */
  welcome: string;
  /** One line per command for `help`. */
  help: Record<string, string>;
  /** Last line of `help`, a nudge that more commands exist than it lists. */
  hidden: string;
  notFound: string;
  noSuchThing: string;
  opening: string;
  openHint: string;
  /** Reply to `lang` naming the language already shown. */
  langHere: string;
  /** Shown instead of an error when a command fails. */
  oops: string;
  /** Shown when the browser cannot draw 3D (no WebGL) or three.js fails to load. */
  no3d: string;
  sudo: string;
  rm: string;
  vasco: string;
  /** `neofetch` card rows, label then value; the status row is added live. */
  card: [string, string][];
  statusLabel: string;
}

const github = 'https://github.com/LorhanMelo';
const linkedin = 'https://www.linkedin.com/in/lorhanfmelo/';
const email = 'mailto:6lorhanfelipe6@gmail.com';

export const content: Record<Locale, Content> = {
  en: {
    htmlLang: 'en',
    title: 'lorhan melo · security & compliance engineer',
    description: 'Security & compliance engineer in Blumenau, Brazil. Ex-SDET. Plays guitar too loud.',
    sections: [
      {
        id: 'about',
        title: 'about',
        paragraphs: [
          `I'm a security &amp; compliance engineer at a US healthcare SaaS company. I write code, test it, try to break it, and read the fine print so the rest of the team doesn't have to: audits, policies, pentests, and a lot of "are we sure about this?" before things ship.`,
          `Before that I spent three years at Oracle as an SDET, breaking things on purpose. Before <em>that</em>, T-Systems, my first real job. Bachelor of Science in Computer Science from FURB, 2025.`,
        ],
      },
      {
        id: 'now',
        title: 'now',
        paragraphs: [
          `Honestly? Almost all my hours go to work projects right now. My own stuff lives in half-finished folders. It'll show up here when it's slightly less embarrassing.`,
        ],
      },
      {
        id: 'side-quest',
        title: 'side quest',
        paragraphs: [
          `I also run a small short-term rental business. Turns out guests and auditors have one thing in common: they both find the thing you forgot.`,
        ],
      },
      {
        id: 'into',
        title: "things I'm into",
        likes: [
          {
            id: 'animals',
            text: 'animals, all of them, especially the weird ones',
            pieces: [
              { model: 'snake', caption: 'snake. no legs, no problem.' },
              { model: 'dachshund', caption: 'dachshund. the long boy.' },
              { model: 'crocodile', caption: "crocodile. the dinosaurs' cousin that made it." },
              { model: 'shark', caption: 'shark. older than trees, literally.' },
              { model: 'orca', caption: "orca. the ocean's actual boss." },
            ],
          },
          {
            id: 'guitar',
            text: 'playing guitar, usually too loud',
            pieces: [
              { model: 'guitar', caption: 'the guitar. where it all started.' },
              { model: 'amp', caption: "the amp. the neighbors' least favorite object." },
              { model: 'pedal', caption: "the pedal. one more won't hurt." },
              { model: 'ozzy', caption: 'ozzy osbourne. prince of darkness, 1948–2025.' },
            ],
          },
          {
            id: 'art',
            text: 'art, philosophy, sociology',
            pieces: [
              { model: 'pipe', caption: "ceci n'est pas une pipe. magritte, kind of." },
              { model: 'books', caption: 'the to-read pile. it only grows.' },
              { model: 'bust', caption: 'some greek guy. probably said something deep.' },
            ],
          },
          {
            id: 'vasco',
            text: 'soccer, or really just Vasco da Gama',
            pieces: [
              { model: 'crest', caption: 'Club de Regatas Vasco da Gama.' },
              { model: 'dinamite', caption: "roberto dinamite. the club's biggest idol and all-time top scorer." },
              { model: 'freeKick', caption: 'juninho pernambucano. you know which free kick.' },
              {
                model: 'letter',
                caption: 'resposta histórica, 1924. Vasco refused to drop its Black and working-class players.',
              },
            ],
          },
        ],
      },
    ],
    elsewhere: 'elsewhere',
    links: [
      { label: 'github', href: github, note: 'projects coming when I find the time, promise' },
      { label: 'linkedin', href: linkedin, note: 'the serious version' },
      { label: 'email', href: email, note: 'I actually reply' },
    ],
    hint: 'move the mouse · click for another',
    hintTouch: 'drag to turn · tap for another',
    footer: 'made by hand.',
    terminalSoon: 'still being built. come back later.',
    timeIn: 'in',
    doing: {
      asleep: 'probably asleep',
      coffee: 'probably making coffee',
      work: 'at work',
      guitar: 'probably playing guitar',
      off: 'probably off somewhere',
      late: 'should be asleep',
    },
    terminal: {
      welcome: 'welcome. type `help` or click a command.',
      help: {
        whoami: "who's this",
        now: "what I'm up to",
        'side-quest': 'the thing on the side',
        ls: 'look around (try `ls into`)',
        cat: 'read a file (try `cat about.txt`)',
        open: 'open something in 3D (try `open snake`)',
        neofetch: 'the whole thing in one card',
        links: 'where else to find me',
        date: 'what time it is here',
        lang: 'switch language: `lang en` or `lang pt`',
        ascii: 'back to the ascii view',
        clear: 'clean the screen',
      },
      hidden: 'there are a few hidden ones too.',
      notFound: 'command not found: {x}. try `help`',
      noSuchThing: 'nothing called {x} in here. try `ls into`',
      opening: 'opening {x}...',
      openHint: 'it follows your mouse (or finger). `open` something else to swap it.',
      langHere: "you're already here.",
      oops: 'something broke on my end. try again, or `help`.',
      no3d: "this browser can't draw the 3D part, sorry. everything else works.",
      sudo: 'nice try. this incident will be reported to compliance.',
      rm: 'absolutely not.',
      vasco: 'the giant of the hill.',
      card: [
        ['role', 'security & compliance engineer'],
        ['does', 'code · tests · breaks things · reads the fine print'],
        ['before', 'oracle (sdet, 3 yrs) · t-systems'],
        ['school', 'B.S. computer science, FURB 2025'],
        ['side', 'short-term rentals'],
        ['into', 'animals · guitar · art · Vasco'],
        ['speaks', 'english · português'],
      ],
      statusLabel: 'status',
    },
  },

  'pt-br': {
    htmlLang: 'pt-BR',
    title: 'lorhan melo · segurança e compliance',
    description: 'Segurança e compliance em Blumenau. Ex-SDET. Toca guitarra alto demais.',
    sections: [
      {
        id: 'about',
        title: 'sobre',
        paragraphs: [
          `Trabalho com segurança e compliance numa empresa americana de software pra saúde. Na prática: escrevo código, testo, tento quebrar e leio as letrinhas miúdas pra galera não precisar. Auditoria, política, pentest e muito "peraí, tem certeza?" antes de subir qualquer coisa.`,
          `Antes disso fiquei três anos na Oracle como SDET, quebrando coisa de propósito. Antes <em>disso</em>, T-Systems, meu primeiro emprego de verdade. Me formei em Ciência da Computação na FURB em 2025.`,
        ],
      },
      {
        id: 'now',
        title: 'agora',
        paragraphs: [
          `Vou ser sincero: quase todo o meu tempo hoje vai pros projetos do trabalho. Minhas coisas tão largadas em pasta pela metade. Quando ficarem menos vergonhosas, aparecem aqui.`,
        ],
      },
      {
        id: 'side-quest',
        title: 'side quest',
        paragraphs: [
          `Também tenho um negocinho de aluguel por temporada. E descobri que hóspede e auditor são iguais: os dois acham justamente aquilo que você esqueceu.`,
        ],
      },
      {
        id: 'into',
        title: 'o que eu curto',
        likes: [
          {
            id: 'animals',
            text: 'bicho, qualquer um, quanto mais esquisito melhor',
            pieces: [
              { model: 'snake', caption: 'cobra. não tem perna e nem precisa.' },
              { model: 'dachshund', caption: 'salsicha. o cachorro mais comprido do rolê.' },
              { model: 'crocodile', caption: 'crocodilo. primo dos dinossauros, só que deu certo.' },
              { model: 'shark', caption: 'tubarão. mais velho que as árvores. sério.' },
              { model: 'orca', caption: 'orca. quem manda no mar é ela.' },
            ],
          },
          {
            id: 'guitar',
            text: 'tocar guitarra, quase sempre alto demais',
            pieces: [
              { model: 'guitar', caption: 'a guitarra. onde tudo começou.' },
              { model: 'amp', caption: 'o amplificador. o pesadelo dos vizinhos.' },
              { model: 'pedal', caption: 'o pedal. só mais um, prometo.' },
              { model: 'ozzy', caption: 'ozzy osbourne. o príncipe das trevas, 1948–2025.' },
            ],
          },
          {
            id: 'art',
            text: 'arte, filosofia, sociologia',
            pieces: [
              { model: 'pipe', caption: "ceci n'est pas une pipe. tipo o magritte." },
              { model: 'books', caption: 'a pilha de livros pra ler. só aumenta.' },
              { model: 'bust', caption: 'um grego aí. com certeza falou algo profundo.' },
            ],
          },
          {
            id: 'vasco',
            text: 'futebol. tá, é só o Vasco mesmo',
            pieces: [
              { model: 'crest', caption: 'Club de Regatas Vasco da Gama.' },
              { model: 'dinamite', caption: 'roberto dinamite. maior ídolo e maior artilheiro da história do Vasco.' },
              { model: 'freeKick', caption: 'juninho pernambucano. você sabe de qual falta eu tô falando.' },
              {
                model: 'letter',
                caption:
                  'resposta histórica, 1924. mandaram tirar os jogadores negros e operários, e o Vasco bancou todos eles.',
              },
            ],
          },
        ],
      },
    ],
    elsewhere: 'me acha aqui',
    links: [
      { label: 'github', href: github, note: 'projetos vêm quando sobrar tempo, prometo' },
      { label: 'linkedin', href: linkedin, note: 'a versão engravatada' },
      { label: 'email', href: email, note: 'respondo, juro' },
    ],
    hint: 'mexe o mouse · clica que troca',
    hintTouch: 'arrasta pra girar · toca que troca',
    footer: 'feito na mão.',
    terminalSoon: 'ainda tô construindo. volta depois.',
    timeIn: 'em',
    doing: {
      asleep: 'deve estar dormindo',
      coffee: 'deve estar passando um café',
      work: 'trabalhando',
      guitar: 'deve estar tocando guitarra',
      off: 'deve estar por aí',
      late: 'já devia estar dormindo',
    },
    terminal: {
      welcome: 'fala. digita `help` ou clica num comando.',
      help: {
        whoami: 'quem é esse cara',
        now: 'no que eu tô agora',
        'side-quest': 'o corre paralelo',
        ls: 'dá uma olhada (tenta `ls into`)',
        cat: 'lê um arquivo (tenta `cat about.txt`)',
        open: 'abre alguma coisa em 3D (tenta `open snake`)',
        neofetch: 'tudo num cartão só',
        links: 'onde mais me achar',
        date: 'que horas são aqui',
        lang: 'troca o idioma: `lang en` ou `lang pt`',
        ascii: 'volta pra visão ascii',
        clear: 'limpa a tela',
      },
      hidden: 'tem uns escondidos também.',
      notFound: 'comando não encontrado: {x}. tenta `help`',
      noSuchThing: 'não tem nada chamado {x} aqui. tenta `ls into`',
      opening: 'abrindo {x}...',
      openHint: 'segue o mouse (ou o dedo). dá `open` em outra coisa pra trocar.',
      langHere: 'já tá aqui.',
      oops: 'deu ruim aqui do meu lado. tenta de novo, ou `help`.',
      no3d: 'esse navegador não consegue desenhar o 3D, foi mal. o resto funciona.',
      sudo: 'boa tentativa. esse incidente vai ser reportado pro compliance.',
      rm: 'nem pensar.',
      vasco: 'o gigante da colina.',
      card: [
        ['cargo', 'segurança e compliance'],
        ['faz', 'código · testes · quebra coisas · lê as letrinhas miúdas'],
        ['antes', 'oracle (sdet, 3 anos) · t-systems'],
        ['estudo', 'ciência da computação, FURB 2025'],
        ['por fora', 'aluguel por temporada'],
        ['curte', 'bicho · guitarra · arte · Vasco'],
        ['fala', 'english · português'],
      ],
      statusLabel: 'status',
    },
  },
};
