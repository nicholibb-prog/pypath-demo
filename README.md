# PyPath

**Learn Python in 30 days, in your browser.** Nothing to install, no account, no API key.

**[Try the demo](https://nicholibb-prog.github.io/pypath-demo/)**

![A Day 14 lesson: a program with a bug, the Run and Submit buttons, and the tutor pointing at the range that goes one step too far](docs/images/lesson.png)

## What you get

- **30 days of lessons.** Each day has a short review, one new idea, a worked example, exercises and a recap.
- **Real Python.** Your code runs in the browser through [Pyodide](https://pyodide.org/). There is no server.
- **A tutor that reads your code.** It names the mix-up and gives you a hint first. The answer comes only when you ask for it. It is a set of rules, not an AI service.
- **Many kinds of exercise.** Predict the output, put lines in order, fix a bug, trace a loop, write your own program.
- **Works offline.** Once you have opened a lesson, the app and Python work without a connection.
- **Spoken lessons, if you want them.** Text is always there too.
- **Backups.** Settings has Export JSON and Import, so you can move to another computer.

## Privacy

- Your name, progress and code stay in your browser. The site has no accounts, no tracking and no server that receives them.
- The exported file is plain text and holds all of that, so keep it like any private document.
- The optional natural voice downloads about 90 MB from Hugging Face the first time you use it. Speech is then made on your device.
- In Microsoft Edge you can switch on online voices. They are off by default, because Microsoft then receives the words being read.
- Reset in Settings starts you over, but keeps one backup in the browser. To remove everything, clear this site's data in the browser.

More detail is in the [security notes](docs/SECURITY.md).

## Run it on your computer

You need [Node.js](https://nodejs.org/) 22.12 or newer.

```bash
npm ci
npm start
```

Then open http://127.0.0.1:4173. Use that exact address every time: the browser keeps your progress
separately for each address, and `localhost` counts as a different one.

On Windows you can double-click `start-pypath.cmd`. The [install notes](docs/INSTALL.md) cover the finished
build, hosting and common problems.

## Build it for a website

| Where | Command | Folder to publish |
| --- | --- | --- |
| The root of a site (Netlify, Vercel) | `npm run build` | `dist/` |
| GitHub Pages, in the folder `/pypath-demo/` | `npm run build:pages` | `dist-pages/` |

For GitHub Pages always use `npm run build:pages`. The other build opens as a blank page there.
For a folder with another name, set it yourself: `VITE_BASE=/my-folder/ npm run build:pages`.

## Check your changes

```bash
npm run lint
npm run typecheck
npm test                  # unit tests
npm run check:content     # runs every lesson program in the same Python that learners get
npm run build
npm run check:size        # keeps the pages small
npx playwright install chromium   # once
npm run e2e               # browser tests: all 30 days, offline, accessibility, small screens
```

GitHub runs the same checks on every push and pull request.

## Where things are

| Path | What it holds |
| --- | --- |
| `src/content/` | The 30 days, the practice drills and the list of common mix-ups |
| `src/pages/`, `src/components/` | The screens: lesson player, exercises, settings |
| `src/runner/` | Runs the learner's Python in a web worker |
| `src/tutor/`, `src/instructor/` | Feedback on answers, and the guided tour |
| `src/learner/`, `src/store/` | Progress, saved in the browser |
| `src/voice/` | Spoken lessons |
| `src/offline/` | The offline copy (service worker) |
| `scripts/` | Build, content check and size check |
| `e2e/` | Browser tests |
| `docs/` | Install, security and voice notes, plus [old reports](docs/reports/README.md) |

Built with React 18, TypeScript, Vite 6, Tailwind 3, CodeMirror 6 and Pyodide 0.27.7.

## Licence

The code is [MIT](LICENSE). The lessons are [CC BY-SA 4.0](CONTENT-LICENSE.md).
