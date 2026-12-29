# PyPath

**A local-first 30-day Python 3 tutor that runs entirely in the browser.** No account, no API key, no
backend. Learner code runs in the browser through Pyodide; progress lives in IndexedDB (localStorage
fallback) on the learner's device only.

## Why

Most learn-to-code apps want an account and a server before you have
written a line. PyPath treats a 30-day plan as a local artifact: open
one URL, keep your streaks, export a JSON backup, move to another
machine when you want.

## Features

- A 30-day plan with personas, so the tutor speaks differently on day 1 and day 20.
- Prediction, Parsons problems, tracing, and explanations that work even when Pyodide cannot load; code-writing is saved until Run works.
- CodeMirror 6 editor with Python mode and a keyboard-first flow.
- Optional voice narration and a guided instructor overlay. Speech is an enhancement on top of text that is always present: narration uses the browser's Web Speech API, with an on-demand Kokoro neural voice as an upgrade.
- Progress export/import as JSON (Settings -> Export JSON).
- Acceptance checklist (`ACCEPTANCE.md`) covering every exercise kind, export/import, and Pyodide-down mode.

## Architecture

| Path | Role |
| --- | --- |
| `src/pages/`, `src/components/` | React UI: lesson player, exercises, settings, accessible dialogs |
| `src/content/` | The 30-day lesson and exercise content |
| `src/runner/` | Pyodide web worker that executes learner Python in the browser |
| `src/learner/`, `src/store/` | Learner model and local progress storage (IndexedDB / localStorage) |
| `src/tutor/`, `src/instructor/` | Tutor feedback and the guided instructor |
| `src/voice/` | Narration: Web Speech backend, Kokoro neural backend, hybrid fallback, captions-only mode |
| `e2e/` | Playwright end-to-end tests |
| `security-headers.ts`, `vercel.json`, `netlify.toml` | Security headers and SPA rewrites for static hosting |

## Stack

React 18, TypeScript 5, Vite 6, Tailwind 3, CodeMirror 6, Pyodide 0.27, React Router 7, zod.
Voice: Web Speech API, Kokoro (`kokoro-js`) and Transformers.js, loaded on demand.
Tests: Vitest + Testing Library, Playwright for e2e, ESLint.

## Quick start

Requires Node 22.12 or newer (Vitest 5 needs it).

```bash
npm ci
npm start          # http://127.0.0.1:4173
```

Use exactly `http://127.0.0.1:4173`. Progress is stored per origin;
`localhost` and other ports are separate empty buckets.

Clean install + production preview:

```bash
npm run clean-install   # npm ci && npm run build && npm run preview
```

The app builds for the root of a site. For the GitHub Pages demo, which lives in a folder,
set the folder when building:

```bash
VITE_BASE=/pypath-demo/ npm run build
```

## Test

```bash
npm test            # vitest
npm run lint
npx playwright test
```

## License

MIT. See [`LICENSE`](./LICENSE).
