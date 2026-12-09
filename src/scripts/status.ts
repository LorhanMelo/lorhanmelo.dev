import { profile, type Content } from '../data/site';

/** Local time in Blumenau and a guess at what Lorhan is doing at that hour. */
export function probably(labels: Content['doing'], date = new Date()): { time: string; doing: string } {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: profile.timeZone,
      hour: '2-digit',
      minute: '2-digit',
      weekday: 'short',
      hourCycle: 'h23',
    })
      .formatToParts(date)
      .map((p) => [p.type, p.value]),
  );
  const h = Number(parts.hour);
  const weekend = parts.weekday === 'Sat' || parts.weekday === 'Sun';

  let doing: string;
  if (h < 7) doing = labels.asleep;
  else if (h < 9) doing = labels.coffee;
  else if (!weekend && h < 18) doing = labels.work;
  else if (h < 23) doing = weekend ? labels.off : labels.guitar;
  else doing = labels.late;

  return { time: `${parts.hour}:${parts.minute}`, doing };
}

export function startClock(node: HTMLElement, text: Content): () => void {
  const tick = () => {
    const { time, doing } = probably(text.doing);
    node.textContent = `${time} ${text.timeIn} ${profile.place} · ${doing}`;
  };
  tick();
  const id = setInterval(tick, 30_000);
  return () => clearInterval(id);
}
