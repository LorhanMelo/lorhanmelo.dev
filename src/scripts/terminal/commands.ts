import { profile, type Content, type Locale, type Piece } from '../../data/site';
import { setMode } from '../modes';
import { probably } from '../status';
import type { Output } from './output';

const LOGO = [' _    __  __ ', '| |  |  \\/  |', '| |__| |\\/| |', '|____|_|  |_|'];
export const FILES = ['about.txt', 'now.txt', 'side-quest.txt', 'links.txt'];

export type Command = (arg: string) => void | Promise<void>;

interface Context {
  text: Content;
  locale: Locale;
  langUrls: Record<Locale, string>;
  out: Output;
  history: readonly string[];
  open: (piece: Piece) => Promise<void>;
  clear: () => void;
}

export function createCommands({ text, locale, langUrls, out, history, open, clear }: Context) {
  const t = text.terminal;
  const sections = new Map(text.sections.map((s) => [s.id, s]));
  const likes = text.sections.find((s) => s.likes)?.likes ?? [];
  const pieces = new Map(likes.flatMap((l) => l.pieces.map((p) => [p.model.toLowerCase(), p])));
  const plain = (s: string) => [document.createTextNode(s)];

  const cat = (id: string) => sections.get(id)?.paragraphs?.forEach((p) => out.printHtml(p));

  function neofetch() {
    const { time, doing } = probably(text.doing);
    const rows: [string, string][] = [
      ['', profile.name],
      ['', '-'.repeat(profile.name.length)],
      ...t.card,
      [t.statusLabel, `${time} · ${doing}`],
    ];
    const width = Math.max(...rows.map(([k]) => k.length));
    const card = out.line('card');
    rows.forEach(([key, value], i) => {
      const row = document.createElement('div');
      row.className = 'row';
      const logo = document.createElement('span');
      logo.className = 'logo';
      logo.textContent = (LOGO[i] ?? '').padEnd(LOGO[0].length + 3);
      const k = document.createElement('span');
      k.className = 'key';
      k.textContent = key ? `${key.padEnd(width)}  ` : '';
      row.append(logo, k, value);
      card.append(row);
    });
  }

  function ls(arg: string) {
    const path = arg.replace(/\/$/, '');
    if (!path) return out.print([...FILES, 'into/'].join('   '));
    if (path === 'into') return out.table(likes.map((l) => [out.rich(`\`ls into/${l.id}\``), plain(l.text)]));
    const like = likes.find((l) => path === `into/${l.id}` || path === l.id);
    if (!like) return out.printWith(t.noSuchThing, arg, 'err');
    out.table(like.pieces.map((p) => [out.rich(`\`open ${p.model.toLowerCase()}\``), plain(p.caption)]));
  }

  function links() {
    out.table(
      text.links.map((l) => {
        const a = document.createElement('a');
        a.href = l.href ?? '#';
        a.textContent = l.label;
        if (l.href?.startsWith('http')) {
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
        }
        return [[a], plain(l.note)];
      }),
    );
  }

  function help() {
    out.table(Object.entries(t.help).map(([cmd, what]) => [out.rich(`\`${cmd}\``), out.dim(out.rich(what))]));
    out.print(t.hidden, 'dim');
  }

  const commands: Record<string, Command> = {
    help,
    whoami: () => cat('about'),
    now: () => cat('now'),
    'side-quest': () => cat('side-quest'),
    ls,
    cat(arg) {
      if (!arg) return out.print(t.help.cat, 'dim');
      const id = arg.replace(/\.txt$/, '');
      if (id === 'links') return links();
      if (!sections.get(id)?.paragraphs) return out.printWith(t.noSuchThing, arg, 'err');
      cat(id);
    },
    open(arg) {
      const key = arg.toLowerCase();
      const like = likes.find((l) => l.id === key);
      const pool = like ? like.pieces : !key || key === 'random' ? [...pieces.values()] : [];
      const piece = pieces.get(key) ?? pool[Math.floor(Math.random() * pool.length)];
      if (!piece) return out.printWith(t.noSuchThing, arg, 'err');
      out.printWith(t.opening, piece.model.toLowerCase(), 'dim');
      return open(piece);
    },
    neofetch,
    links,
    date() {
      const { time, doing } = probably(text.doing);
      out.print(`${time} ${text.timeIn} ${profile.place} · ${doing}`);
    },
    lang(arg) {
      const to = arg.startsWith('pt') ? 'pt-br' : arg === 'en' ? 'en' : null;
      if (!to) return out.print(t.help.lang, 'dim');
      if (to === locale) return out.print(t.langHere, 'dim');
      location.href = `${langUrls[to]}#terminal`;
    },
    ascii: () => setMode('ascii'),
    clear,

    // not listed in `help`
    cd(arg) {
      if (!arg || arg === '~') return; // already home
      if (arg === '..' || arg.includes('ascii')) return setMode('ascii');
      out.printWith(t.noSuchThing, arg, 'err');
    },
    history: () => history.forEach((h, i) => out.print(`${String(i + 1).padStart(3)}  ${h}`, 'dim')),
    echo: (arg) => out.printPlain(arg),
    sudo: () => out.print(t.sudo, 'err'),
    rm: () => out.print(t.rm, 'err'),
    vasco: () => out.print(t.vasco),
    exit: () => setMode('ascii'),
  };

  /** What Tab can complete after each command. */
  function candidates(command: string): string[] {
    if (!command) return ['help', ...Object.keys(t.help)];
    if (command === 'open') return [...likes.map((l) => l.id), ...pieces.keys()];
    if (command === 'cat') return FILES;
    if (command === 'ls') return ['into/', ...likes.map((l) => `into/${l.id}`)];
    return [];
  }

  return { commands, candidates };
}
