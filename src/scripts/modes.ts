// Both modes live on the same page; <html data-mode> decides which one is visible.
// Switching saves the choice, updates the hash and fires `modechange` so each mode can
// start or stop its own animation loop.

export type Mode = 'ascii' | 'terminal';
const MODES: Mode[] = ['ascii', 'terminal'];

export const currentMode = (): Mode => document.documentElement.dataset.mode as Mode;

export function setMode(mode: Mode) {
  document.documentElement.dataset.mode = mode;
  try {
    localStorage.setItem('mode', mode);
  } catch {
    // storage blocked (private window etc.): still switch, just don't remember it
  }
  history.replaceState(null, '', mode === 'ascii' ? location.pathname : `#${mode}`);
  syncButtons();
  dispatchEvent(new CustomEvent<Mode>('modechange', { detail: mode }));
}

function syncButtons() {
  for (const b of document.querySelectorAll<HTMLButtonElement>('[data-set-mode]')) {
    b.setAttribute('aria-pressed', String(b.dataset.setMode === currentMode()));
  }
}

export function initModes() {
  syncButtons();
  // anything with data-set-mode works as a switch, e.g. `cd ../ascii` in the terminal
  document.addEventListener('click', (e) => {
    const mode = (e.target as HTMLElement).closest<HTMLElement>('[data-set-mode]')?.dataset.setMode as Mode;
    if (MODES.includes(mode) && mode !== currentMode()) setMode(mode);
  });
  addEventListener('hashchange', () => {
    const mode = location.hash.slice(1) as Mode;
    if (MODES.includes(mode) && mode !== currentMode()) setMode(mode);
  });
}
