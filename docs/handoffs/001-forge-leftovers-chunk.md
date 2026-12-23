# Forge executor report — leftovers chunk (2026-09-23, America/Denver)

Agent: Forge executor (Grok Bot). george coordinates; Jack/Dan not involved. No commit/push.

## What got better

1. **Cross-day warmup mix (scheduler → next-day warmup content)**
   - New `mixWarmup()` injects due / open-misconception drills at the front of the next day’s authored warmup (capped at 4, labeled `Review:`).
   - Wired in `Lesson.tsx`, gated on at least one `day-complete` so Day 1 / placement probes are not remixed.
   - Proof beyond Practice Lab: `e2e/warmup-mix-cross-day.spec.ts` → `docs/qa/warmup-mix-cross-day-2026-09-23.md`.

2. **Tuple / set honesty (no invented curriculum)**
   - Kept `tuple.set` → `nest.list` alias.
   - Expanded Reference cheat-sheet entries for tuple/set with frank “no dedicated day yet” guidance + examples.
   - Day 23 `whyItMatters` notes tuples/sets as a Reference/misconception bridge, not a silent pretend-day.

3. **Dev × checkpoint coding with Pyodide (D7 / D21 / D30)**
   - New `e2e/personas-dev-checkpoints.spec.ts` drives real Submit through Pyodide (syntax fix-bug, FileNotFound blank, music transfer).
   - Transcript: `docs/qa/persona-dev-checkpoints-2026-09-23.md`.
   - Day 14 persona updated to tolerate a leading `Review:` mix item.

4. **ExerciseHost hooks lint**
   - Removed the `useEffect(..., [ex.id])` reset; call sites already remount with `key={ex.id}`. Lint clean (0 warnings on that file).

## Usability (started, not claimed done)

- Deferred deeper onboarding / Today / Progress friction pass to next chunk (did not rush).
- Soft product fix included above: mix gated so Day 1 placement does not scramble first-run warmup.

## Files changed (high signal)

- `src/learner/warmup-mix.ts`, `src/learner/warmup-mix.test.ts` (new)
- `src/pages/Lesson.tsx` (mixWarmup + day-complete gate)
- `src/components/ExerciseHost.tsx` (hooks lint)
- `src/content/reference.ts`, `src/content/days/day-23.ts` (tuple/set honesty)
- `e2e/warmup-mix-cross-day.spec.ts`, `e2e/personas-dev-checkpoints.spec.ts` (new)
- `e2e/personas-dev-day14.spec.ts`, `e2e/personas-day1.spec.ts` (small nav/matcher)
- `docs/personas.md`, `docs/qa/warmup-mix-cross-day-2026-09-23.md`, `docs/qa/persona-dev-checkpoints-2026-09-23.md`

## Check matrix

| Check | Result |
| --- | --- |
| npm test | PASS (21) |
| tsc -b | PASS |
| lint | PASS (0 errors; ExerciseHost warning gone) |
| build | PASS |
| e2e smoke | PASS |
| e2e input-widget | PASS |
| e2e maya-320 | PASS |
| e2e personas-day1 | PASS |
| e2e personas-checkpoints | PASS |
| e2e personas-dev-day14 | PASS |
| e2e warmup-mix-cross-day | PASS |
| e2e personas-dev-checkpoints | PASS |

## Verified vs not

**Verified**
- Scheduler struggle → next-day warmup content (not only Practice Lab due-list).
- Tuple/set Reference + Day 23 honest bridge (still aliased to nest.list).
- Dev coding Submit on D7/D21/D30 via Pyodide.
- ExerciseHost exhaustive-deps warning cleared without behavior change.

**Not / deferred**
- Broader usability pass (onboarding, Today, Submit feedback clarity, Progress/checkpoints copy, mobile/320 beyond existing maya-320).
- Dedicated tuple/set curriculum day (intentionally not invented).
- Product-done claim (explicitly not made).

## Decision for george

- Keep `tuple.set` → `nest.list` + honest Reference until a real day is authored.
- Cross-day mix stays gated on `day-complete` (placement should not rewrite Day 1 warmup).
- Next chunk: focused usability friction (Today/Progress/checkpoints clarity + onboarding), then any remaining pedagogy polish.

No commit / no push.
