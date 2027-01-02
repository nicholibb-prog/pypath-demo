# PyPath feature matrix

Inventory of user-visible and system features that exist in this tree. Source of truth is the code under `src/`, `e2e/`, `scripts/`, `docs/`, and the deploy/start files at the repo root. This document does not add product scope.

Checked against `README.md`, `docs/personas.md`, and `docs/integration.md` (see the alignment section). Quality gaps are labeled **Gap**. They are mismatches or missing tests, not proposed features.

## How to read a row

| Column | Meaning |
| --- | --- |
| ID | Stable id for this inventory |
| Exists | What the running app or toolchain actually does |
| Where | Primary files |
| Tests | Unit (`npm test` / Vitest) and browser (`npx playwright test`) coverage that touches it |
| Gap | Missing test, dead wiring, or a doc sentence that does not match the code |

---

## 1. Product shell

| ID | Exists | Where | Tests | Gap |
| --- | --- | --- | --- | --- |
| SH-01 | Local-first 30-day Python 3 tutor. No account, API key, backend, or `VITE_*` env. | `README.md`, `index.html`, `docs/integration.md` | CSP e2e assumes a static preview | — |
| SH-02 | SPA title “PyPath”, description, SVG favicon, theme-color `#11182c`, viewport-fit cover. | `index.html`, `public/favicon.svg` | None for markup | No test asserts `<title>` or favicon |
| SH-03 | React 18 + React Router 6, lazy route chunks, `StrictMode`, `BrowserRouter`. | `src/main.tsx`, `src/App.tsx` | Smoke e2e loads `/` | No unit test of the route table |
| SH-04 | Before IndexedDB hydrate: “Restoring your studio…”. Lazy route: “Loading…”. Unknown day: “That day is not in this pack.” | `src/App.tsx`, `src/pages/Lesson.tsx` | None | — |
| SH-05 | Error boundary: “Something broke on this screen”, says progress is saved, shows `error.message`, Reload. | `src/components/ErrorBoundary.tsx` | None | No test throws into the boundary |
| SH-06 | Catch-all `*` redirects to `/`. `/` goes to `/today` after onboarding, otherwise `/onboarding`. Layout also sends incomplete onboarding to `/onboarding`. | `src/App.tsx`, `src/components/Layout.tsx` | Smoke + stress e2e | — |
| SH-07 | Skip link “Skip to content” → `#main`. Desktop sidebar (md+) and a horizontally scrollable bottom nav on small screens. Nav: Today, Roadmap, Practice, Projects, Progress, Reference, Settings. | `src/components/Layout.tsx` | `e2e/maya-320.spec.ts`, `e2e/learner-stress.spec.ts` (320px) | Stress notes Settings starts off-screen in the mobile nav (overflow), which is current behavior |
| SH-08 | Sidebar footer: flame if today is on the practice calendar, “N in a row · Lv L”. | `src/components/Layout.tsx`, `src/learner/habit.ts` | Habit math unit-tested; chrome is not | — |
| SH-09 | Screen-reader hint banner when that pref is on. | `src/components/Layout.tsx` | Stress e2e toggles comfort prefs | — |
| SH-10 | Build splits `codemirror`, `react-vendor`, `zod`, `misconceptions`, and `drills` chunks. Each day file is its own dynamic import. | `vite.config.ts`, `src/content/pack.ts` | Schema test loads all 30 days | No bundle-size assertion |

## 2. Routes

| Path | Page | What the learner sees |
| --- | --- | --- |
| `/onboarding` | `OnboardingPage` | Outside the app chrome |
| `/` | redirect | `/today` or `/onboarding` |
| `/today` | `TodayPage` | Mission, habit, review, Practice Lab link |
| `/learn/:dayId` | `LessonPage` | One day, steps, exercises, tutor |
| `/roadmap` | `RoadmapPage` | Weeks 1–4, every day has Open |
| `/practice` | `PracticePage` | Practice lab drills |
| `/projects` | `ProjectsPage` | Project, capstone, and Day 30 cards |
| `/progress` | `ProgressPage` | Checkpoints, skills, calendar, wins |
| `/reference` | `ReferencePage` | Searchable concept cards |
| `/settings` | `SettingsPage` | Theme, comfort, data, reminder |
| `*` | redirect | `/` |

## 3. Onboarding

| ID | Exists | Where | Tests | Gap |
| --- | --- | --- | --- | --- |
| ON-01 | Five steps: About you, three placement probes, Your path. Progress bar. Back from probes. | `src/pages/Onboarding.tsx` | `e2e/smoke.spec.ts`, `e2e/learner-stress.spec.ts` | No component unit test |
| ON-02 | Name (required, autocomplete nickname), prior (`none` / `seen-code` / `other-language` / `some-python`), goal (default “Write small Python programs from a blank editor.”). | same | Stress: empty name rejected; Back keeps typed text | — |
| ON-03 | Interests (multi): games, music, sports, pets, recipes, budgeting, travel, stories, productivity. | `src/lib/interests.ts` | `src/lib/interests.test.ts` | — |
| ON-04 | Daily minutes: 30, 45, or 60. Stored on the profile. Chosen again under Daily minutes in Settings. Progress reads that number. | `Onboarding.tsx`, `Settings.tsx`, `Progress.tsx` | Settings persistence test | — |
| ON-05 | Comfort (optional): text scale 1 / 1.15 / 1.3, reduce motion, stronger contrast, extra screen-reader hints. | `Onboarding.tsx`, `src/lib/a11y.ts` | `src/lib/a11y.test.ts`; stress e2e | — |
| ON-06 | Learning pace on the last step: Calm (default) or Push. Same pass bars. Calm keeps transfers in Level Up; Push keeps them in core Try. | `Onboarding.tsx`, `src/learner/pace.ts` | `src/learner/pace.test.ts`, `e2e/pace-transfer.spec.ts`, stress e2e | — |
| ON-07 | Three ungraded probes (`print("Hi")`, `n = 2` / `n + n`, `print(2 == 2)`). A choice writes SM-2-style evidence onto `print.basic`, `var.name`, `if.else`, or `assign.eq`. Seed concepts also include `input.str`. | `Onboarding.tsx`, `src/learner/placement.ts` | `src/learner/placement.test.ts`, stress e2e (“2” lands on `assign.eq`) | — |
| ON-08 | Draft autosaves to `localStorage` key `pypath.onboarding.draft.v1` and restores step, answers, and comfort. Cleared on finish and on Reset. | `src/lib/onboarding-draft.ts` | `src/lib/onboarding-draft.test.ts`, stress reload test | — |
| ON-09 | Finish creates learner model version 1, marks onboarding complete, navigates to `/today`. Does not light a streak. | `src/learner/model.ts` | Stress: “finishing onboarding does not light a streak” | `createLearner` / `encouragement` have no direct unit test |
| ON-10 | Path copy: Week 1 talks, Week 2 repeats and collects, Week 3 organizes, Week 4 builds a project. Checkpoints on days 7, 14, 21, 30. Missing a day never resets practiced-day count. | `Onboarding.tsx` | Copy not snapshotted | — |

