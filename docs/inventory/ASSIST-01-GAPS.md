# Assist inventory — gaps vs README, docs, and src

Complement to the PyPath-01 `FEATURE-MATRIX.md` (parallel inventory). This file does not replace that matrix and does not remove or add product scope. It records mismatches a README + `docs/personas.md` + `docs/integration.md` pass can miss, because several of them live in renewals, the security pass, or in code that those three docs never name.

Status words:

- **doc-ahead** — a current doc promises behavior the running app does not do.
- **doc-behind** — source already has the behavior; an older doc still says it is missing.
- **dead-wire** — a type, constant, or field exists and is tested or persisted, but no screen reads it.

Nothing in this list is a license to delete the feature. Dead wires stay until a later change either connects them or records an explicit product decision.

## Extra gaps

| ID | Status | Claim | What the code does | Where |
| --- | --- | --- | --- | --- |
| G-01 | doc-ahead | Projects intro: “Four weekly builds plus the capstone.” | `kind: "project"` is only days 6, 13, and 20. Week 4 is capstone days 27–29 plus checkpoint day 30. The page lists all of those, so the sentence both over-counts weekly projects and under-describes the list. | `src/pages/Projects.tsx`, `src/content/day-index.ts` |
| G-02 | doc-ahead | Roadmap prose says “Locked only means we haven't taught it yet.” | Future days are labeled “Upcoming”. Every card, including future days, still renders an Open link. Capstone days get no kind badge; only Checkpoint and Project do. | `src/pages/Roadmap.tsx` |
| G-03 | doc-ahead | Onboarding and Progress say daily minutes can be changed in Settings. Onboarding also says “you can change that later.” | Settings edits theme, type size, motion, contrast, screen-reader hints, interests, Calm/Push, reminder hour, export, import, and reset. It has no daily-minutes control. `profile.dailyMinutes` is written once at onboarding. | `src/pages/Onboarding.tsx`, `src/pages/Progress.tsx`, `src/pages/Settings.tsx` |
| G-04 | doc-ahead | `docs/integration.md`: “Timeout: 5s lessons, 10s projects.” | `PROJECT_TIMEOUT_MS` (10_000) is exported and never imported. Lesson and practice runs pass `DEFAULT_TIMEOUT_MS` (5_000), including project days. | `src/runner/constants.ts`, `src/components/ExerciseHost.tsx`, `docs/integration.md` |
| G-05 | dead-wire | Pace helpers decide when “Just show me” appears and how far a hint jumps. | `showJustShowMe` and `nextHintLevel` are unit-tested and unused by the lesson. The hint control does not consult them. | `src/learner/pace.ts`, `src/pages/Lesson.tsx` |
| G-06 | dead-wire | Streak math can report a best run. | The shell shows `currentRun` and level. `bestRun` is only called from its unit test. | `src/learner/habit.ts`, `src/components/Layout.tsx` |
| G-07 | doc-ahead | Integration: refresh restores “the exact step, editor text, and tutor panel.” | Persisted: lesson step, warmup index (`answers.warmupIndex`), and `lesson.drafts` (editor text for that exercise). Not restored: tutor bubbles (`messages` resets to `[]` and never reads `tutorLog`), Try challenge index, or hint level (both React state). `tutorLog` only stores `role: "tutor"`. | `docs/integration.md`, `src/pages/Lesson.tsx` |
| G-08 | dead-wire | Learner model has top-level `editorDrafts` and `projectFiles`. | Those two maps are initialized and survive import. The editor writes `current.lesson.drafts` instead. No page reads `projectFiles`. | `src/interfaces/learner.ts`, `src/learner/model.ts`, `src/pages/Lesson.tsx` |
| G-09 | dead-wire | Content tests may set `expectedReturn`, `hide`, and `label`. Runner options include `trace`. | No day authors `expectedReturn`. `RunOptions.tests` drops `expectedReturn`, `hide`, and `label` before the worker. The worker grades stdout only. `options.trace` is never read. | `src/content/schema.ts`, `src/interfaces/runner.ts`, `src/runner/pyodide.worker.ts` |
| G-10 | doc-ahead | Settings: “Matching examples move ahead when a lesson has them.” | `orderByInterest` runs on Level Up only. `pickContext` has no callers. Core learn / see / try order ignores interests. | `src/pages/Settings.tsx`, `src/pages/Lesson.tsx`, `src/lib/interests.ts` |
| G-11 | dead-wire | Learner history includes warmup, predict, run, hint, transfer, explain-back, review, and stuck-nudge. | Emitted types are `onboarded`, `submit`, `day-complete`, and `checkpoint`. Explain-back on recap pushes a local tutor question and does not append history. | `src/interfaces/learner.ts`, `src/pages/Lesson.tsx`, `src/learner/model.ts`, `src/learner/checkpoint.ts` |
| G-12 | dead-wire | Lesson progress tracks `minutesSpent` and `warmupDone`. | Both are set when a lesson row is created (`0` and `false`) and never updated. | `src/pages/Lesson.tsx`, `src/interfaces/learner.ts` |
| G-13 | doc-ahead | Integration: quota errors “surface a kind dialog and offer export.” | A failed save sets `quotaError`, and Settings renders that string as a red paragraph. Export is a separate button lower on the page, not part of that message. | `docs/integration.md`, `src/store/app-store.ts`, `src/pages/Settings.tsx` |
| G-14 | dead-wire | Practice “Weak spots only” looks like it uses open misconception ids and a drill-id escape. | The first filter builds that set, then a second filter replaces the list. The second filter keeps a drill only when `conceptIds` hits a due concept id or a misconception id stored on that concept. Due rows print raw `conceptId`; Today uses `conceptLabel`. | `src/pages/Practice.tsx`, `src/pages/Today.tsx` |
| G-15 | doc-behind | Renewal 4 and Renewal 7 still list “Day 14 add `isTransfer`” and “missing D14 transfer” as open. | Day 14 `makeItYours` sets `isTransfer: true` (`d14-make`). | `docs/renewals/renewal-4.md`, `docs/renewals/renewal-7.md`, `src/content/days/day-14.ts` |
| G-16 | doc-behind | Renewal 5 and Renewal 7: “D21 starter ~41 lines” vs a ~30-line brief. | The debug starter is titled “Debug: ~30 lines, three bugs” and the starter body is the short load / count / report script (about 30 lines), not a 41-line starter. | `docs/renewals/renewal-5.md`, `docs/renewals/renewal-7.md`, `src/content/days/day-21.ts` |
| G-17 | doc-behind | Renewal 2 and Renewal 7 still list inline `input()` and day code-splitting as next work. | `ExerciseHost` feeds queued input and the SAB path; `e2e/input-widget.spec.ts` covers the widget. `loadDay` uses `import.meta.glob("./days/day-*.ts")`, so day bodies are separate chunks. The old “~900 kB” measurement is not re-taken here. | `docs/renewals/renewal-2.md`, `docs/renewals/renewal-7.md`, `src/content/pack.ts`, `src/components/ExerciseHost.tsx` |
| G-18 | doc-behind | Renewal 7: reference `conceptId` aliases still drift. | `CONCEPT_ID_ALIASES` maps the drifted cheat-sheet ids, and `schema.test.ts` requires every reference id to resolve to a taught concept. | `docs/renewals/renewal-7.md`, `src/content/concept-aliases.ts`, `src/content/schema.test.ts` |
| G-19 | doc-behind | Renewal 7 QA follow-up: “320px Maya; fuller checkpoint personas.” | `e2e/maya-320.spec.ts`, `e2e/personas-checkpoints.spec.ts`, and `e2e/personas-dev-checkpoints.spec.ts` exist, with write-ups under `docs/qa/`. | `docs/renewals/renewal-7.md`, `e2e/`, `docs/qa/` |
| G-20 | doc-ahead | Security pass S-09: add a one-line privacy note in Settings or the README. | Settings says progress “stays on this device” in a few places and “never phones home” under reminders. Neither Settings nor the README states that the export contains the name, goal, interests, drafts, and tutor log in the clear. | `docs/reports/SECURITY-PASS-2026-09-24.md`, `README.md`, `src/pages/Settings.tsx` |
| G-21 | doc-behind | Renewal 1: pin Pyodide 0.28.x, or latest 0.27 if 0.28 surprises. | Runtime is pinned to `0.27.7` on the jsDelivr path the CSP allows. README and `FALLBACK_COPY` both say a ~20 MB first load. | `docs/renewals/renewal-1.md`, `src/runner/constants.ts`, `README.md` |
| G-22 | doc-ahead | README test section is the only in-repo check recipe. | There is no `.github/workflows` pipeline. `npm test`, `npm run lint`, and `npx playwright test` are local scripts only. | `README.md`, `package.json` |
| G-23 | dead-wire | `scripts/fix_prompts.py`, `scripts/_scan_warm.py`, and `scripts/_code_ex.py` sit beside the app. | They are not npm scripts and not mentioned in the README. Treat them as authoring leftovers, not learner features. | `scripts/`, `package.json`, `README.md` |

