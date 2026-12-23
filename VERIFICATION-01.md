# Verification 01

Date: 2026-10-05. Branch: `cursor/feature-matrix-14bc`. No product code was changed. `FEATURE-MATRIX.md` is the inventory; this file is the command log.

Playwright’s config starts `npm run preview` on `http://127.0.0.1:4173`. Preview serves `dist/`, so `npm run build` was run once before the three cycles (`tsc -b && vite build`, exit 0). Chromium for Playwright was installed once (`npx playwright install chromium --with-deps`).

Inventory commit: `ddc7018ffc6963cc5e03e1f6c7997ba02dd9b627` (`docs: add a feature matrix of existing PyPath behavior`).

First verification commit: `3ca9ede4bc0078c8ab56bb78ffd7b3cf9102447b`. This file’s follow-up (QA-note side effect) is the branch tip after that commit is pushed.

## Result

Not three consecutive green cycles. Unit tests and lint were green every time. Playwright failed the same spec on cycle 1 and cycle 3, and passed on cycle 2.

## Commands

Each cycle was `npm test && npm run lint && npx playwright test` from `/workspace`.

| Cycle | `npm test` | `npm run lint` | `npx playwright test` | Chain exit |
| --- | --- | --- | --- | --- |
| 1 | exit 0 (reached the next command; summary scrolled off) | exit 0 (same) | 36 passed, 1 failed, ~21.1s | 1 |
| 2 | 21 files, 78 passed, exit 0, ~3.59s | exit 0, 0 errors, 1 warning | 37 passed, ~20.5s | 0 |
| 3 | 21 files, 78 passed, exit 0, ~3.61s | exit 0, 0 errors, 1 warning | 36 passed, 1 failed, ~20.8s | 1 |

A separate `npm test && npm run lint` immediately before cycle 1 also printed 21 files / 78 passed and the same lint warning. That run is not one of the three cycles.

Lint warning, every run, exit code still 0:

```
src/pages/Onboarding.tsx
  11:14  warning  react-refresh/only-export-components
✖ 1 problem (0 errors, 1 warning)
```

`Onboarding.tsx` exports `PROBES` next to the page component.

## Open issue

**E2E flake: Show me does not count as from-scratch**

- Spec: `e2e/learner-stress.spec.ts` line 160, “Show me on a completion fills the line and does not count as from-scratch”.
- Failed on cycles 1 and 3. Passed on cycle 2.
- Assertion: `history` in `localStorage` key `pypath.learner.v1` must contain a `d1-complete` submit with `correct`, `fromScratch === false`, and `hintLevel === 3`.
- On the failing snapshot the page already showed “Those lines are in.”, “Nice work.”, and “+3 XP” (the chip used when help level is 3). The stored history check was still false.
- Cause that matches the code: `IndexedLearnerStore.save` awaits IndexedDB, then writes `localStorage`. The test reads `localStorage` as soon as the verdict text is visible, which is before that write. The earlier failed submit (help level 0) can still be the newest copy.
- Not fixed here. The task was to inventory features, not to change the save path or the spec.

## Side effect, not committed

The Playwright specs rewrite three dated QA notes while they run:

- `docs/qa/persona-transcripts-2026-09-23.md` (button label “Just show me” became “Show me”, and one captured tutor string changed)
- `docs/qa/warmup-mix-cross-day-2026-09-23.md` (hint button text became “Hint 0/3” / “Show me”)
- `docs/qa/persona-dev-day14-2026-09-23.md` (`D14 try list shows labeled transfer` flipped to false, and the sample timestamps moved to 2026-10-05)

Those edits were restored with `git checkout` so this branch does not replace the 2026-09-23 transcripts. The Day 14 line is a real signal: the spec’s “labeled transfer” check did not match the current Try list, and the spec still passed because it only writes the note.

## What was not run

- No second browser project (Playwright config is Chromium only).
- No `npm run test:watch`.
- No hosted deploy of `vercel.json`, `netlify.toml`, or `public/_headers`. Header equality is covered by `src/security-headers.test.ts`, which passed inside `npm test`.