## 4. Today

| ID | Exists | Where | Tests | Gap |
| --- | --- | --- | --- | --- |
| TD-01 | Current day is `todayDayId`: max of `current.dayId` and one past the highest `day-complete`, clamped 1–30. | `src/learner/model.ts` | Indirect via e2e | **Gap:** no unit test for `todayDayId` |
| TD-02 | Title “Day N of 30”, subtitle, core minutes, optional Level Up minutes, pace label. | `src/pages/Today.tsx` | Stress: “Today names the lesson step and hides raw ids” | — |
| TD-03 | Progress ring `day/30`. Practiced-day count. “Missing a day never takes this number away.” Resume phrase when a lesson step is in progress. Interests sentence. Encouragement card. | `Today.tsx`, `src/lib/labels.ts` | `src/lib/labels.test.ts` | — |
| TD-04 | CTA “Continue where you left off” or “Start today's mission” → `/learn/:id`. Link to roadmap. | `Today.tsx` | Smoke e2e | — |
| TD-05 | Optional 3-minute review: up to 3 due concepts with human labels and open sticky-idea counts, or “Nothing is overdue.” Link “Open Practice Lab”. | `Today.tsx`, `src/learner/scheduler.ts` | Scheduler unit tests; review list not asserted in e2e | — |
| TD-06 | Habit card (see habit section). Runner download message if Python is loading. | `src/components/Habit.tsx` | Habit math unit tests | Card render untested |

## 5. Lesson flow (`/learn/:dayId`)

| ID | Exists | Where | Tests | Gap |
| --- | --- | --- | --- | --- |
| LS-01 | Steps: warmup, learn, see, try, make, recap, done. Learner labels: Review, Learn, See it, Try, Make it yours, Recap. Warmup step is omitted when the warmup list is empty. Step buttons are freely clickable (not locked). | `src/pages/Lesson.tsx`, `src/lib/labels.ts` | Day 1 stress opens authored warmup; step label tests | — |
| LS-02 | Opening a day with no saved lesson creates lesson state: step warmup, empty drafts/answers, tutor log, timestamps. Neighbor days prefetch. | `Lesson.tsx`, `src/content/pack.ts` | Stress: reload resumes the lesson step | Try index and hint level reset on reload (in-memory only) |
| LS-03 | **Warmup.** “Warm-up i/n”. Day 1 (no `day-complete` yet) uses authored warmup (3–4 items). Later days inject up to one due/open-misconception drill at the front, then authored items, cap 4. | `src/learner/warmup-mix.ts` | `src/learner/warmup-mix.test.ts`, `e2e/warmup-mix-cross-day.spec.ts`, stress Day 2 | — |
| LS-04 | **Learn.** Big idea, plain English, analogy, why it matters, worked example with subgoal line ranges and `TraceView` (precomputed frames or a one-frame fallback). Continue to See. | `Lesson.tsx`, `src/components/TraceView.tsx` | Dev Day 14 e2e uses Trace | `TraceView` has no unit test |
| LS-05 | **See it.** “Predict what the example does. Run stays locked until you choose.” Predict exercise uses `requirePredict`. Investigate exercises follow. Continue to Try. | `Lesson.tsx`, `ExerciseHost.tsx` | Stress: wrong predict names newline misconception | — |
| LS-06 | **Try.** “Challenge i of n”. Calm drops `isTransfer` items from core Try; Push keeps authored Try. Next/Make-it-yours stays disabled until that item has a passing submit. Previous is free. | `src/learner/pace.ts`, `Lesson.tsx` | Pace unit tests, `e2e/pace-transfer.spec.ts`, stress | — |
| LS-07 | **Make it yours.** Hosts `makeItYours`, then Recap. The Recap button is not gated on a pass. | `Lesson.tsx` | Day 4 inline `input()` e2e | Gate asymmetry (Try gated, Make button not) is current behavior, untested as a rule |
| LS-08 | **Recap.** Bullet list, explain-back textarea (keyword hits, not a submit), every mastery-check exercise, Level Up `<details>`. | `Lesson.tsx` | Checkpoint e2e covers some mastery items | Explain-back widget is local state only; it does not write an `explain-back` history event |
| LS-09 | Level Up: Push opens it by default (“recommended stretch”); Calm keeps it collapsed (“optional stretch”) and explains when transfers were moved. Interest tags reorder Level Up items. | `pace.ts`, `interests.ts`, `Lesson.tsx` | `levelUpOpenByDefault` unit-tested; interest order unit-tested | No e2e that the `<details>` open state matches pace |
| LS-10 | **Mark day complete** enabled only when every required item has passed: non-transfer Try items plus explain-kind mastery checks (fallback: all core items if that set is empty). Writes `day-complete`, advances `current.dayId` (max 30), runs checkpoint scoring, sets step `done`. | `src/learner/checkpoint.ts` | `src/learner/checkpoint.test.ts`; stress blocks complete with zero passes | — |
| LS-11 | **Done.** Celebration, links to Today and Progress, Next day when day &lt; 30. | `Habit.tsx` `Celebration`, `Lesson.tsx` | No e2e of the celebration screen | — |
| LS-12 | Drafts persist on the lesson as `` `${dayId}:${exerciseId}` ``. Passing submits append history and may append a win when from-scratch. `markPracticed` updates the streak. | `Lesson.tsx`, `model.ts` | `src/learner/habit-mark.test.ts`; stress “Show me does not count as from-scratch” | — |
| LS-15 | `tutorLog` is appended (last 40) and copied back into the tutor panel on refresh, including when the model arrives after the lesson mounts. The phone sheet stays closed. `minutesSpent` and `warmupDone` are still created at `0` / `false` and never updated. | `Lesson.tsx` | `Lesson.rehydrate.test.tsx`; journey expects the saved line | `minutesSpent` / `warmupDone` still unused |
| LS-13 | Tutor column (desktop) and a phone sheet (`role=dialog`, label Tutor). Buttons: I'm stuck, Explain more simply, Show another example, Review yesterday, Explain it back. Log kept to 20 on screen and 40 in the model. Latest message also sits above the lesson. Escape does not close the phone sheet. | `src/components/TutorPanel.tsx`, `Lesson.tsx` | Stress: “tutor buttons answer, and the phone sheet ignores Escape” | `TutorPanel` has no unit test |
| LS-14 | After 4 minutes on an exercise with at least one failed submit, a tutor nudge is pushed about every 30s. | `ExerciseHost.tsx` | None | Timer path untested |

## 6. Exercise kinds

Schema enum in `src/content/schema.ts`. Host: `src/components/ExerciseHost.tsx`. Non-code grading: `src/tutor/grade.ts`. Code grading is Pyodide tests.