## Checks that already match

These README and integration sentences match the source. They are listed so a later edit does not “fix” them by deleting the feature.

| Claim | Evidence |
| --- | --- |
| Local-first, no account, API key, or backend | No learner network client. Pyodide is the only runtime fetch, and CSP limits it to `https://cdn.jsdelivr.net/pyodide/`. |
| Progress in IndexedDB `pypath` with `localStorage` key `pypath.learner.v1` | `src/learner/store.ts` |
| Canonical origin `http://127.0.0.1:4173` | `package.json` `start` / `dev` / `preview`, `start-pypath.cmd`, README |
| Settings → Export JSON, then import | `src/pages/Settings.tsx` |
| If Python cannot start, prediction, Parsons, traces, and explanations still work; code is saved | `FALLBACK_COPY` in `src/runner/fallback.ts` matches that README sentence |
| Four interfaces only | `docs/integration.md` and `src/interfaces/` |
| Checkpoints on days 7, 14, 21, and 30 | `src/content/day-index.ts` |
| Security headers stay in sync across Vite, `public/_headers`, Netlify, and Vercel | `src/security-headers.test.ts` |

## Cross-check passes

Each pass re-read the claim against the file named in the table. No product file was edited.

1. **README + `docs/integration.md` + `docs/personas.md`.** Personas do not contradict the routes. README fallback copy matches `FALLBACK_COPY`. Integration over-claims timeout, quota UI, and refresh restore (G-04, G-07, G-13).
2. **`docs/renewals/` + `docs/reports/SECURITY-PASS-2026-09-24.md` + `docs/integration-log.md`.** Renewals 4–7 still describe Day 14 transfer, the long Day 21 starter, inline input, day splitting, reference aliases, and 320px personas as open. Source has moved (G-15–G-19). The security-pass privacy sentence is still open (G-20). The integration log is a history of those renewals, not a second behavior spec.
3. **`src/` routes, lesson shell, runner, learner model, and `day-index.ts`.** Confirmed the dead wires (G-05–G-12, G-14, G-23) by searching for callers. Confirmed project/capstone/checkpoint ids (G-01, G-02). No feature was removed.
