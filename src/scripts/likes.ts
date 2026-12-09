// The "things I'm into" list. Items take turns being highlighted; each turn picks a random piece
// of that item (never the same one twice in a row) and hands it to `onPick`.

import type { Like, Piece } from '../data/site';

const TURN_MS = 5000; // keep in step with the `turn` animation in global.css

export interface LikesControl {
  /** The piece on show now. */
  current(): Piece;
  /** Picks another piece of the item on show. */
  reroll(): void;
}

export function startLikes(root: HTMLElement, likes: Like[], onPick: (piece: Piece) => void): LikesControl {
  const items = [...root.querySelectorAll<HTMLButtonElement>('[data-like]')];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // matches the server render: item 0, first piece
  let active = 0;
  const lastPiece = likes.map(() => -1);
  lastPiece[0] = 0;
  let timer = 0;
  let paused = false;
  let onScreen = false;
  let activatedAt = 0;

  function pickPiece(i: number): number {
    const n = likes[i].pieces.length;
    if (n === 1) return 0;
    let p: number;
    do p = Math.floor(Math.random() * n);
    while (p === lastPiece[i]);
    return p;
  }

  function activate(i: number) {
    active = i;
    activatedAt = performance.now();
    items.forEach((el, j) => el.setAttribute('aria-current', String(j === i)));
    lastPiece[i] = pickPiece(i);
    onPick(likes[i].pieces[lastPiece[i]]);
  }

  // Autoplay only while visible, not hovered, and motion is allowed. The CSS progress bar is
  // restarted together with the timer so they stay in sync.
  function schedule() {
    clearTimeout(timer);
    const running = onScreen && !paused && !reducedMotion;
    root.classList.toggle('playing', running);
    if (!running) return;
    const bar = items[active];
    bar.classList.remove('tick');
    void bar.offsetWidth;
    bar.classList.add('tick');
    timer = window.setTimeout(() => {
      activate((active + 1) % likes.length);
      schedule();
    }, TURN_MS);
  }

  items.forEach((el, i) => {
    const enter = () => {
      paused = true;
      if (i !== active) activate(i);
      schedule();
    };
    const leave = () => {
      paused = false;
      schedule();
    };
    el.addEventListener('mouseenter', enter);
    // keyboard focus only; a mouse click focuses too, but hover already handled that
    el.addEventListener('focus', () => el.matches(':focus-visible') && enter());
    el.addEventListener('mouseleave', leave);
    el.addEventListener('blur', leave);
    // Clicking the active item rerolls its piece. On touch, a tap fires a fake hover and then the
    // click, so ignore clicks within 300 ms of activating or it would pick twice.
    el.addEventListener('click', () => {
      if (i !== active) enter();
      else if (performance.now() - activatedAt > 300) activate(i);
    });
  });

  // Observe the whole panel, not the list, so it keeps cycling when the list is scrolled away.
  // A hidden panel never intersects, which is what pauses it in terminal mode.
  new IntersectionObserver(([e]) => {
    onScreen = e.isIntersecting;
    schedule();
  }).observe(root.closest('[data-mode-panel]') ?? root);

  return {
    current: () => likes[active].pieces[lastPiece[active]],
    reroll() {
      activate(active);
      schedule();
    },
  };
}
