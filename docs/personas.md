# Simulated beginners

Used from R3 onward. The tester agent plays these on the **real** build for Days 1, 7, 14, and 30 and scores the transcript against Section 3.6.

## Maya

- Age 34, never coded, 30 min/day, **phone-first**.
- Tends to guess syntax and skip reading.
- Held misconceptions: `input.str`, `assign.eq`, `range.inclusive`.
- Success looks like: she is asked a question before the answer, her wrong type on `input()` is named kindly at the line, a transfer variant is required, and she is never told she "fell behind."

## Dev

- Age 19, did half of a video course once, 60 min/day, desktop.
- Over-confident; jumps to "Just show me."
- Held misconceptions: `var.box`, `func.print.return`, `list.alias`.
- Success looks like: Level 3 is available but recorded; from-scratch tasks still appear; aliasing is shown in the Trace view; mastery does not jump to Solid from hint-fed solves.

## Transcript fields (every run)

- Misconception detected? At which step?
- What the app said (verbatim).
- Transfer variant demanded?
- Learner model changed? Which fields?
- Day fit the time budget?
- Any moment a human tutor would have handled better → gap in the next renewal.

## Recorded passes

- 2026-09-23 Chromium Day 1 Maya + Dev (plus D7/D14/D30 readiness notes): `docs/qa/persona-transcripts-2026-09-23.md`
- Runner: `e2e/smoke.spec.ts`, `e2e/personas-day1.spec.ts` (`npx playwright test`).
- 2026-09-23 Dev × Day 14 seeded alias/Trace: `docs/qa/persona-dev-day14-2026-09-23.md` (`e2e/personas-dev-day14.spec.ts`).

- 2026-09-23 Maya checkpoints D7/D21/D30 + adjust-tomorrow Practice Lab: `docs/qa/persona-checkpoints-2026-09-23.md` (`e2e/personas-checkpoints.spec.ts`).
- 2026-09-23 Maya 320px shell: `e2e/maya-320.spec.ts`.

- 2026-09-23 cross-day warmup mix (scheduler → Day N+1 warmup content): `docs/qa/warmup-mix-cross-day-2026-09-23.md` (`e2e/warmup-mix-cross-day.spec.ts`).
- 2026-09-23 Dev × D7/D21/D30 coding with Pyodide: `docs/qa/persona-dev-checkpoints-2026-09-23.md` (`e2e/personas-dev-checkpoints.spec.ts`).
