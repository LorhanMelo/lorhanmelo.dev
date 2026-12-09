// `open` draws a model inside the scrollback. Only one is live at a time: opening another
// stops the previous stage and removes its box, so the terminal holds at most one WebGL context.

import type { Piece } from '../../data/site';
import type { Stage } from '../stage';
import type { Output } from './output';

export function createViewer(out: HTMLElement, output: Output, text: { openHint: string; no3d: string }) {
  let stage: Stage | null = null;
  let figure: HTMLElement | null = null;
  let hint: HTMLElement | null = null;

  function close() {
    try {
      stage?.stop();
    } catch {
      // already being thrown away
    }
    stage = null;
    figure?.remove();
    hint?.remove();
    figure = hint = null;
  }

  async function open(piece: Piece) {
    close();
    const fig = document.createElement('figure');
    const box = document.createElement('div');
    box.className = 'viewer';
    const caption = document.createElement('figcaption');
    caption.textContent = piece.caption;
    fig.append(box, caption);
    out.append(fig);
    figure = fig;

    hint = output.line('dim');
    hint.append(...output.rich(text.openHint));

    try {
      const { startStage } = await import('../stage');
      if (figure !== fig) return; // something else was opened while three.js was loading
      stage = startStage(box, () => {}, { distance: 5.5 });
      stage.show(piece.model);
    } catch (err) {
      // no WebGL, or the three.js chunk failed to load
      if (figure === fig) close();
      output.print(text.no3d, 'err');
      console.warn('[terminal] 3D viewer failed', err);
    }
  }

  return { open, close };
}