| ID | Kind | What the learner does | Grade | Tests | Gap |
| --- | --- | --- | --- | --- | --- |
| EX-01 | `predict` | Code block + radio choices | Correct choice. Detail: “You predicted the actual output.” Wrong choice can carry a misconception id | `grade.test.ts`; Day 1 stress; persona predicts | — |
| EX-02 | `mcq` | Radio choices, no code-run | “That matches the idea.” / “Not that one…” | `grade.test.ts` | No e2e that fails then repairs an MCQ by itself |
| EX-03 | `explain` | Textarea “Explain in your own words” | Keyword rule: at least 2 hits, or all keywords if fewer than 2 | Checkpoint tests include explain ids | Keyword grader unit-tested; lesson explain-back (LS-08) is a separate widget |
| EX-04 | `parsons` | Shuffle blocks, move up/down, Leave out / Put back, indent from data, preview | Order must equal `parsons.solution`. Distractors can attach misconception ids. Copy: “Common-form solution. Nice.” | `grade.test.ts`; content schema requires blocks | No e2e drives the up/down controls |
| EX-05 | `trace` | Code plus one input per final local | Trimmed string match against `trace.finalLocals` | `grade.test.ts`; Dev Day 14 Trace view is the worked-example stepper, not this form | No e2e submits a trace exercise |
| EX-06 | `completion` | CodeMirror editor, no Run/Stop/Reset | Passes if every blank answer string is contained in the draft | Stress: “Show me on a completion fills the line” | — |
| EX-07 | `blank` | Editor + Run / Stop / Reset + Submit. From-scratch flag exists on content. Days ≥ 8 that are `lesson` must include a from-scratch blank in Try or Make | Hidden tests on Submit; exploratory Run has no tests | Persona checkpoint e2e (D7/D21/D30), stress wrong-then-right blank | — |
| EX-08 | `fix-bug` | Same chrome as blank, plus “Planted issue” | Same test runner | Dev Day 7 e2e | — |
| EX-09 | `modify` | Same chrome as blank | Same test runner | Schema requires tests | No e2e named for `modify` |
| EX-10 | Hint ladder | Buttons Hint 0–3 (three rungs shown) and Show me. Calm offers Show me immediately and `nextHintLevel` jumps to a full reveal. Push keeps Show me closed until two hints (`showJustShowMe`), then the reveal counts as help level 3. Auto-opens hint 1 after 2 fails (Calm) or 3 fails (Push) | From-scratch credit only when help level is 0 | `pace.test.ts`, `ExerciseHost.test.tsx` | — |
| EX-11 | Verdict | Pass headline Calm “Nice work.” / Push “Correct.” Fail Calm “Not yet — you're close.” / Push “Not yet.” Plus detail and a nudge. On-page XP chip: +10 (no help), +6 (hints), +3 (Show me). Submit label becomes the continue label after a pass | — | `pace.test.ts` tone; stress pass/fail copy | XP chip not asserted |
| EX-12 | Code editor | CodeMirror 6, Python mode, line numbers, active line, history, Tab indent, One Dark when the theme is dark. Font size from settings (default 14, input range 12–22). Ctrl/Cmd+Enter runs. Escape blurs the editor. | — | No editor unit test | Shortcuts are documented in Settings and implemented; no e2e presses them |
| EX-13 | Run chrome | Run disabled while loading, unavailable, running, or predict-locked. Stop calls `cancel()`. Reset restores `starterCode`. Queued-inputs textarea: one answer per line. | — | `e2e/input-widget.spec.ts`, stress Day 4 and cold Practice Run | — |
| EX-14 | Output | Panel with stdout (capped at 20_000 chars in the worker), stderr via tutor, inline `input()` form. | — | Input e2e | Truncation copy untested |

## 7. Tutor (rule-based)

| ID | Exists | Where | Tests | Gap |
| --- | --- | --- | --- | --- |
| TU-01 | `TutorProvider`: `nextPrompt`, `feedback`, `explain`. Default `RuleTutor`. UI does not branch on provider kind. No network. | `src/tutor/rule-tutor.ts`, `src/interfaces/tutor.ts` | Indirect through e2e tutor buttons | **Gap:** no unit test imports `RuleTutor` |
| TU-02 | Message kinds: nudge, clue, partial, explain, praise, question, stuck, status. | `interfaces/tutor.ts` | — | — |
| TU-03 | Failed attempt: first misconception’s beginner explanation plus the current hint, or “Look at line N”. Praise differs for from-scratch vs matching. | `rule-tutor.ts` | Detectors tested; feedback text not | — |
| TU-04 | Misconception detectors: choice id, traceback substrings, source regexes, unused-result regexes. Catalog has 49 entries (schema requires ≥ 40). | `src/tutor/detectors.ts`, `src/content/misconceptions.ts` | `src/tutor/detectors.test.ts`, schema test | Detector regexes run on the main thread (noted in the security pass) |
| TU-05 | I'm stuck calls `nextPrompt` with `minutesOnStep: 4` and `failedRuns: 3`, which takes the explain path. | `Lesson.tsx` | Stress clicks Explain more simply | Stuck button’s exact copy is not snapshotted |

## 7A. Voice narration and guided instructor

Voice is a presentation layer over content that already exists; it adds no teaching logic of its own and never becomes the only channel. Every spoken string is also rendered as text.

