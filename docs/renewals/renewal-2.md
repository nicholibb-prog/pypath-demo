# Renewal 2 — After vertical slice

Date: 2026-09-16

## What I re-researched and what changed

Pyodide interrupt/stdin docs still match R1 (worker + SAB write-2; stdin handlers must be synchronous). Vite preview is served with COOP `same-origin` and COEP `credentialless` so SharedArrayBuffer is possible in supporting browsers. Terminate+respawn remains the non-COI cancel path.

## Audit results vs Section 1 and Section 3.6

**Implemented and verified**

- Fresh launch opens onboarding (no account). Confirmed in preview at `/onboarding`.
- 30 days load; content schema validates (unit test).
- Tutoring loop is present on every day: warmup → learn (analogy, labeled example, Trace) → predict-before-run gate → try (faded) → make → recap + explain-back → learner-model update.
- Runner: worker, timeout UI copy, SAB interrupt + terminate cancel, queued `input()` fallback, 20k stdout cap, honest unavailable copy.
- Persistence: IndexedDB + localStorage; export/import/reset in Settings.
- `npm test` (11), `tsc -b`, `eslint`, `vite build` pass.

**Section 3.6 (Day 1, evidence not claims)**

| Rubric row | Score | Evidence |
|---|---|---|
| Diagnose before teaching | 1 | Warm-up is first step; onboarding placement seeds concepts |
| Ask before telling | 1 | Hint ladder default 0; Predict locks Run |
| Watch the attempt | 1 | ExerciseHost inspects code/tests/choices |
| Name the wrong idea | 1 | Detectors + catalog copy |
| Transfer variant | 1 | Day 1 `d1-blank-x` |
| Adjust tomorrow | 1 | SM-2 topic scheduler + Practice Lab due list |
| Kind, specific | 1 | Kind error copy; no missed-day punishment |
| Unstick | 1 | 3 fails raise hint; 4-minute check; I'm stuck |
| Explain it back | 1 | Recap field + tutor button |

Would a great tutor be embarrassed? Not by Day 1's *structure*. Remaining embarrassment risk: generic tutor lines when a detector misses, and checkpoint results not yet written into `model.checkpoints`.

## Gap list (ranked)

1. **Checkpoint grading object** — Days 7/14/21/30 exist as lessons but do not yet persist a `CheckpointResult` with Learning/Practicing/Solid bands and a review plan.
2. **E2E / simulated beginners** — Playwright spec exists; browsers not installed in this session; Maya/Dev transcripts not recorded.
3. **Interactive `input()` prompt UI** — queued-inputs panel exists; inline SAB prompt in the output panel is wired (`provideInput`) but not a polished inline widget.
4. **Bundle size** — main chunk ~900 kB (content pack). Should code-split days.
5. **Day 21 debug starter** — slightly long vs the 30-line brief.
6. **Reference concept IDs** — a few cheat-sheet `conceptId`s are pedagogical aliases, not always identical to day `conceptIds`.

## Plan changes

- Next cycle: persist checkpoint results, inline input widget, Playwright chromium + smoke, begin R3 pedagogy scores for Week 1.
- Do not add networking, accounts, or a second tutor backend.

## Risks

- First Pyodide load still ~20 MB; Teach-while-loading works (Learn step does not need Run).
- COI may be absent on some hosts; both cancel/input paths exist.
