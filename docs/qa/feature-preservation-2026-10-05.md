# Feature preservation — 2026-10-05

Complementary acceptance surface for the PyPath-10 integration gate. The gate owns the full learner-journey checklist (`ACCEPTANCE.md`), the Pyodide-down journey spec, and `VERIFICATION-10.md`. This note locks the surfaces those files do not need to rewrite, and records doc mismatches instead of dropping them.

Locked by:

- `src/acceptance/feature-preservation.test.ts` — 30 day files, day kinds, all nine exercise kinds, routes, nav, storage keys, fallback copy, settings/lesson/onboarding strings.
- `e2e/feature-surface.spec.ts` — onboarding gate, all seven primary destinations, lesson steps Review → Recap, tutor prompt, worker-blocked Run copy, export/import round trip, reset confirm.

## Still present

| Surface | Evidence |
|---|---|
| Onboarding gate before the studio | e2e: `/` shows “Welcome to PyPath” until onboarding completes |
| Today, Roadmap (weeks 1–4), Practice, Projects (7 open-project links), Progress checkpoints d7/d14/d21/d30, Reference search, Settings | e2e walk of the Primary nav |
| Lesson steps Review, Learn, See it, Try, Make it yours, Recap | e2e on Day 1, plus `lessonStepLabel` strings |
| Exercise kinds predict, mcq, explain, completion, parsons, fix-bug, blank, trace, modify | unit test over every day body |
| Day kinds lesson, project (6/13/20), checkpoint (7/14/21/30), capstone (27–29) | unit test on `DAY_SUMMARIES` |
| IndexedDB `pypath`, localStorage prefix `pypath.` plus `learner.v1`, `learner.v1.savedAt`, `learner.backup`, `learner.quarantine`, onboarding draft `pypath.onboarding.draft.v1` | unit test |
| Export JSON, import confirm, reset confirm | e2e round trip Maya → Ada through the `{ pypath, model }` export envelope; accepting the replace confirm leaves Ada; dismissing reset leaves Ada |
| Pyodide-down copy | e2e replaces `Worker` so it throws; Try shows “Run is unavailable in this browser.” See it and Submit stay available |
| Origin `http://127.0.0.1:4173` | README + Playwright config |

## Open issues (not removed, not silently dropped)

These are documentation mismatches against live code. The behavior below is what ships today.

1. **Tutor sheet starts closed after refresh.** The saved `tutorLog` is back in the panel. The phone sheet does not open by itself.
2. **Quota dialog.** A failed save opens a dialog with Export progress. Settings keeps the same message. The file is a download on this device.

No README feature was missing from the live app: local-first progress, Export JSON, and the Pyodide fallback path are all still implemented.

## Verification

Rebased onto `origin/master` `f606562` (storage recovery #20, then concept-wall lessons #18). Master's `ACCEPTANCE.md`, `VERIFICATION-10.md`, `VERIFICATION-06.md`, and the inventory notes stay as landed. This note does not replace that journey.

`e2e/learner-stress.spec.ts` is unchanged from that tip. It already polls until the Show me history row is in `localStorage`. The duplicate wait from this branch was dropped in the rebase.

Commands on this rebase, 2026-10-05, all exit 0:

| Command | Result |
|---|---|
| `npm test` | 43 files, 258 tests, 0 failed |
| `npm run lint` | 0 errors. Pre-existing warning: `react-refresh/only-export-components` in `src/pages/Onboarding.tsx` |
| `npm run build` | `tsc -b && vite build`, exit 0 |
