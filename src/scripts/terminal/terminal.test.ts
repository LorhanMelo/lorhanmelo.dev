import { describe, expect, it } from 'vitest';
import { complete } from './complete';
import { lookup, parse } from './parse';

describe('parse', () => {
  it('lowercases the command and keeps the argument as typed', () => {
    expect(parse('  OPEN  FreeKick ')).toEqual({ name: 'open', arg: 'FreeKick' });
  });

  it('handles an empty line', () => {
    expect(parse('   ')).toEqual({ name: '', arg: '' });
  });
});

describe('lookup', () => {
  const table = { help: 1 };

  it('finds own commands', () => {
    expect(lookup(table, 'help')).toBe(1);
  });

  it.each(['constructor', '__proto__', 'toString', 'hasOwnProperty'])('ignores inherited %s', (name) => {
    expect(lookup(table, name)).toBeUndefined();
  });
});

describe('complete', () => {
  const candidates = (cmd: string) => (cmd ? (cmd === 'open' ? ['snake', 'shark', 'guitar'] : []) : ['help', 'ls']);

  it('fills in a single match', () => {
    expect(complete('he', candidates)).toEqual({ value: 'help', matches: ['help'] });
    expect(complete('open gu', candidates).value).toBe('open guitar');
  });

  it('returns every match when there are several, without changing the input', () => {
    expect(complete('open s', candidates)).toEqual({ value: 'open s', matches: ['snake', 'shark'] });
  });

  it('leaves unknown input alone', () => {
    expect(complete('xyz', candidates)).toEqual({ value: 'xyz', matches: [] });
  });
});