| ID | Exists | Where | Tests | Gap |
| --- | --- | --- | --- | --- |
| VC-01 | `Narrator` abstraction: `speak`/`cancel`/`pause`/`resume`, voice and rate control, event subscription, `dispose`. Two implementations: Web Speech API and a null narrator. | `src/voice/types.ts`, `src/voice/speech-synthesis-narrator.ts`, `src/voice/null-narrator.ts` | `src/voice/speech-synthesis-narrator.test.ts` | — |
| VC-02 | Browser `speechSynthesis` backend. `speak()` never blocks; completion arrives as an event carrying the utterance id, and events for an abandoned utterance are dropped. Cancellation never emits `end`. | `src/voice/speech-synthesis-narrator.ts` | 17 tests incl. stale-end and cancel-not-complete | No test against a real browser engine |
| VC-03 | Capability detection. No speech API ⇒ `status() === "unsupported"`, hook substitutes the null narrator, and the UI states that steps will be text. Never throws. | `src/voice/speech-synthesis-narrator.ts`, `src/voice/useNarrator.ts` | `use-narrator.test.tsx` | — |
| VC-04 | Voice prefs persisted under `pypath.voice.v1` (own `localStorage` key; not part of the learner model, so export/import is unchanged). Corrupt or absent data falls back to defaults; rate clamped 0.5–2.0. | `src/voice/prefs.ts` | 12 tests incl. malformed payloads | — |
| VC-05 | One narrator per page (module singleton, StrictMode-safe). Prefs written only in `setPrefs`, never during render. Narration is off by default, never autoplays, and the tour is captions-only while it is off. | `src/voice/useNarrator.ts`, `src/instructor/useInstructor.ts` | `use-narrator.test.tsx`, `use-instructor.voice.test.ts` | — |
| VC-06 | Settings → Voice: enable toggle, voice picker (non-local voices marked "· online"), rate slider, test-voice button. When speech is unsupported, Settings replaces the controls with an explanation, so the component's own disabled state is unreachable there. | `src/components/NarrationControls.tsx`, `src/pages/Settings.tsx` | `NarrationControls.test.tsx` | — |
| VC-07 | Tutor messages are spoken as they appear, with the message id used to prevent repeats across re-renders. Markdown and code blocks stripped; spoken text capped. | `src/components/TutorPanel.tsx` | `tutor-narration.test.tsx` | **Gap:** no Playwright coverage — speech is unmockable in e2e without stubbing the browser API |
| IN-01 | Step model: id, title, body, narration, optional anchor selector, `skippable`, and three gates (`narration`, `click`, `manual`). | `src/instructor/types.ts` | — | — |
| IN-02 | Sequencer with monotonic sequence ids. A stale narration event cannot advance two steps; `error` unlocks the step and forces captions; a foreign `start` event (preemption by the tutor or test-voice button) unlocks without forcing captions; non-skippable steps refuse `skipStep`; `back()` re-narrates. | `src/instructor/sequencer.ts` | `sequencer.test.ts`, `sequencer.preemption.test.ts`, 29 tests | — |
| IN-03 | Seven-step tour covering the 30-day path, Today, the tutor panel, voice narration, and how hints behave. Anchors on `data-tour` attributes and filtered per route. | `src/instructor/tour.ts` | `tour.test.ts`, 15 tests | Copy is not snapshot-tested |
| IN-04 | Spotlight overlay: `role="dialog"`, focus trap and restore, Escape skips, arrow keys navigate, live-region step announcements, reduced-motion aware. Missing or hidden anchor falls back to a centred card. | `src/components/InstructorOverlay.tsx` | `InstructorOverlay.test.tsx`, 15 tests | — |
| IN-05 | Entry points: "Show me around" and a narration toggle in the desktop sidebar, plus "Tour" and "Sound on/off" in the phone tabbar, so the tour is reachable at every width. Spotlight falls back to a centred card below 768px, where the anchors are `display:none`. | `src/components/Layout.tsx`, `src/instructor/useInstructor.ts` | `use-instructor.test.ts`, `use-instructor.voice.test.ts`, `layout-mobile-tour.test.tsx` | — |

## 8. Practice lab

| ID | Exists | Where | Tests | Gap |
| --- | --- | --- | --- | --- |
| PR-01 | “Practice lab”. Short drills, “not a punishment for missing a day.” | `src/pages/Practice.tsx` | Stress + Maya checkpoint “adjust tomorrow” | — |
| PR-02 | 12 drills in `src/content/drills.ts`: predict, mcq, one blank, one Parsons. | `drills.ts` | Schema requires ≥ 10 | No test counts 12 |
| PR-03 | “Weak spots only” runs two filters. The first keeps a drill whose concept is due or whose id contains `"drill"` (every current drill id does, so this filter keeps the whole list). The second keeps a drill whose concept id equals a due concept or equals any misconception id on a due concept, repaired or not. Empty copy: “No drills match that filter.” | `Practice.tsx` | Maya adjust-tomorrow e2e | **Gap:** the open-misconception set built for the first filter is not what the second filter uses |
| PR-04 | Due list (up to 6) prints raw concept ids and raw mastery enum (`learning` / `practicing` / `solid`), unlike Today which uses `conceptLabel`. | `Practice.tsx` | — | **Gap:** raw ids on this list. Today’s stress test only covers Today |
| PR-05 | Previous / Next drill. Passing updates concept evidence and marks practiced. A fail also pushes `tutorProvider.explain` into an `sr-only` live region (no visible tutor panel). | `Practice.tsx` | Cold Run e2e boots Python here | Practice explain text is not asserted |
| PR-06 | Calls `runnerAdapter.init` on mount. | `Practice.tsx` | `e2e/learner-stress.spec.ts` “cold Practice Lab Run boots Python” | `docs/reports/SECURITY-PASS-2026-09-24.md` still says init happens only from Lesson. That note is stale |

## 9. Projects

| ID | Exists | Where | Tests | Gap |
| --- | --- | --- | --- | --- |
| PJ-01 | Lists days whose kind is `project` or `capstone`, plus any day with checkpoint `d30`. That is days 6, 13, 20, 27, 28, 29, 30. Each card: kind, title, subtitle, skills, “Open project” → `/learn/:id`. | `src/pages/Projects.tsx`, `src/content/day-index.ts` | Stress: “reference search, roadmap jump, and projects all open” | Copy says “Four weekly builds plus the capstone.” The filter also includes the three capstone days and Day 30, so the list is longer than four cards |

Day kinds in the index:

| Days | Kind |
| --- | --- |
| 1–5, 8–12, 15–19, 22–26 | `lesson` |
| 6, 13, 20 | `project` |
| 7 (`d7`), 14 (`d14`), 21 (`d21`), 30 (`d30`) | `checkpoint` |
| 27, 28, 29 | `capstone` (Trail Journal plan / build / test) |

## 10. Roadmap

| ID | Exists | Where | Tests | Gap |
| --- | --- | --- | --- | --- |
| RM-01 | Weeks 1–4. Card shows day number, Checkpoint or Project tag, title, skills, core minutes, status Complete / Current / Locked. | `src/pages/Roadmap.tsx` | `path-pages.test.tsx`, skip-ahead | — |
| RM-02 | Days through `unlockedThrough` have an Open link. Days ahead of the frontier say Locked, explain Skip ahead on Today or Settings, and have no Open link. `completeDay` still ignores a day ahead of the frontier. | `Roadmap.tsx`, `path.ts` | `path-pages.test.tsx`, `path.test.ts` | — |

## 11. Progress

| ID | Exists | Where | Tests | Gap |
| --- | --- | --- | --- | --- |
| PG-01 | Practiced days, “On the path” day, daily-minute target. The target line points at Daily minutes in Settings. | `src/pages/Progress.tsx` | `path-pages.test.tsx` | — |
| PG-02 | Checkpoints d7, d14, d21, d30 with titles from `checkpointMeta`. Status Not yet / Passed / Review plus optional skill bands. Link to that day. | `labels.ts`, `checkpoint.ts` | `checkpoint.test.ts` | No e2e asserts the Progress cards after a pass |
| PG-03 | Skills map: human concept label, mastery label, from-scratch count, with-hints count, next review date. Empty: “Skills show up here as you practice.” | `Progress.tsx` | — | — |
| PG-04 | Sticky ideas: still open vs repaired. Link “Practice sticky ideas”. | `Progress.tsx` | — | — |
| PG-05 | Practice calendar: last 60 dates in the streak calendar (storage keeps 120). | `Progress.tsx`, `markPracticed` | Habit-mark unit test | — |
| PG-06 | Wins (last 12) and quiet milestones: first practice day, seven practiced days, “shipped a weekly project” once a project day id is behind the current day. | `Progress.tsx` | — | Milestone uses `dayId` from `todayDayId`, so it can flip before the project lesson is finished if the learner is already past that day number |

