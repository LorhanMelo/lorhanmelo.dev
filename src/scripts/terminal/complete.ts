/**
 * Tab completion on the last word. One match fills it in; several are returned so the caller can
 * list them, like bash does.
 */
export function complete(value: string, candidates: (command: string) => string[]) {
  const words = value.split(/\s+/);
  const last = words.at(-1) ?? '';
  const options = words.length === 1 ? candidates('') : candidates(words[0]);
  const matches = options.filter((o) => o.startsWith(last));
  if (matches.length === 1) words[words.length - 1] = matches[0];
  return { value: words.join(' '), matches };
}
