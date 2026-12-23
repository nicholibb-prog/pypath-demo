# BATTERY-STATIC

Static study QA for PyPath. No product code was changed. No server was started. Bind stays `127.0.0.1:4173` (`package.json` `start` / `dev` / `preview`, `vite.config.ts` `server` and `preview`). A repo-wide search found no `0.0.0.0` host.

| Field | Value |
| --- | --- |
| Repo | nicholibb-prog/pypath |
| Tip SHA | `053c7513bc13adc552c7371fd28cd8811a42644b` |
| Tip subject | `feat: mark earlier days complete and continue from a later day (#26)` |
| Date (UTC) | 2026-10-05 |
| Node | v22.14.0 |
| npm | 10.9.7 |
| Install | `npm ci` (exit 0) before the battery. `node_modules` was absent at the start. |

## Command battery

Each command was a separate process, five times, in this order: all `npm test` runs, then all `npm run lint` runs, then all `npm run build` runs. Exit codes are the process status of that invocation.

| Run | `npm test` | `npm run lint` | `npm run build` |
| --- | ---: | ---: | ---: |
| 1 | 0 | 0 | 0 |
| 2 | 0 | 0 | 0 |
| 3 | 0 | 0 | 0 |
| 4 | 0 | 0 | 0 |
| 5 | 0 | 0 | 0 |

`npm test` (`vitest run`) printed the same totals every time: **61 files, 330 tests, passed**. Durations were about 12.0–12.2s.

`npm run lint` (`eslint .`) exited 0 every time with the same warning (0 errors, 1 warning):

```
src/pages/Onboarding.tsx
  13:14  warning  react-refresh/only-export-components
```

`PROBES` is exported from the same file as `OnboardingPage`.

`npm run build` (`node scripts/parallel-build.mjs`) exited 0 every time. Vite reported a successful production build (about 2.1–2.9s of bundle time after `tsc -b`).

Playwright was not part of this battery.

## Marker grep

Patterns: `TODO`, `FIXME`, `HACK`, `@ts-ignore`, `it.skip`, `test.skip`, `describe.skip`.

Searched the tree with `node_modules`, `dist`, and `package-lock.json` excluded.

**No matches.** There is no file:line to list.

## Claimed features with no test pointer

A test pointer is a test or spec path, or a named suite (`e2e`, stress, journey, unit test, schema test, Playwright, Vitest). In `ACCEPTANCE.md`, `same` and a named journey step count as pointers to `e2e/acceptance-journey.spec.ts`, which the preamble and the Day 1 “Today” row name. The exercise-kind table’s column is “Where the journey proves it”, so those rows are pointers even when the file name sits in the preamble.

Rows below are claims whose Tests or Evidence cell does not point at a test. “Suite now” is a spot check of the tree at this SHA. Several matrix cells say `None` or `—` while a test file already exists. That is inventory drift, recorded under P2-1, and those rows are still listed because the document itself has no pointer.

### ACCEPTANCE.md

| Line | Check | Evidence cell | Suite now |
| --- | --- | --- | --- |
| 19 | No account, API key, or backend | `docs/integration.md`, `src/tutor/rule-tutor.ts` | `src/tutor/rule-tutor.test.ts` exists and is not cited |
| 25 | Canonical origin `127.0.0.1:4173` | `README.md`, `package.json` | `src/lib/origin.test.ts`, `src/launch-contract.test.ts` exist and are not cited |

Every other acceptance row names a spec, says `same`, or names a journey step.

### FEATURE-MATRIX.md

Section 2 (routes) has no Tests column. Route presence is locked later by `src/inventory/feature-presence.test.ts` (“keeps the learner routes”), which the matrix inventory does not list.