Checkpoint pass rule (system, not a separate page): required exercises all passed at least once → `passed`; otherwise a review plan string. `withCheckpointOnComplete` writes that result only when `day.checkpoint` is set **and** `day.kind === "checkpoint"` (days 7, 14, 21, 30). A passed checkpoint can still carry a review plan if some skill bands are `learning` (“Passed — keep drilling …”).

## 12. Reference

| ID | Exists | Where | Tests | Gap |
| --- | --- | --- | --- | --- |
| RF-01 | 25 concept cards: term, summary, example, “Taught on day N”. Search matches term or summary (case-insensitive). | `src/content/reference.ts`, `src/pages/Reference.tsx` | Schema test: each card’s concept id (after alias) is taught. Stress searches and opens | No test for a search miss |

Alias table (`src/content/concept-aliases.ts`): `comp.list`, `dict.basic`, `exc.handle`, `file.io`, `list.basic`, `test.assert`, `tuple.set` → canonical taught ids. Tuple and set cards point at `nest.list` and say there is no dedicated day.

## 13. Settings

| ID | Exists | Where | Tests | Gap |
| --- | --- | --- | --- | --- |
| ST-01 | Theme: System / Light / Dark. Applied on `documentElement` class `dark`, including OS changes while System is selected. | `Settings.tsx`, `src/lib/theme.ts` | Stress persists comfort | `applyTheme` has no unit test |
| ST-02 | Code font size number input 12–22 (the input has min/max; the stored value is `Number(...)`, and import allows `null`). | `Settings.tsx`, import schema | Import test mentions null font size | No e2e changes the number |
| ST-03 | Text size, reduce motion (also copied onto `settings.reducedMotion`), stronger contrast, extra screen-reader hints. `prefers-reduced-motion` wins over the checkbox. | `a11y.ts`, `Layout.tsx` | `a11y.test.ts`, stress | — |
| ST-04 | Interests checkboxes, same nine as onboarding. Copy: “Matching examples move ahead when a lesson has them.” The only caller is Level Up ordering on the lesson (`orderByInterest`). `pickContext` is defined and unused. | `Settings.tsx`, `src/lib/interests.ts`, `Lesson.tsx` | `orderByInterest` unit test; stress toggles | **Gap:** core Try, warmup, and See are not reordered. The settings sentence is broader than the code |
| ST-05 | Pace radios Calm / Push. | `Settings.tsx` | `pace-settings.test.ts`, pace e2e | — |
| ST-06 | Shortcuts list: Ctrl/Cmd+Enter Run, Escape leaves the editor. | `Settings.tsx`, `CodeEditor.tsx` | — | See EX-12 |
| ST-07 | Reminder: preferred hour 0–23 (default 19), “Turn on a browser reminder”. Requests `Notification` permission, may fire one confirmation notification. While enabled and granted, Layout schedules one notification for the next occurrence of that hour. Copy: the app never phones home; the reminder only fires while logic in this tab is alive. | `src/lib/reminders.ts`, `Layout.tsx` | `reminders.test.ts`; stress persists the hour | No test that a notification fires. Unsupported / denied copy is unit-tested only |
| ST-08 | Export JSON downloads `pypath-learner.json` (pretty-printed model, or `{"empty":true}` if nothing is loaded). | `Settings.tsx`, `src/learner/store.ts` | Import tests round-trip a fixture, not the button | No e2e downloads the file |
| ST-09 | Import JSON: file input `accept=application/json`, reject over 5 MiB (`MAX_IMPORT_SIZE`), Zod structural check, friendly `LearnerImportError` text, then `setModel`. Unknown fields kept. Legacy settings without `paceMode` become Calm. | `src/learner/import-schema.ts` | `import-schema.test.ts`; stress “bad import is rejected” | — |
| ST-10 | Reset all progress: `window.confirm`, clears IndexedDB key, localStorage learner key, and onboarding draft. Message: “Reset. Reload to onboard again.” | `store.ts`, `app-store.ts` | Stress accepts confirm and returns to onboarding | — |
| ST-11 | Quota: if IndexedDB and localStorage both fail, a dialog offers Export progress (JSON download, not an upload). Settings keeps the same message and button. | `store.ts`, `QuotaDialog.tsx`, `Settings.tsx` | `QuotaDialog.test.tsx` | — |

## 14. Habit, XP, mastery

| ID | Exists | Where | Tests | Gap |
| --- | --- | --- | --- | --- |
| HB-01 | Streak is days practiced. `markPracticed` adds the local calendar day once. Missing a day does not decrement `daysPracticed`. Calendar capped at 120 entries. | `model.ts` | `habit-mark.test.ts` | — |
| HB-02 | “N days in a row” is the consecutive run ending today, or ending yesterday if today is not done yet. | `habit.ts` | `habit.test.ts` | — |
| HB-03 | `bestRun` is computed and tested. | `habit.ts` | `habit.test.ts` | **Gap:** nothing in the UI reads `bestRun` |
| HB-04 | XP: day-complete 50; correct submit 10 with no hint, 6 with hint level 1–2, 3 if hint level ≥ 3; incorrect submit 0. Daily goal bar is 30 XP. | `habit.ts`, `ExerciseHost.tsx` | No unit test for `xpFor` / `totalXp` | Chip math is duplicated in the host (+10/+6/+3) and in `xpFor` |
| HB-05 | Levels start at 1, cost 100 then +50 each level. Titles: Hatchling, Tinkerer, Scripter, Looper, Builder, Debugger, Pythonista, Sensei (then Sensei stays). | `habit.ts` | `levelInfo` unit-tested | — |
| HB-06 | Last-7-days dots on Today. Flame lit when today is practiced. | `Habit.tsx` | `lastWeek` unit-tested | — |
| HB-07 | Mastery: `learning` until a from-scratch success or 3 corrects → `practicing`. `solid` needs ≥2 distinct from-scratch days, ≥1 transfer correct, and ≥2 spaced repetitions. A low-quality review drops `solid` to `practicing`. Intervals: 1 day, then 6, then easiness (SM-2-style, floor 1.3). | `scheduler.ts` | `scheduler.test.ts` | — |
| HB-08 | Due concepts: review date reached or mastery is not solid; open misconceptions sort first. | `scheduler.ts` | Unit tests | — |
| HB-09 | Misconception confidence starts at 0.55, +0.25 on fail, −0.35 on success, repaired when a success drops it under 0.3. | `scheduler.ts` | Unit tests | — |

## 15. Persistence

