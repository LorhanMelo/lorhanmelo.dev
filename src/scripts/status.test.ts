import { describe, expect, it } from 'vitest';
import { content } from '../data/site';
import { probably } from './status';

const labels = content.en.doing;
// Blumenau is UTC-3 all year.
const at = (iso: string) => probably(labels, new Date(`${iso}-03:00`));

describe('probably', () => {
  it('reports the local time in Blumenau', () => {
    expect(at('2026-12-09T08:05:00').time).toBe('08:05');
  });

  it.each([
    ['2026-12-09T03:00:00', labels.asleep],
    ['2026-12-09T08:00:00', labels.coffee],
    ['2026-12-09T14:00:00', labels.work], // Wednesday
    ['2026-12-09T20:00:00', labels.guitar],
    ['2026-12-12T14:00:00', labels.off], // Saturday
    ['2026-12-09T23:30:00', labels.late],
  ])('%s -> %s', (iso, expected) => {
    expect(at(iso).doing).toBe(expected);
  });
});
