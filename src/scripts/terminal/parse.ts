/** "open  Snake " -> { name: 'open', arg: 'Snake' }. Names are case-insensitive, args are kept as typed. */
export function parse(input: string) {
  const [name = '', ...rest] = input.trim().split(/\s+/);
  return { name: name.toLowerCase(), arg: rest.join(' ') };
}

/**
 * Looks a command up by own key only. A plain `table[name]` would also find inherited members,
 * so typing `constructor` or `__proto__` would "run" something.
 */
export function lookup<T>(table: Record<string, T>, name: string): T | undefined {
  return Object.hasOwn(table, name) ? table[name] : undefined;
}
