# Acceptance checklist

Integration gate for the live app. Each row is something a learner can do in the running product. Evidence is a test that exercises that behavior, or a code path named when the behavior is present but not re-proven by the new journey spec.

Run the product at **http://127.0.0.1:4173** (`npm start`, or `npm run build` then `npm run preview`). Progress is stored for that origin only.

```bash
npm test
npm run lint
npx playwright test
```

The journey spec is `e2e/acceptance-journey.spec.ts`. Older specs still cover onboarding resume, personas, pace, checkpoints, input(), and CSP.

## Day 0 — first launch

| Check | Live behavior | Evidence |
|---|---|---|
| No account, API key, or backend | Onboarding is local. The tutor is the rule tutor. | `docs/integration.md`, `src/tutor/rule-tutor.ts` |
| Empty name is rejected; Back keeps the typed name | Step 1 stays up; the field still says Maya | `e2e/learner-stress.spec.ts` |
| Reload resumes the onboarding step and earlier answers | Steps 1–5 restore; path screen is not yet a streak | `e2e/learner-stress.spec.ts` |
| Three placement probes score concepts | A wrong `print` probe increments `print.basic` | `e2e/learner-stress.spec.ts` |
| Comfort options apply before the path screen | Text size, motion, contrast, screen-reader hints | `e2e/learner-stress.spec.ts` |
| Start Day 1 does not invent a streak | Habit reads 0 days until a challenge is solved | `e2e/learner-stress.spec.ts` |
| Canonical origin | `127.0.0.1:4173`, not `localhost` | `README.md`, `package.json` |

## Day 1 — the sensei loop

Calm pace (the default) parks the Day 1 transfer in Level Up, so Try is 3 challenges. Push keeps 4. Pass bars are the same.

| Step | What the learner does | Evidence |
|---|---|---|
| Today | “Day 1 of 30: The computer talks back”, then Start today’s mission | `e2e/acceptance-journey.spec.ts` |
| Review (warmup) | MCQ “Have you seen this?”, predict “Two prints”, MCQ “Why quotes?” | same |
| Learn | Big idea, analogy, worked example with a precomputed trace. Continue to See | same; trace UI is `TraceView` |
| See it | Predict before any run. Wrong “coffee tea” is named; right answer passes | `e2e/learner-stress.spec.ts` and the journey spec |
| Try | Completion, Parsons (distractor left out via Show me), blank editor | journey spec |
| Make it yours | Optional for the pass bar. Show me does not count as from-scratch | `e2e/learner-stress.spec.ts` |
| Recap | Explain-back prompt, predict mastery check, fix-the-quotes | journey spec |
| Mark day complete | Stays disabled until the non-transfer Try items have passed. Then writes `day-complete` for day 1 and offers Next day | journey spec; gate also in `e2e/learner-stress.spec.ts` |
| Resume | Refresh keeps the lesson step. The Try challenge index and visible hints reset to the first Try item | `e2e/learner-stress.spec.ts` |
| Today label | Leaving on See it says “left off on the See it step” and does not show raw step ids | `e2e/learner-stress.spec.ts` |

## Later day

| Check | Live behavior | Evidence |
|---|---|---|
| Next day | After Day 1 is marked complete, Next day opens “Names that point” | `e2e/acceptance-journey.spec.ts` |
| Today follows history | Today stays on Day 2. Opening Day 7 or 10 to review does not rewind Today | journey spec; `todayDayId` in `src/learner/model.ts` |
| Day 2 trace | See it → “Trace the rebinding” final `x = 5`, `y = 2` | journey spec |
| Due review on a later warmup | A due `input.str` misconception surfaces as `Review:` on Day 2 | `e2e/learner-stress.spec.ts`, `e2e/warmup-mix-cross-day.spec.ts` |
| Checkpoints | Days 7, 14, 21, 30 can be marked complete and show Passed or a review plan on Progress | `src/learner/checkpoint.ts`, `src/pages/Progress.tsx`, `e2e/personas-checkpoints.spec.ts` |
| Roadmap, projects, reference | Roadmap opens a day, Projects lists Open project, Reference search finds `input()` | `e2e/learner-stress.spec.ts` |
| Practice lab | A drill runs in Python without opening a lesson first | `e2e/learner-stress.spec.ts` (`runnerAdapter.init` in `Practice.tsx`) |

## Exercise kinds

All nine kinds in `src/interfaces/content.ts` render in `ExerciseHost`.