| ID | Exists | Where | Tests | Gap |
| --- | --- | --- | --- | --- |
| PE-01 | `LearnerModelStore`: load, save, export, import. Implementation `IndexedLearnerStore`. | `src/learner/store.ts`, `src/learner/types.ts` | Import schema tests; no fake-IDB test | **Gap:** store class untested (open, mirror, quota, clear) |
| PE-02 | IndexedDB database `pypath`, object store `kv`, key `learner.v1`. Mirror key `localStorage` `pypath.learner.v1`. Load prefers IDB, then localStorage. | `store.ts` | — | — |
| PE-03 | Save writes IDB, then localStorage. Quota error only if IDB also failed. | `store.ts` | — | — |
| PE-04 | `pagehide` and `visibilitychange` → hidden flush `learnerStore.save`. | `src/main.tsx` | None | — |
| PE-05 | History capped at 400 events on `setModel`. | `model.ts` `capHistory` | None | — |
| PE-06 | Loaded and imported models pass `normalizeLearnerModel` so missing `paceMode` becomes `calm`. | `pace.ts` | `pace-settings.test.ts` | — |
| PE-07 | Model fields include `editorDrafts` and `projectFiles` (required on import). Lesson drafts actually live on `current.lesson.drafts`. | `interfaces/learner.ts` | Import fixture includes both maps | **Gap:** no page reads or writes `editorDrafts` or `projectFiles` |
| PE-08 | Single app store (`useSyncExternalStore`), not a web of singletons. Runner progress and quota error sit beside the model. | `src/store/app-store.ts` | `app-store.test.ts` covers `setModel` | Hydrate and quota branches untested |
| PE-09 | History event types on the model: `onboarded`, `submit`, `day-complete`, `checkpoint` are written. `warmup`, `predict`, `run`, `hint`, `transfer`, `explain-back`, `review`, and `stuck-nudge` are in the type and never emitted. | `src/interfaces/learner.ts`, `model.ts`, `Lesson.tsx`, `checkpoint.ts` | — | **Gap:** the type lists events the UI does not record |

## 16. Python runner

| ID | Exists | Where | Tests | Gap |
| --- | --- | --- | --- | --- |
| RU-01 | Pyodide **0.27.7**, self-hosted from `/pyodide/` (copied at build from node_modules) inside a module Web Worker. Progress messages: Downloading / Starting / Python is ready. | `src/runner/constants.ts`, `pyodide.worker.ts`, `pyodide-adapter.ts` | CSP e2e boots Python and runs a snippet | Worker has no unit test. First-load size is described as ~20 MB in README and fallback copy |
| RU-02 | Status: idle, loading, ready, running, unavailable. Isolation: `shared-buffer`, `terminate-only`, or `none`. | `interfaces/runner.ts` | — | — |
| RU-03 | SharedArrayBuffer path when COOP/COEP allow it: interrupt buffer (write 2 to cancel) and stdin buffer (`Atomics.wait`). Otherwise cancel terminates and respawns the worker; `input()` uses the queued-lines panel and re-runs. | `pyodide-adapter.ts`, worker | Input-widget e2e (behavior depends on preview headers, which do set COOP/COEP) | No test forces the terminate-only branch |
| RU-04 | Timeouts: `DEFAULT_TIMEOUT_MS` 5_000 used by every `ExerciseHost` run. `PROJECT_TIMEOUT_MS` 10_000 is exported and unused. | `constants.ts`, `ExerciseHost.tsx` | None | **Gap:** `docs/integration.md` says “5s lessons, 10s projects.” Projects use 5s too |
| RU-05 | Submit on blank / fix-bug / modify runs with `tests`. Run without Submit does not attach tests. Test files are written into the Pyodide FS; `/home/pyodide` is cleared unless `resetFs === false` (the host never sets that). A case passes on normalized stdout equality, or on `expectedStdoutContains` if that array is set (contains replaces the equality check). | worker | Persona Pyodide submits | `expectedReturn`, `hide`, and `label` are on the test schema. The worker never reads them. `RunOptions.trace` is declared and unused. Live tracing is the precomputed `TraceView`, not the worker |
| RU-06 | Fallback when init fails: Run button disabled, copy that prediction, Parsons, traces, and explanations still work and code is saved. Same idea in the README. | `src/runner/fallback.ts` | None | **Gap:** `fallbackRunResult` has no test, and no e2e blocks the worker |
| RU-07 | Stdout cap 20_000 with “output truncated”. Errors classed syntax / runtime / timeout / other. While-loop timeout message guesses a line. | worker, adapter | None | — |
| RU-08 | Lesson and Practice both call `init` on mount. Today shows `runnerProgress.message`. | `Lesson.tsx`, `Practice.tsx`, `Today.tsx` | Cold Practice e2e | — |

## 17. Content pack

| ID | Exists | Where | Tests | Gap |
| --- | --- | --- | --- | --- |
| CT-01 | `loadContent(): ContentPack` version 1. Shell (`loadContentShell`) omits day bodies. `loadDay` caches. | `src/content/pack.ts` | `schema.test.ts` | — |
| CT-02 | 30 days, Zod day schema: warmup 3–4, see.predict, investigate ≥ 1, try 2–4, make-it-yours, recap bullets ≥ 3, mastery check 3–5, core estimate ≤ 45. | `schema.ts` | Full pack parse | — |
| CT-03 | Every day has at least one `isTransfer` exercise. Transfers require `transferOf`. | schema + test | `schema.test.ts` “including day 14” | `docs/integration-log.md` still says “D14 has no isTransfer”. The pack test contradicts that log line |
| CT-04 | Hint ladder strings minimum length 8 at levels 0–3. Authored ladder helper: `src/content/ladder.ts`. | schema, ladder | Schema parse | — |
| CT-05 | 49 misconceptions, 25 reference cards, 12 drills. | content modules | Schema floors: ≥ 40, ≥ 20, ≥ 10 | — |

## 18. Start scripts and npm scripts

| ID | Exists | Where | Tests | Gap |
| --- | --- | --- | --- | --- |
| SC-01 | `npm start` and `npm run dev`: Vite on `127.0.0.1:4173` with `strictPort`. | `package.json`, `vite.config.ts` | Playwright `baseURL` is that origin | — |
| SC-02 | `npm run build` (`tsc -b && vite build`), `npm run preview` (same host and port, production headers). | `package.json` | Playwright webServer runs preview | — |
| SC-03 | `npm test` = `vitest run`. `npm run test:watch` = `vitest`. `npm run lint` = `eslint .`. `npm run e2e` = `playwright test`. | `package.json` | — | README tells reviewers to run `npx playwright test`, which matches `npm run e2e` |
| SC-04 | `start-pypath.cmd` (Windows): `cd` to the script directory, echo the URL, `call npm start`, pause if port 4173 is busy. | `start-pypath.cmd` | None | No Unix shell equivalent; README also documents `npm start` |
| SC-05 | `scripts/fix_prompts.py`, `scripts/_scan_warm.py`, `scripts/_code_ex.py` are local content scanners. They are not part of start or the learner UI. | `scripts/` | None | — |
| SC-06 | Progress is origin-scoped. README warns that `localhost`, port 5173, and port 4173 are different buckets, and that `ERR_CONNECTION_REFUSED` means the process is not running. | `README.md`, vite comments | — | — |

## 19. Security headers

Single source: `security-headers.ts`. Drift test: `src/security-headers.test.ts`. Browser check: `e2e/security-csp.spec.ts` (preview only).

Dev server (`DEV_HEADERS`): COOP, COEP, nosniff, frame deny, referrer, permissions, HSTS. No CSP (Vite React refresh and HMR).

