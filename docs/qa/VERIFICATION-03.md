# Verification 03 — lesson player

Agent 3/10. Lesson player UX and correctness for prediction, Parsons, traces, explanations, and code-writing/run. No exercise type was removed.

## 1. Audit

| Kind | Where it plays | What was wrong |
| --- | --- | --- |
| predict | `ExerciseHost` radios | Empty submit was fine. A second click recorded another attempt. A wrong verdict stayed on screen after the learner picked a different choice. |
| mcq | same radios | Same double-submit and stale-verdict behavior as predict. |
| explain | textarea | Exercises that only have `explainBack.keyIdeas` (most of them) fell through to "Submit an answer first." Recap explain-back listed every key idea before the learner typed. |
| parsons | reorder + leave out | Feedback always said "Order or indent is off," even when a distractor was still in or a line was left out. A shuffle could already be the solution when there was no distractor. An empty program had no empty state. |
| trace | final-value inputs; `TraceView` on Learn | Blank fields were graded as wrong values. Spacing and quote style failed exact string match. Frames on the exercise were never shown after a correct answer. `TraceView` had no empty state for missing code or variables. |
| completion | editor, graded locally | Still graded from the draft. No Python required. |
| blank, fix-bug, modify | editor + Run (Pyodide) | Submit while Python was loading or crashed was reported as a failed test and written into mastery. An in-flight run never settled if the worker errored or crashed. The stuck-tutor nudge repeated every 30s. Overlapping Submits could race. |

`TraceView` on the Learn step is the worked-example stepper, not a graded exercise. It stays.

## 2. What changed

- Empty answers (no choice, no sentence, blank trace names, empty editor, missing choices/lines/locals) show "Nothing to check yet." and are not recorded.
- The same non-code answer cannot be recorded twice. Editing the answer clears the old verdict.
- Explanations grade `keywordRule`, otherwise `explainBack.keyIdeas`. `copy()` also matches the word "copy".
- Parsons feedback names a distractor, a missing line, or the order. Indent is not blamed. The opening shuffle is not the solution when another order exists.
- Trace values ignore extra spaces, `'` vs `"`, and `true`/`false`/`none` casing. A correct trace with frames can be stepped through afterward.
- While Python is loading or unavailable, code Submit does not call Run and does not record a miss. The note matches the README: prediction, Parsons, traces, and explanations still work, and the draft is saved. "Try loading Python again" boots a new worker.
- A worker `error` or crash settles the in-flight run (`blocked: true`) so Submit cannot hang. A crash stays unavailable. A run-time error returns the runner to ready.
- The four-minute stuck nudge is sent once per attempt.

## 3. Tests

- `src/tutor/grade.test.ts` — predict, explain keys, Parsons, trace normalization
- `src/components/player-feedback.test.ts` — banners, empty shells, shuffle, one stuck ping, code verdict, explain-back copy
- `src/components/ExerciseHost.test.tsx` — all nine kinds render; predict/mcq/explain/trace/Parsons/completion; double Submit; stale verdict; loading and unavailable Python; retry; one code grade; failing test output; one stuck nudge
- `src/components/TraceView.test.tsx` — empty trace, empty code, no variables, step/back
- `src/runner/pyodide-adapter.test.ts` — worker construct failure, in-flight error, crash plus retry, a normal result

## 4. Three green runs

Commands, in order, on 2026-10-05 UTC. Each process exited 0.

| Run | `npm test` | `npm run lint` |
| --- | --- | --- |
| 1 | exit 0. 25 files, 113 passed, 0 failed. Started 18:28:57, duration 5.08s. | exit 0. 0 errors. |
| 2 | exit 0. 25 files, 113 passed, 0 failed. Started 18:29:04, duration 5.14s. | exit 0. 0 errors. |
| 3 | exit 0. 25 files, 113 passed, 0 failed. Started 18:29:11, duration 4.96s. | exit 0. 0 errors. |

`npx tsc -b` was also run after these edits and exited 0.

Lint still prints one pre-existing warning in `src/pages/Onboarding.tsx` (`react-refresh/only-export-components`). It is not from this change. ESLint's exit code was 0.

## 5. Not verified here

A live browser session against a real Pyodide download was not run. jsdom tests cover the player clicks, empty states, and the worker failure messages. The first Python load still depends on the network and a Web Worker, which these unit tests stub.
