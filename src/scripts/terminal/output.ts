// Everything the terminal prints goes through here. Site copy may carry markup (<em>, &amp;) and
// `backticked` commands, which become buttons. Anything the visitor typed is inserted as a text
// node only, so it can never turn into HTML or into a clickable command.

const MAX_ECHO = 40;

export type Output = ReturnType<typeof createOutput>;

export function createOutput(root: HTMLElement, run: (command: string) => void) {
  const line = (cls = '') => {
    const el = document.createElement('div');
    el.className = `ln ${cls}`.trim();
    root.append(el);
    return el;
  };

  const commandButton = (command: string) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'cmd';
    b.textContent = command;
    b.addEventListener('click', () => run(command));
    return b;
  };

  /** Splits copy on backticks: text, `command`, text, ... */
  const rich = (copy: string): Node[] =>
    copy.split(/`([^`]+)`/).map((part, i) => (i % 2 ? commandButton(part) : document.createTextNode(part)));

  const dim = (nodes: Node[]) =>
    nodes.map((n) => {
      if (n.nodeType !== Node.TEXT_NODE) return n;
      const span = document.createElement('span');
      span.className = 'dim';
      span.append(n);
      return span;
    });

  return {
    line,
    rich,
    dim,
    clear: () => root.replaceChildren(),

    print(copy: string, cls = '') {
      line(cls).append(...rich(copy));
    },

    printHtml(html: string) {
      line().innerHTML = html;
    },

    /** Copy with a `{x}` slot filled by visitor input, which stays plain text. */
    printWith(template: string, input: string, cls = '') {
      const [before, after = ''] = template.split('{x}');
      const shown = input.length > MAX_ECHO ? `${input.slice(0, MAX_ECHO)}…` : input;
      line(cls).append(...rich(before), document.createTextNode(shown), ...rich(after));
    },

    /** The visitor's own words, echoed back verbatim. */
    printPlain(text: string, cls = '') {
      line(cls).textContent = text;
    },

    /** Two columns; a long right-hand cell wraps inside its own column. */
    table(rows: [Node[], Node[]][]) {
      const grid = line('table');
      for (const [left, right] of rows) {
        const a = document.createElement('span');
        a.append(...left);
        const b = document.createElement('span');
        b.append(...right);
        grid.append(a, b);
      }
    },

    prompt(prompt: string, command: string) {
      const el = line('echo');
      const ps = document.createElement('span');
      ps.className = 'ps';
      ps.textContent = prompt;
      el.append(ps, ` ${command}`);
    },
  };
}