Preview and deploy (`PRODUCTION_HEADERS`): the same plus Content-Security-Policy.

| Header | Value |
| --- | --- |
| Cross-Origin-Opener-Policy | `same-origin` |
| Cross-Origin-Embedder-Policy | `credentialless` |
| X-Content-Type-Options | `nosniff` |
| X-Frame-Options | `DENY` |
| Referrer-Policy | `no-referrer` |
| Permissions-Policy | `camera=(), microphone=(), geolocation=(), payment=(), usb=()` |
| Strict-Transport-Security | `max-age=31536000; includeSubDomains; preload` |
| Content-Security-Policy | `default-src 'self'`; `script-src 'self' 'wasm-unsafe-eval'`; `connect-src` self plus the voice-weight hosts; `worker-src 'self' blob:`; `style-src 'self' 'unsafe-inline'`; `img-src 'self' data: blob:`; `font-src 'self' data:`; `object-src 'none'`; `base-uri 'none'`; `form-action 'self'`; `frame-ancestors 'none'` |

CSP e2e checks: header present, page `fetch` of a jsDelivr URL outside `/pyodide/` is blocked, learner `import js` / `js.fetch` of that URL prints `CSP-BLOCKED`, and a normal Python snippet still runs.

`docs/reports/SECURITY-PASS-2026-09-24.md` S-13 says HSTS is not set in this file. The current `security-headers.ts` does set HSTS. Treat the pass as a dated review, not the header list.

## 20. Deploy configs

| ID | Exists | Where | Tests | Gap |
| --- | --- | --- | --- | --- |
| DP-01 | Vercel: headers on `/(.*)` matching production, SPA rewrite `/((?!assets/).*)` → `/index.html`. | `vercel.json` | Header drift unit test | No deploy workflow in-repo |
| DP-02 | Netlify: the same headers on `/*`, redirect `/*` → `/index.html` status 200. | `netlify.toml` | Header drift unit test | — |
| DP-03 | `public/_headers` `/*` rule, same header set (Cloudflare Pages / static hosts that read `_headers`). | `public/_headers` | Header drift unit test compares the `/*` block | — |
| DP-04 | No `.github/` workflows. ESLint ignores `dist`, `node_modules`, `playwright-report`, `test-results`. | `eslint.config.js` | `npm run lint` | CI is not configured in the repo |
| DP-05 | `.gitignore` ignores env files, `*.pem` / `*.key` / `*.p12` / `*.pfx`, `.npmrc`, `dist`, Playwright output. App reads no env vars. | `.gitignore` | — | — |

## 21. QA personas (not product UI)

From `docs/personas.md`. These are scripts for a tester, not screens.

| Persona | Profile in the doc | E2E that plays them |
| --- | --- | --- |
| Maya | 34, never coded, 30 min/day, phone-first. Misconceptions: `input.str`, `assign.eq`, `range.inclusive`. Must be questioned before the answer, named kindly at the line, given a transfer, and never told she “fell behind.” | `e2e/personas-day1.spec.ts`, `e2e/personas-checkpoints.spec.ts` (D7, D21, D30, Practice Lab), `e2e/maya-320.spec.ts` |
| Dev | 19, half a video course, 60 min/day, desktop. Misconceptions: `var.box`, `func.print.return`, `list.alias`. Level 3 may be used and recorded; from-scratch tasks remain; aliasing shows in Trace; hint-fed solves do not jump to Solid. | `e2e/personas-day1.spec.ts`, `e2e/personas-dev-day14.spec.ts`, `e2e/personas-dev-checkpoints.spec.ts` (D7, D21, D30 with Pyodide) |

Transcript field list in the doc (misconception step, verbatim app text, transfer, learner-model fields, time budget, human-tutor gap) is recorded in `docs/qa/*.md`, not stored by the app.

Recorded passes named in `docs/personas.md` all point at files that exist:

- `docs/qa/persona-transcripts-2026-09-23.md` — runners `e2e/smoke.spec.ts`, `e2e/personas-day1.spec.ts`
- `docs/qa/persona-dev-day14-2026-09-23.md` — `e2e/personas-dev-day14.spec.ts`
- `docs/qa/persona-checkpoints-2026-09-23.md` — `e2e/personas-checkpoints.spec.ts`
- `e2e/maya-320.spec.ts`
- `docs/qa/warmup-mix-cross-day-2026-09-23.md` — `e2e/warmup-mix-cross-day.spec.ts`
- `docs/qa/persona-dev-checkpoints-2026-09-23.md` — `e2e/personas-dev-checkpoints.spec.ts`

## 22. Test inventory

### Unit (Vitest)

| File | Covers |
| --- | --- |
| `src/content/schema.test.ts` | Pack shape, 30 days, misconception floor, day-1 spot check, transfer on every day, summary/shell match, reference aliases |
| `src/learner/scheduler.test.ts` | Review quality, mastery, due list |
| `src/learner/checkpoint.test.ts` | Required exercises and pass/review |
| `src/learner/pace.test.ts` | Core vs Level Up, hint policy helpers, tone |
| `src/learner/pace-settings.test.ts` | Default and normalized `paceMode` |
| `src/learner/pace-day01-placement.test.ts` | Day 1 transfer placement |
| `src/learner/warmup-mix.test.ts` | Cross-day injection |
| `src/learner/placement.test.ts` | Probe choice lookup |
| `src/learner/habit.test.ts` | Run, best run, week, levels |
| `src/learner/habit-mark.test.ts` | `markPracticed` |
| `src/learner/import-schema.test.ts` | Size, types, prototype keys, legacy pace |
| `src/tutor/grade.test.ts` | Non-code graders |
| `src/tutor/solution.test.ts` | Show-me code |
| `src/tutor/detectors.test.ts` | Misconception detectors |
| `src/lib/a11y.test.ts` | Class toggles |
| `src/lib/labels.test.ts` | Concept, mastery, step labels |
| `src/lib/reminders.test.ts` | Hour math and permission copy |
| `src/lib/interests.test.ts` | Order and formatting |
| `src/lib/onboarding-draft.test.ts` | Draft parse |
| `src/store/app-store.test.ts` | `setModel` |
| `src/security-headers.test.ts` | CSP shape and deploy-file drift |
| `src/test/setup.ts` | Vitest setup (jest-dom) |

### Browser (Playwright, Chromium only, `npm run preview` on 127.0.0.1:4173)

| File | Covers |
| --- | --- |
| `e2e/smoke.spec.ts` | Onboarding → Today |
| `e2e/learner-stress.spec.ts` | Onboarding resume, placement, streak, Day 1 gates, pace, warmup, Practice Run, tutor sheet, settings, import/reset, reference/roadmap/projects, 320px, blank submit, Day 4 input |
| `e2e/pace-transfer.spec.ts` | Calm vs Push Day 1 transfer |
| `e2e/personas-day1.spec.ts` | Maya and Dev Day 1 |
| `e2e/personas-checkpoints.spec.ts` | Maya D7, D21, D30, Practice Lab |
| `e2e/personas-dev-checkpoints.spec.ts` | Dev D7, D21, D30 Pyodide submits |
| `e2e/personas-dev-day14.spec.ts` | Dev Day 14 alias + Trace |
| `e2e/warmup-mix-cross-day.spec.ts` | Day 2 warmup injects `input.str` |
| `e2e/input-widget.spec.ts` | Inline `input()` |
| `e2e/maya-320.spec.ts` | 320px shell |
| `e2e/security-csp.spec.ts` | CSP header and Pyodide fetch block |

