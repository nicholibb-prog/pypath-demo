# Renewal 5 — Week 3 pedagogy scores

Date: 2026-09-23

## What I re-researched and what changed

Week 3 is CS50P’s “functions + files + debugging” wall (R1). Scores **Days 15–21** from content inventory, R3–R4 persona patterns, and Day 21 starter length measurement. No full live D21 Chromium coding pass this renewal (Pyodide debug walk = scope creep); starter length verified in source.

## Audit results vs Section 1 and Section 3.6

**Week 3 inventory**

| Day | Kind | Core | Transfer | Notes |
|---|---|---|---|---|
| 15 | lesson | 44 | yes | `func.print.return` (Dev) enters |
| 16 | lesson | 43 | yes | Scope frames + Trace |
| 17 | lesson | 42 | yes | Strings |
| 18 | lesson | 44 | yes | Modules (local, no network) |
| 19 | lesson | 45 | yes | Files + `except.bare` / `file.close` |
| 20 | project | 45 | yes | Expense file project |
| 21 | checkpoint | 45 | yes | Functions/files/debug; explain; **debug starter ~41 lines** vs ~30-line brief |

All have `isTransfer`. Cores ≤ 45.

### Section 3.6 — Week 3 composite

| Rubric row | Week score | Evidence |
|---|---|---|
| Diagnose before teaching | 1 | Warmups throughout |
| Ask before telling | 1 | Ladders + predict gates |
| Watch the attempt | 1 | Same ExerciseHost |
| Name the wrong idea | 0.5–1 | Strong tags (`func.print.return`, `except.bare`); live fit not re-proven on D21 |
| Transfer variant | 1 | Present every day including D21 |
| Adjust tomorrow | 0.5 | Still unproven cross-day |
| Kind, specific | 1 | Kind copy pattern holds |
| Unstick | 1 | Shell unchanged |
| Explain it back | 1 | D21 keyword explain on checkpoint |

**Per-day composites (content):** D15–20 ≈ 8/9; **D21 ≈ 7.5/9** — ding for cognitive/time load of a ~41-line debug starter inside a 45m checkpoint (R1/R2 risk realized).

**Week 3 mean: ~7.9 / 9.**

Would a great tutor be embarrassed? Mildly by **handing a 41-line debug pile** when the brief said ~30 — learners burn the clock before the three planted bugs. Not by missing transfer (D21 has it).

**Verdict:** Week 3 **passes** the structural bar; **trim Day 21 starter** remains a concrete content fix. Product not done.

## Gap list (ranked)

1. **Day 21 debug starter ~41 lines** (brief ~30) — trim or split.
2. Day 14 transfer (carried from R4).
3. Live D21 persona (functions/files/debug) still open.
4. Misconception-fit / adjust-tomorrow / phone-first / inline input / bundle / reference aliases (carried).

## Plan changes

- R6: Week 4 + capstone/checkpoint D30 time-budget watch for Maya 30 m/day.
- R7: track closeout artifact.

## Risks

- D21 time overflow → false “I’m bad at debugging” affect.
- File/`input()` paths still depend on queued inputs until inline widget lands.

## Checks

- Content audit D15–21; measured D21 `starterCode` line count ≈ 41; no new live D21 e2e this renewal.