| ID | Line | Tests cell | Suite now |
| --- | ---: | --- | --- |
| SH-02 | 24 | None for markup | No test asserts `<title>PyPath</title>`, the favicon, or `theme-color` |
| SH-04 | 26 | None | `src/acceptance/feature-preservation.test.ts` asserts “Restoring your studio…” |
| SH-05 | 27 | None | `src/components/ErrorBoundary.test.tsx` |
| ON-04 | 57 | Import schema accepts a number | Number is accepted on import. No test covers a Settings control for daily minutes, because that control is absent (P2-2) |
| ON-10 | 63 | Copy not snapshotted | No snapshot of the week-path copy |
| LS-11 | 90 | No e2e of the celebration screen | `src/components/Habit.test.tsx` covers the celebration card. No browser spec is cited |
| LS-14 | 94 | None | `src/components/ExerciseHost.test.tsx` “asks the tutor once after a long failed attempt” |
| TU-02 | 122 | — | Message kinds are a type. No test enumerates nudge, clue, partial, explain, praise, question, stuck, status |
| PR-04 | 134 | — | Matrix says Practice prints raw concept ids. `src/pages/Practice.tsx` now uses `conceptLabel`. No test is cited for that list |
| RM-02 | 158 | — | No test of the Open link on an upcoming day, or of the “Locked” sentence (P2-3) |
| PG-01 | 164 | None dedicated | No test of the Progress daily-target line |
| PG-03 | 166 | — | No test of the skills map |
| PG-04 | 167 | — | No test of sticky ideas |
| PG-06 | 169 | — | No test of wins or quiet milestones |
| HB-04 | 203 | No unit test for `xpFor` / `totalXp` | `src/learner/habit-xp.test.ts` |
| ST-06 | 190 | — | No test presses Ctrl/Cmd+Enter or Escape in the editor |
| ST-11 | 195 | None for the quota path | `src/store/app-store.test.ts` covers the `quotaError` string. No test renders the Settings paragraph |
| PE-02 | 216 | — | `src/learner/store.test.ts` covers the IndexedDB and localStorage copies |
| PE-03 | 217 | — | Same store tests cover mirror writes and the both-stores-fail quota path |
| PE-04 | 218 | None | `e2e/persistence-trust.spec.ts` mentions `pagehide` in a comment. No unit test asserts the flush |
| PE-05 | 219 | None | `src/learner/model.test.ts` `capHistory` |
| PE-09 | 223 | — | No test asserts which history event types are never emitted |
| RU-02 | 230 | — | No test lists runner status or isolation modes |
| RU-04 | 232 | None | `src/inventory/feature-presence.test.ts` locks `PROJECT_TIMEOUT_MS` at 10000. Nothing asserts that a project run uses 5s |
| RU-06 | 234 | None | `src/runner/fallback.test.ts` and the Pyodide-down case in `e2e/acceptance-journey.spec.ts` |
| RU-07 | 235 | None | `src/runner/harness.test.ts` expects text ending in `output truncated` |
| SC-03 | 254 | — | Script names are in `package.json`. No test file is cited |
| SC-04 | 255 | None | `src/launch-contract.test.ts` reads `start-pypath.cmd` |
| SC-05 | 256 | None | `scripts/fix_prompts.py`, `scripts/_scan_warm.py`, and `scripts/_code_ex.py` still have no tests. They are offline scanners |
| SC-06 | 257 | — | `src/lib/origin.test.ts` |
| DP-05 | 290 | — | No test reads `.gitignore` |

`DP-04` (line 289) cites `npm run lint`. That command does not check the same row’s claim that `.github/` has no workflows. `.github/workflows/ci.yml` is present (P2-1).

## Issues

No P0 or P1. The five-by-three battery was green, the canonical host is `127.0.0.1`, and nothing in this pass showed a broken learner path that should be patched. Product code was left as it is.

### P2-1 — Feature inventory describes an older tree

**Repro.** Open `FEATURE-MATRIX.md` section 22 and row DP-04, then list `src/**/*.test.ts(x)` and `.github/workflows/`.

**Expected.** The Tests column and the unit-file inventory match the suite that `npm test` runs, and DP-04 matches the workflow directory.

**Actual.** Section 22 lists 21 unit files and says there is no `.github/` workflow. This battery ran 61 files and 330 tests. `src/components/ErrorBoundary.test.tsx`, `src/runner/fallback.test.ts`, `src/learner/store.test.ts`, `src/learner/model.test.ts` (`todayDayId`, `capHistory`), `src/learner/habit-xp.test.ts`, and `src/tutor/rule-tutor.test.ts` exist. `.github/workflows/ci.yml` runs lint, test, build, and Playwright. Rows marked `None` or `—` in the table above include several of those files. `SC-02` still describes `npm run build` as `tsc -b && vite build`; `package.json` runs `node scripts/parallel-build.mjs`.