Playwright retries are 2 on CI, 0 locally. `reuseExistingServer` is off when `CI` is set. There is no Firefox or WebKit project.

## 23. Coverage gaps (no feature removed)

These are holes in tests or wiring. They are not a backlog of new product behavior.

| Gap | Why it matters |
| --- | --- |
| No component tests for pages or for `ExerciseHost`, `TutorPanel`, `TraceView`, `CodeEditor`, `Layout`, `ErrorBoundary`, `Habit` | Regressions in those surfaces show up only in Playwright, and several branches never do |
| `RuleTutor`, `IndexedLearnerStore`, `fallbackRunResult`, `capHistory`, `todayDayId`, `encouragement`, `xpFor` | Core rules with no direct assertion |
| `PROJECT_TIMEOUT_MS` unused; every run is 5s | Integration doc overstates project timeout |
| `minutesSpent` / `warmupDone` never update | Stored on the lesson and left at the values `freshLesson` wrote |
| `bestRun`, `editorDrafts`, `projectFiles` unused by UI | Stored or computed, never shown |
| `expectedReturn`, `hide`, `label`, and `RunOptions.trace` unused by the worker | Schema and the runner type allow fields the worker ignores. Tests are not listed in the output panel, so `hide` has no visible effect |
| `pickContext` unused; interests reorder Level Up only | Settings copy says matching examples move ahead in a lesson |
| History types `warmup`, `predict`, `run`, `hint`, `transfer`, `explain-back`, `review`, `stuck-nudge` never emitted | The union is wider than what `Lesson` and `checkpoint` write |
| Explain-back on Recap does not record `explain-back` events | Event type exists on the model; the widget is local React state |
| Parsons controls, trace-exercise submit, `modify` kind, export download, quota failure, worker-blocked fallback, keyboard shortcuts | No e2e |
| Practice due-list prints raw ids | Today was fixed to hide them; Practice was not |
| No in-repo CI workflow | `npm test`, lint, and Playwright are manual |
| Flaky Show-me history assertion | `e2e/learner-stress.spec.ts` “Show me on a completion…” failed 2 of 3 full-suite runs on 2026-10-05. The screen already showed +3 XP and “Those lines are in.” The test reads `localStorage` as soon as that text appears. `save()` writes `localStorage` only after IndexedDB resolves (PE-03), so the passing `hintLevel: 3` event can still be missing. See `VERIFICATION-01.md` |
| E2E rewrites `docs/qa/*.md` | Persona and warmup specs overwrite the 2026-09-23 transcripts on every run (button text, and Day 14 “labeled transfer” became false while the spec still passed). Those files were restored after verification |
| Security-pass and integration-log drift | HSTS is present; Practice does init the runner; Day 14 transfer is required by schema. Those older notes should not be read as the matrix |

## 24. Alignment with README, personas, and integration

Checked so this matrix does not contradict those three files. Where they disagree with code, the matrix follows code and records the sentence here.

### README

| README sentence | Matrix |
| --- | --- |
| Local-first, no account / API key / backend, IndexedDB with localStorage fallback | SH-01, PE-02 |
| Use `http://127.0.0.1:4173`; other origins are different buckets | SC-01, SC-06 |
| `start-pypath.cmd` or `npm start` | SC-01, SC-04 |
| Settings → Export JSON | ST-08 |
| `npm run build` then `npm run preview` | SC-02 |
| `npm test`, `npm run lint`, `npx playwright test` | SC-03 |
| Pyodide, first load ~20 MB, then cached | RU-01 |
| If the runtime cannot start, prediction, Parsons, traces, and explanations still work; code-writing is saved | RU-06, EX-01, EX-04, EX-05, EX-03 |
| Docs: integration, renewal 1, personas | Files exist. Renewal 1 is a research note from before the UI; it is not a feature list |

### `docs/personas.md`

Persona definitions, success criteria, transcript fields, and the 2026-09-23 recorded-pass paths match section 21. The app does not render Maya or Dev as selectable profiles.

### `docs/integration.md`

| Integration sentence | Matrix |
| --- | --- |
| Standalone; core learning makes no network calls at all (Pyodide is self-hosted) | SH-01, RU-01. CSP allows no third-party script origin |
| `loadContent(): ContentPack` versioned, 30 days, exercises, misconceptions, reference, drills; Zod at test time | CT-01–CT-05 |
| Store `load/save/export/import`; IndexedDB `pypath`; localStorage `pypath.learner.v1` | PE-01, PE-02 |
| Quota errors open a dialog with Export progress. The file is a download on this device. | ST-11 |
| Runner `init/run/cancel/status`; Pyodide worker | RU-01–RU-03 |
| “Timeout: 5s lessons, 10s projects.” | **Mismatch.** RU-04: 5s for every exercise. 10s constant is unused |
| Cancel via `setInterruptBuffer` when SAB/COI exists; otherwise terminate and respawn | RU-03. COEP in this tree is `credentialless`, which is the value the header files ship |
| `input()`: `Atomics.wait` + inline prompt when SAB exists; otherwise queued inputs then re-run | RU-03, EX-13 |
| Fallback: precomputed traces and non-run types still work; code tasks queue with an honest reason | RU-06 |
| `TutorProvider` methods; default rule tutor; app must not branch on provider kind | TU-01 |
| Meaningful actions auto-save; refresh restores step, editor text, and tutor panel | Step, editor drafts, and tutor bubbles restore (LS-02, LS-12, LS-15). The phone sheet stays closed after refresh |

### Cross-check passes

Three passes against `README.md`, `docs/personas.md`, and `docs/integration.md`. Each pass edited this file. No product behavior was changed.

| Pass | What was checked | Edits |
| --- | --- | --- |
| 1 | Counts (49 misconceptions, 25 reference cards, 12 drills), project-day filter, unused pace helpers, unused `PROJECT_TIMEOUT_MS`, quota UI vs “dialog”, roadmap “Locked” copy, daily minutes vs Settings | Added unused test fields (`expectedReturn`, `hide`, `label`, `RunOptions.trace`), unused `pickContext`, and history event types that are never emitted. Tightened checkpoint write rule (`kind === "checkpoint"`). |
| 2 | README run/test/export/fallback sentences; integration store, runner, and tutor paragraphs; persona file paths | Marked tutor-panel restore as partial: `tutorLog` is write-only; `minutesSpent` and `warmupDone` never change (LS-15). |
| 3 | Re-read Practice weak-spot filter, persona success lines, and the integration auto-save sentence against the code | Corrected PR-03: the second filter does not use the open-misconception set the first filter builds. |
