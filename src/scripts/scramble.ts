export const RAMP = ' .:-=+*#%@';

/**
 * Headings start as random ramp characters and settle into their real text, left to right,
 * the first time each one scrolls into view.
 */
export function scrambleOnView(nodes: Iterable<HTMLElement>): () => void {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      io.unobserve(e.target);
      scramble(e.target as HTMLElement);
    }
  });
  for (const n of nodes) io.observe(n);
  return () => io.disconnect();
}

function scramble(node: HTMLElement) {
  const target = node.textContent ?? '';
  let frame = 0;
  const id = setInterval(() => {
    const settled = Math.floor(frame / 2);
    node.textContent = [...target]
      .map((ch, i) => (i < settled || ch === ' ' ? ch : RAMP[1 + Math.floor(Math.random() * (RAMP.length - 1))]))
      .join('');
    if (settled >= target.length) clearInterval(id);
    frame++;
  }, 35);
}
