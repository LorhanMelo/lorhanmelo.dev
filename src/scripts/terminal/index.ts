// Terminal mode: a small fake shell over the same content as the ascii view.

import { content, profile, type Locale } from '../../data/site';
import { currentMode } from '../modes';
import { createCommands } from './commands';
import { complete } from './complete';
import { createOutput } from './output';
import { lookup, parse } from './parse';
import { createViewer } from './viewer';

const PROMPT = 'guest@lorhan:~$';
const MAX_HISTORY = 100;

interface Options {
  root: HTMLElement;
  locale: Locale;
  /** Page URL of each language, for `lang`. */
  langUrls: Record<Locale, string>;
}

export function startTerminal({ root, locale, langUrls }: Options) {
  const text = content[locale];
  const outEl = root.querySelector<HTMLElement>('[data-out]')!;
  const input = root.querySelector<HTMLInputElement>('[data-in]')!;

  const history: string[] = [];
  let cursor = 0;

  const out = createOutput(outEl, (command) => run(command));
  const viewer = createViewer(outEl, out, text.terminal);
  const { commands, candidates } = createCommands({
    text,
    locale,
    langUrls,
    out,
    history,
    open: viewer.open,
    clear() {
      viewer.close();
      out.clear();
    },
  });

  const scrollDown = () => input.scrollIntoView({ block: 'nearest' });

  async function run(raw: string) {
    const line = raw.trim();
    out.prompt(PROMPT, line);
    if (line) {
      history.push(line);
      if (history.length > MAX_HISTORY) history.shift();
      cursor = history.length;

      const { name, arg } = parse(line);
      const command = lookup(commands, name);
      try {
        if (command) await command(arg);
        else out.printWith(text.terminal.notFound, line.split(/\s+/)[0], 'err');
      } catch (err) {
        // one friendly line instead of a broken shell
        out.print(text.terminal.oops, 'err');
        console.warn(`[terminal] "${name}" failed`, err);
      }
    }
    scrollDown();
  }

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const value = input.value;
      input.value = '';
      run(value);
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      cursor = Math.max(0, Math.min(history.length, cursor + (e.key === 'ArrowUp' ? -1 : 1)));
      input.value = history[cursor] ?? '';
    } else if (e.key === 'Tab' && input.value.trim()) {
      // on an empty line Tab keeps its normal job of moving focus
      e.preventDefault();
      const { value, matches } = complete(input.value, candidates);
      input.value = value;
      if (matches.length > 1) out.print(matches.join('   '), 'dim');
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      commands.clear('');
    }
  });

  // clicking anywhere in the terminal focuses the prompt, unless it was a link/button or a text selection
  root.addEventListener('click', (e) => {
    if (getSelection()?.toString() || (e.target as HTMLElement).closest('a, button')) return;
    input.focus({ preventScroll: true });
  });

  let booted = false;
  const onModeChange = () => {
    if (currentMode() !== 'terminal') return viewer.close();
    if (!booted) {
      booted = true;
      out.print(`${profile.name} · ${profile.place}`, 'dim');
      out.print(text.terminal.welcome);
      run('neofetch');
    }
    input.focus({ preventScroll: true });
  };
  addEventListener('modechange', onModeChange);
  onModeChange();
}
