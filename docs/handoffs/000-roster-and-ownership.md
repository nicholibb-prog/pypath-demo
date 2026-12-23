# Agent roster and file ownership

Orchestrator integrates. Specialists do not merge. No two agents write the same file in the same dispatch.

## Roster

| Agent | Role |
|---|---|
| Orchestrator | App shell, integration, renewals, `docs/integration-log.md` |
| Curriculum W1 | Days 1–7 content |
| Curriculum W2 | Days 8–14 content |
| Curriculum W3 | Days 15–21 content |
| Curriculum W4 | Days 22–30 + capstone fixtures |
| Pedagogy | Catalog extensions, ladder quality, rubric scores |
| Runner | Pyodide worker, both cancel/input paths, fallback |
| Learner model | Scheduler, mastery, store |
| UX | Design tokens, layout, pages, a11y |
| QA | Unit + Playwright smoke + simulated-beginner scripts |
| Research | Renewals only |

## File ownership (no concurrent writes)

| Path | Owner |
|---|---|
| `src/interfaces/**` | Orchestrator (locked after R1) |
| `src/content/schema.ts` | Orchestrator |
| `src/content/pack.ts` | Orchestrator |
| `src/content/misconceptions.ts` | Pedagogy (Orchestrator seeds v1) |
| `src/content/days/day-01.ts` … `day-07.ts` | Curriculum W1 |
| `src/content/days/day-08.ts` … `day-14.ts` | Curriculum W2 |
| `src/content/days/day-15.ts` … `day-21.ts` | Curriculum W3 |
| `src/content/days/day-22.ts` … `day-30.ts` | Curriculum W4 |
| `src/content/reference.ts` | Curriculum W4 after weeks land |
| `src/content/drills.ts` | Learner model + Orchestrator |
| `src/runner/**` | Runner |
| `src/learner/**` | Learner model |
| `src/tutor/**` | Pedagogy + Orchestrator |
| `src/components/**`, `src/pages/**`, `src/styles/**` | UX / Orchestrator |
| `src/store/**` | Orchestrator |
| `e2e/**` | QA |
| `docs/renewals/**`, `docs/integration.md` | Orchestrator |

## Handoff protocol

Each dispatch: `docs/handoffs/<seq>-<agent>.md` with goal, inputs, constraints (Sections 0, 3, 9), file list, acceptance tests, report path.

Each return: report at that path — what changed, how verified, open issues, what it could not do.

Orchestrator pulls, typechecks, lints, tests, schema-validates, spot-checks three items, screenshots 320/768/1280, scores new days, logs in `docs/integration-log.md`.
