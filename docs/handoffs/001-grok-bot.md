# Handoff 001 — Grok bot takeover

Date: 2026-09-23
From: Cursor orchestrator (this chat)
To: Grok bot (continue the same product; do not restart it)
Report back to: `docs/handoffs/001-grok-bot-report.md`

You are joining an in-progress local-first Python tutor called **PyPath**. Work in this repo. Do not rebuild the app. Do not claim the product is done. Renewals 3–7 are still open.

## Goal

Keep PyPath running, pick up the ranked gaps below, and if you merge this into a larger Grok-bot project, do it only through the four interfaces in `docs/integration.md`. The learning core must stay offline: no accounts, no API keys, no network calls from the tutor loop.

## How to run

Workspace: `C:\Users\<user>\OneDrive\Desktop\Major Projects\Python sensei`

```text
npm start
```

That is `vite --host 127.0.0.1 --port 4173 --strictPort`.

Canonical URL: **http://127.0.0.1:4173**

Use `127.0.0.1`, not `localhost`. On Windows, `localhost` can bind `::1` while the browser hits `127.0.0.1`, which splits IndexedDB and looks like lost progress. `ERR_CONNECTION_REFUSED` means nothing is listening — start the server, then reload.

Double-click `start-pypath.cmd` if npm is not on the shell PATH. Node v24.19.0 and npm 11.17.0 are installed. Python 3.12.10 is installed but the in-browser runner is Pyodide, not the system Python.

Checks:

```text
npm test
npx tsc -b
npm run lint
npm run build
```

Last green suite was Renewal 2 (`npm test` 11, `tsc -b`, eslint, `vite build`). Those were not re-run after the 2026-09-23 Submit fixes. Run them before you call a change done.

## What this product is

React 18 + TypeScript strict + Vite 6 + Tailwind 3. CodeMirror 6 editor. Zod content schema. Pyodide 0.27.7 in a module Web Worker. Learner state in IndexedDB database `pypath`, with `localStorage` key `pypath.learner.v1`.

Sensei loop on every day: warmup → learn → see (predict before run) → try → make → recap. 30 days of content are already in `src/content/days/day-01.ts` … `day-30.ts`.

Git: **no commits yet** on `master`. The PyPath tree is untracked. Do not commit unless the user asks. Do not push. Ignore `.cursor/`.

## Four interfaces (the merge contract)

Read `docs/integration.md` before wiring this into another app. Only these:

| Interface | Default | File |
|---|---|---|
| `loadContent(): ContentPack` | TS modules, Zod-validated | `src/content/pack.ts`, `src/content/schema.ts` |
| `LearnerModelStore` | IndexedDB + localStorage | `src/learner/store.ts` |
| `RunnerAdapter` | Pyodide worker | `src/runner/pyodide-adapter.ts` |
| `TutorProvider` | Rule tutor + detectors | `src/tutor/rule-tutor.ts` |

A future agent tutor must implement `TutorProvider`. The UI must not branch on which provider is installed.

## What just shipped (do not revert)

Browser-verified on 2026-09-23 at `http://127.0.0.1:4173`. Day 1 was clicked through: warmup Submit → Learn → See → Try (including a real Pyodide run) → Make it yours → Recap → Mark day complete. Then Roadmap, Practice, Projects → `/learn/6`, Progress, Reference → `/learn/1`, Settings, Today.

1. **Submit feedback is on the exercise, not only in the tutor sidebar.** `src/components/ExerciseHost.tsx` shows `Correct.` / `Not yet.` Empty multiple-choice or explain answers say to pick or write something first. A passing answer calls `onContinue` and advances warmup, try, make, or the practice drill.
2. **`print()` newlines are preserved.** `src/runner/pyodide.worker.ts` captures stdout/stderr with `write(buf)`, not Pyodide’s `batched` callback. `batched` was stripping newlines, so `Hello, PyPath\nReady\n` arrived as `Hello, PyPathReady` and every coding test failed. Do not switch back to `batched`.
3. **Parsons puzzles can drop distractors.** Each line has Leave out / Put back. Grading still compares the remaining order to `parsons.solution`.
4. **Reviewing an old day no longer rewinds “today”.** `LessonPage` no longer writes `current.dayId` when it opens a lesson. `todayDayId()` in `src/learner/model.ts` is `max(current.dayId, highest day-complete + 1)`. Today, Roadmap, and Progress use that. Mark day complete still appends `{ type: "day-complete", dayId }`.

## Verified paths

| Action | Lands on |
|---|---|
| Continue from Today | `/learn/:dayId` |
| Mark day complete → Next day | next `/learn/N` |
| Roadmap Open | that day’s lesson |
| Projects “Open project” | `/learn/6` (and the other project days) |
| Reference “Taught on day N” | `/learn/N` |
| Practice Submit (correct) | next drill, button label becomes “Next drill” |
| Nav | `/today` `/roadmap` `/practice` `/projects` `/progress` `/reference` `/settings` |

## Still open (ranked)

Do these in order. Do not start a new stack.

1. **Checkpoint results.** Days 7, 14, 21, and 30 are lessons. They do not yet write a `CheckpointResult` (Learning / Practicing / Solid plus a review plan) into `model.checkpoints`.
2. **Playwright.** `e2e/smoke.spec.ts` exists. Browsers were not installed here. Install Chromium and run the smoke test, then record simulated Maya and Dev passes. See `docs/personas.md`.
3. **Renewal 3.** Pedagogy scores for Week 1. Template is `docs/renewals/renewal-2.md`. Then R4–R7. The definition of done is Renewal 7, not “the app opens.”
4. **Inline `input()` widget.** Queued-inputs textarea works. `provideInput` exists for the SharedArrayBuffer path. There is no polished inline prompt in the output panel.
5. **Code-split the day pack.** Production main chunk was about 900 kB.
6. **Day 21 debug starter** is a bit long versus the 30-line brief.
7. **Reference `conceptId`s** are sometimes aliases, not the same ids as the day files.

## Constraints

- Python 3 only. 30–60 minutes a day. Local-first. No backend.
- Honest runner fallback: if Pyodide cannot start, say so. Quizzes, Parsons, and traces must still work.
- No placeholders, no “coming soon” days.
- COOP/COEP credentialless headers stay in `vite.config.ts` so SharedArrayBuffer can exist. Cancel must keep both paths: interrupt buffer when isolated, terminate-and-respawn when not.
- File ownership is in `docs/handoffs/000-roster-and-ownership.md`. If you are the only agent, you may edit any of it. If another agent is writing days, do not write the same file at the same time.
- After UI changes, click the flow in the browser at `http://127.0.0.1:4173`. A screenshot of one screen is not enough.

## Files touched on 2026-09-23

- `src/components/ExerciseHost.tsx`
- `src/pages/Lesson.tsx`
- `src/pages/Practice.tsx`
- `src/pages/Today.tsx`
- `src/pages/Roadmap.tsx`
- `src/pages/Progress.tsx`
- `src/runner/pyodide.worker.ts`
- `src/learner/model.ts` (`todayDayId`)

## Acceptance for your first slice

- `npm test`, `tsc -b`, and `npm run lint` pass.
- A wrong Submit shows “Not yet.” on the exercise. A right coding Submit shows “Tests passed.” and the expected stdout includes newlines.
- Completing Day 1 still leaves Today on the next unfinished day after a refresh.
- You write what you verified, and what you could not verify, in `docs/handoffs/001-grok-bot-report.md`.

