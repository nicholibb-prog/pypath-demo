# Exercise and Pyodide harness (complement to lesson-player UX)

This change hardens grading and the Pyodide runner. It does not remove exercise kinds. Lesson-player layout work can land beside it.

## What changed

- Predict, multiple choice, explain, Parsons, completion, and trace each have an empty-answer path and a passing authored answer. Explain exercises that only stored key ideas on `explainBack` (no `keywordRule`) can pass. Show me fills those key ideas.
- Completion ignores quote style and extra spaces. Trace ignores quote style, `True`/`true`, and spacing in the final value.
- Parsons compares ids one by one. A distractor left in the program is reported separately from a wrong order.
- Hidden tests fail on a crash, a timeout, or a cancel even if stdout matches. Exact stdout and “contains” are both required when a test sets both. A trailing newline in stdin is not an extra blank `input()`.
- If the worker errors or crashes, the open Run settles immediately. A crash leaves Python unavailable and the next Run tries again. Stop on the terminate-only path returns “Stopped.” without waiting out the deadline. Prediction, Parsons, traces, and explanations do not need the worker.

## Checks

`npm test` three times, then `npm run lint` and `npx tsc -b --pretty false`.