| Kind | Where the journey proves it | Notes |
|---|---|---|
| `mcq` | Day 1 warmup “Have you seen this?” and Day 1 See “Spot the change” (down path) | Graded without Python |
| `predict` | Day 1 warmup “Two prints” and See “Predict before you run” | Run stays locked until the See predict is answered |
| `explain` | Day 7 recap “(d) Why int() after input()” | Two keyword hits pass (`string` / `text` / `int` / `convert`) |
| `completion` | Day 1 Try “Finish the greeting” | Show me fills the `# missing` line. Not from-scratch |
| `parsons` | Day 1 Try “Put the lines in order” | Leave out / Put back. Show me drops the distractor |
| `blank` | Day 1 Try “Your first blank editor” | Hidden stdout test via Pyodide |
| `fix-bug` | Day 1 recap “Fix the quotes”; Day 7 checkpoint coding | `e2e/personas-dev-checkpoints.spec.ts` also submits a Day 7 fix |
| `trace` | Day 2 See “Trace the rebinding” | Final locals, no Python |
| `modify` | Day 10 Level Up “Skip the garnish” | Calm keeps Level Up collapsed until opened |

Hint, Show me, and the on-exercise verdict (`Nice work.` / `Not yet.`) apply to every kind. A wrong blank program names the failure, then a correct one passes (`e2e/learner-stress.spec.ts`).

## Export and import

| Check | Live behavior | Evidence |
|---|---|---|
| Export JSON | Settings downloads `pypath-learner.json` of the current model, including interests changed on that page | `e2e/acceptance-journey.spec.ts` |
| Import JSON | Replaces the model, says `Imported.`, and survives reload | same |
| Bad import | A wrong-typed file is rejected and the current learner stays on Settings | `e2e/learner-stress.spec.ts`, `src/learner/import-schema.ts` |
| Reset | Confirm, then onboarding. The confirm copy tells you to export first | `e2e/learner-stress.spec.ts` |
| Storage | IndexedDB `pypath` with `localStorage` key `pypath.learner.v1`. Overlapping saves keep the newest model | `src/learner/store.ts`, `src/store/app-store.test.ts` |

## Pyodide down

Block `**/pyodide/**` (or force any init failure). The worker reports an error and the runner becomes `unavailable`.

| Check | Live behavior | Evidence |
|---|---|---|
| Honest copy | “Run is unavailable in this browser…” on code exercises | `FALLBACK_COPY` in `src/runner/fallback.ts`; down test |
| Run | The Run button is disabled. It does not pretend the program ran | down test |
| Still graded | Completion, Parsons, predict, MCQ, trace, and explain all Submit | down test |
| Draft kept | Text typed into the blank editor is still there after reload | down test |
| Code when Python returns | Blank, fix-bug, and modify Submit once the CDN is reachable | journey spec and `e2e/input-widget.spec.ts` |

`input()`: with cross-origin isolation, the output panel asks inline. Without it, queued lines are re-run. Both are implemented (`src/runner/pyodide-adapter.ts`). The inline path is `e2e/input-widget.spec.ts`.

## Rest of the shell

| Surface | Evidence already in the suite |
|---|---|
| Settings: theme, text size, contrast, interests, pace, reminder hour | `e2e/learner-stress.spec.ts` |
| 320px shell | `e2e/maya-320.spec.ts`, learner-stress |
| Phone tutor sheet | learner-stress (Escape does not close it — no focus trap yet) |
| CSP and Pyodide allow-list | `e2e/security-csp.spec.ts` |
| Days 1–30 load | schema test `src/content/schema.test.ts`; roadmap jump to Day 30 in learner-stress |

## Documented, still open

Refresh restores the tutor panel from `tutorLog` (`src/pages/Lesson.rehydrate.test.tsx`, and the Pyodide-down journey expects the saved line). A full disk opens a dialog with Export progress (`src/components/QuotaDialog.tsx`). That download is a JSON file on this device. Nothing is uploaded.

Already in the product, so they are not open gaps: inline `input()` widget, day-pack code-splitting (`import.meta.glob` in `src/content/pack.ts`), Day 14 transfer, Day 21 debug starter at 29 lines, reference concept-id aliases (`src/content/concept-aliases.ts`), checkpoint results on Progress.

Still deferred on purpose in `docs/reports/SECURITY-PASS-2026-09-24.md` and Renewal 7 (not regressions of this gate): learner Python can still read local progress via `import js`; Pyodide is still fetched from jsDelivr without SRI; no extra privacy sentence beyond the local-first copy; Day 30 is dense for a 30-minute day; tuple and set have no day of their own (Reference says so).
