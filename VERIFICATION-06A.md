# Verification 06A — complementary pedagogy

Assist pass beside PyPath-06 (`bc-d059ca59`). That pass owns days 1, 2, 4, 5, 8, 11, 15, and 21, plus schema `whyWrong` and `VERIFICATION-06.md`. This PR does not edit those files.

## What changed

Days 3, 6, 7, 9, 10, 12–14, and 16–20, 22–30 still had one shared hint ladder per day. Hint 3 and Show-me text could describe a different program than the exercise on screen (Day 10’s pantry slice showed up on the spice-index question).

- Each of those exercises now has its own ladder. The revealed answer is that exercise’s correct choice, solution, trace, or Parsons order.
- Prompts that were only “What prints?” or “What is the output of this snippet?” now name the construct (while, for, slice, input).
- Explain items that could not be graded now have a `keywordRule` taken from their existing key ideas, and Show me fills a sentence that satisfies it.
- Day count, day kinds, exercise ids, and exercise kinds are unchanged.

## Checks

`npm test` three times: 22 files, 80 tests, all passed each run. `tsc -b` and eslint on `src/content/days` plus `src/content/hint-fit.test.ts` passed. Schema validation stays in `src/content/schema.test.ts`. Hint fit is `src/content/hint-fit.test.ts`.
