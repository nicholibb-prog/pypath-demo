# VERIFICATION-02 — day path, unlock, and resume

Rebased onto master at `b4a9e31` (through #25). Unlock rule is the contiguous one: a lone day-30 completion does not finish the path.

Every authored day, lesson step, and exercise type is still in the pack. No accounts or backend were added. Progress stays on this device.

## 1. Path engine map

| Piece | Role |
|---|---|
| `src/learner/path.ts` | Frontier from a contiguous run starting at day 1, per-day lesson slots, step resume |
| `src/learner/model.ts` | `todayDayId` delegates to that snapshot; new learners start at day 1 |
| `src/learner/pace.ts` | `normalizeLearnerModel` repairs pace and the path on load and import |
| `src/learner/checkpoint.ts` | Completion checks read the lesson saved for that day |
| `src/learner/store.ts` | IndexedDB plus localStorage; history is capped at 400 events |
| `src/pages/Lesson.tsx` | Step, try index, hint, drafts, tutor log (including kind); mark-complete |
| `src/pages/Today.tsx`, `Roadmap.tsx`, `Progress.tsx`, `Projects.tsx` | Focus day, status labels, preview vs resume |
| `src/components/Habit.tsx` | After a day that advances the frontier, the card says "Next day unlocked" |

## 2. Unlock rule

`contiguousPrefix` is the longest 1..k run of real completion ids. Invalid ids (`NaN`, fractions, `0`, `99`) are ignored.

- A skipped day, including a lone `day-complete` for day 30, does not mark days 1–29 finished and does not set `pathComplete`.
- Reaching day 30 later still does not finish the path while day 30 itself is missing from the durable list.
- A first load that is already on day 30 and has a day-30 completion, with no saved path yet, still counts as finished.
- Reviewing an earlier day does not rewind the frontier. A day ahead of the frontier cannot be marked complete.
- Days before the frontier stay complete after history is capped. Normalize runs before the cap on every save.
- Each day keeps its own lesson slot. Try index, hint rung, drafts, and tutor lines (text and kind) restore after reload.

This replaces the earlier gap-fill reading, where the highest completion could treat 1..max as done.

## 3. Checks locked by tests

| Case | Where |
|---|---|
| Lone day 30 does not finish the path, including after the frontier later reaches day 30 | `src/learner/path.test.ts` |
| Invalid ids ignored; review does not rewind; day ahead of the frontier is refused | `src/learner/path.test.ts` |
| History cap keeps the durable frontier | `src/learner/path.test.ts` |
| Checkpoint attempts still increase when a checkpoint day is reviewed | `src/learner/path.test.ts` |
| Parked lesson slots, try index, hint, and tutor kind `clue` survive import | `src/learner/import-schema.test.ts` |
| Today, roadmap, progress, and projects follow the frontier | `src/pages/path-pages.test.tsx` |

## 4. Commands

On 2026-10-05, after the rebase onto `b4a9e31`:

- `npm test` exit 0. Test Files 33 passed. Tests 190 passed. Start 19:40:10 UTC. Duration 6.30s.
- `npm run lint` exit 0. 0 errors, 1 warning.
- `npm run build` (`tsc -b && vite build`) exit 0.

The warning is pre-existing: `src/pages/Onboarding.tsx` `react-refresh/only-export-components`.

Roadmap Open links keep the accessible name `Open day N: title` from the keyboard-focus work. Playwright was not part of this run.