### P2-2 — Progress says daily minutes can be changed in Settings

**Repro.** Read `src/pages/Progress.tsx` (the Daily target card) and search `src/pages/Settings.tsx` for `dailyMinutes`.

**Expected.** Either Settings can change the 30 / 45 / 60 minute target, or Progress does not tell the learner to adjust it there.

**Actual.** Progress renders `{pace} min` and the line “adjust anytime in Settings” (`src/pages/Progress.tsx` around the daily-target card). Settings has theme, type size, contrast, interests, pace, reminder, export, import, and reset. It has no daily-minutes control. Onboarding still writes `dailyMinutes`. This matches matrix ON-04 / PG-01 and is still true in the source.

### P2-3 — Roadmap copy says Locked; the card says Upcoming

**Repro.** Read `src/pages/Roadmap.tsx` intro paragraph and the status line inside each day card.

**Expected.** The intro word for a day that is not current and not complete matches the status the card prints, and a reader can tell whether Open is blocked.

**Actual.** The intro says “Locked only means we haven't taught it yet”. The card computes `locked` as `dayId > unlockedThrough` and then prints “Upcoming”. The Open link is rendered for every day, including upcoming ones (`to={/learn/${d.id}}`). Matrix RM-02 still describes this, and it still has no test pointer.

### P2-4 — Tutor-restore docs, the lesson, and the journey spec disagree

**Repro.** Compare these three spots at this SHA:

- `ACCEPTANCE.md` “Documented, still open” item 1, and `FEATURE-MATRIX.md` LS-15
- `src/pages/Lesson.tsx` effect that maps `slot.tutorLog` into `messages`, and the status line that prints `messages[messages.length - 1].text`
- `e2e/acceptance-journey.spec.ts` around the Pyodide-down reload, which expects `Saved tutor line that refresh should show` to have count 0 and comments that the panel does not replay the log

**Expected.** One story: either refresh shows the saved tutor line, and the journey spec expects that text, or the line stays hidden, and the lesson does not copy `tutorLog` into the visible banner.

**Actual.** Acceptance and LS-15 say the panel never reads `tutorLog`. The lesson copies the log into React state and will print the latest line above the lesson. The journey spec still asserts that the seeded sentence is absent. `docs/qa/feature-preservation-2026-10-05.md` says the conversation is kept and the sheet stays closed (`setTutorOpen(false)`). This battery did not run Playwright, so the runtime result of that assertion is not recorded here. `minutesSpent` and `warmupDone` are still only initialized (`src/learner/path.ts` `freshLesson`); no lesson code assigns them.

### P3-1 — Lint warning on every green lint run

**Repro.** `npm run lint`.

**Expected.** A clean report, or the warning treated as a failure if the repo wants a strict gate.

**Actual.** Exit 0, one `react-refresh/only-export-components` warning at `src/pages/Onboarding.tsx:13` (`export const PROBES`). All five lint runs printed it. CI uses `npm run lint` without `--max-warnings 0`, so this does not fail the workflow.

### P3-2 — `npm ci` reports nine advisory findings

**Repro.** `npm audit` after `npm ci` at this lockfile.

**Expected.** No high-severity advisories in the locked tree, or an accepted exception written down.

**Actual.** 4 moderate, 5 high, 0 critical. High findings are `braces` (stack exhaustion on nested patterns) pulled in through `micromatch`, `fast-glob`, `chokidar`, and `tailwindcss`. Moderate findings include `vitest` / `@vitest/mocker` and `react-router` / `react-router-dom`. These are the locked toolchain. This pass did not upgrade them.

### P3-3 — Marker and skip hygiene is already clean

**Repro.** The grep in the marker section.

**Expected.** No leftover `TODO` / `FIXME` / `HACK` / `@ts-ignore` / `*.skip` if the suite is meant to run every case.

**Actual.** Zero matches. Nothing to fix.

## Decision

Report only. No P0 or P1 product fix, and no SaaS work. `BATTERY-STATIC.md` is the only file added for this pass.
