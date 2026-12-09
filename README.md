# lorhanmelo.dev

My personal site. One page, two ways to read it: an **ascii** view where the things I like are
3D models drawn in text characters, and a **terminal** view where the same content is a small
fake shell. English by default, Portuguese at `/pt-br/`.

| ascii                         | terminal                            |
| ----------------------------- | ----------------------------------- |
| ![ascii mode](docs/ascii.png) | ![terminal mode](docs/terminal.png) |

## Why it looks like this

I didn't want a portfolio or a CV page. I wanted something closer to a personal corner of the
internet: short, honest, a bit nerdy, and fun to poke at. A few decisions came out of that:

- **Text as the medium.** Everything, the 3D included, ends up as monospace characters. It keeps
  the page quiet and gives it one consistent look.
- **Two modes instead of one design.** Some people want to scroll and look, others want to type.
  Both read from the same data, so they never drift apart.
- **Models built in code, not downloaded.** Every model (the snake, the guitar, the Vasco crest,
  the 1924 letter...) is assembled from three.js primitives in TypeScript. No asset files, no
  licensing questions, and they can animate however I want.
- **No framework on the client.** The page is static HTML with a few small scripts. three.js is
  the only heavy dependency, and it's only downloaded when a model is actually drawn.

## Stack

| Tool                                          | Why                                                                                                                      |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| [Astro](https://astro.build)                  | Static output by default, built-in i18n routing, bundled scripts, and a CSP that hashes its own scripts. No runtime.     |
| TypeScript (strict)                           | The content is typed, so a missing translation or a caption pointing at a model that doesn't exist fails the type check. |
| [three.js](https://threejs.org) + AsciiEffect | Renders the scene, then turns pixel brightness into characters.                                                          |
| Vitest, ESLint, Prettier                      | Tests for the pure logic, linting, one code style.                                                                       |
| GitHub Actions + Pages                        | Check, lint, test, build and deploy on every push to `main`.                                                             |

## How it works

**Content.** All copy lives in [`src/data/site.ts`](src/data/site.ts), one object per language,
both checked against the same `Content` type. Both modes render from it.

**ascii mode.** The list under "things I'm into" cycles on its own. Each turn picks a random
piece for that item and puts its model on the stage, which follows the pointer. Models are lit
in grayscale on purpose: AsciiEffect maps brightness to characters, so materials are chosen by
how bright they read (`WHITE` draws dense glyphs, `DARK` sparse ones, `HOLE` none).

**terminal mode.** A tiny command parser over the same content. `help` lists the commands,
`ls into` shows the categories, `open <thing>` draws that model inline in the scrollback. It has
history (↑/↓), Tab completion, clickable commands for touch screens, and a few hidden commands.

**Languages.** `/` is English, `/pt-br/` is Portuguese. Command names stay in English in both,
like a real shell; the output is translated.

## Project structure

```
src/
  data/site.ts            all copy, both languages
  pages/                  / and /pt-br/, plus robots.txt
  layouts/Base.astro      <head>, top bar, language and mode switches
  components/
    AsciiMode.astro
    TerminalMode.astro
  scripts/
    modes.ts              switching between ascii and terminal
    likes.ts              the rotating list
    stage.ts              three.js scene + AsciiEffect
    models/               every 3D model, built from primitives
    terminal/             parser, commands, completion, output, inline viewer
  styles/global.css
```

## Running it

Needs Node 22.23+ (`.nvmrc` pins 24).

```sh
npm install
npm run dev        # http://localhost:4321
```

| Script            | What it does                         |
| ----------------- | ------------------------------------ |
| `npm run dev`     | Dev server with hot reload           |
| `npm run build`   | Static build into `dist/`            |
| `npm run preview` | Serves the build locally             |
| `npm run check`   | Type-checks `.ts` and `.astro` files |
| `npm run lint`    | ESLint                               |
| `npm run format`  | Prettier                             |
| `npm test`        | Vitest                               |

## Deploy

[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) runs on every push to `main`:
type check, lint, tests, `npm audit` on runtime dependencies, build, then publish to GitHub
Pages. The site URL and base path come from `actions/configure-pages`, so the same build works on
`<user>.github.io/<repo>/` and on a custom domain.

## Security

It's a static site with no backend, forms or cookies, so there isn't much to attack. I work in
security, so I did it properly anyway:

- **Content-Security-Policy** generated by Astro: only the build's own scripts run (matched by
  hash), no plugins, no form submissions, no requests to other origins.
- **Terminal input never becomes HTML.** What a visitor types is only inserted as text, and
  commands are looked up by own key, so `constructor` or `__proto__` don't resolve to anything.
  The lookup is covered by tests.
- **Failures stay contained.** A broken command prints one line, and no WebGL just means no 3D.
- **CI** runs with least-privilege permissions per job, and Dependabot keeps npm packages and
  Actions up to date.

## Accessibility

Respects `prefers-reduced-motion` (no autoplay, no scramble, still frames), works with a
keyboard, and every terminal command can also be clicked.

## License

The code is [MIT](LICENSE). The text and personal content are mine, so please don't reuse them
as your own.
