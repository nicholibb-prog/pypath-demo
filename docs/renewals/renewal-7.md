# Renewal 7 — Renewals track closeout

Date: 2026-09-23

## What this artifact is

**Renewal 7 = definition of done for the renewals track (R1–R7), not for the product.**

PyPath still has ranked engineering/UX gaps. This document records pedagogy audit completion across Weeks 1–4, live evidence collected, and what remains open before anyone may call the *product* finished.

## Track summary (Section 3.6)

| Renewal | Scope | Headline score | Verdict |
|---|---|---|---|
| R1 | Spec lock | n/a (no UI) | Spec holds; 5/6 bar set |
| R2 | Vertical slice / Day 1 structure | Day 1 rows all 1 (structure) | Slice ships; gaps listed |
| R3 | Week 1 (D1–7) | **~8.0 / 9** (D1 live 7.5) | Pass bar; proxy-tag soft spot |
| R4 | Week 2 (D8–14) | **~7.9 / 9** (D14 live 7.5) | Pass w/ **D14 transfer = 0** |
| R5 | Week 3 (D15–21) | **~7.9 / 9** | Pass; **D21 starter ~41 lines** |
| R6 | Week 4 (D22–30) | **~7.9 / 9** | Pass; **D30 pacing vs 30 m/day** |
| **R7** | Closeout | Track **complete** | Product **not** finished |

Nothing in Weeks 1–4 scored as a structural collapse. Soft / hard content gaps are listed below — they are **honest unfinished work**, not silent passes.

## What the track verified

- Sensei loop present on authored days; schema validates 30 days.
- Transfer flag on 29/30 days; **Day 14 alone missing**.
- Checkpoints d7/d14/d21/d30 persist `CheckpointResult` (unit-tested path).
- Playwright: smoke; Maya/Dev Day 1; seeded Dev Day 14 alias (good tutor fit for `list.alias`).
- Offline learning core: no accounts/API keys/tutor-loop network in design.
- Local-only capstone data (no live API rot).

## What the track explicitly does **not** claim

- Product complete / ship-ready / “done.”
- Full interactive persona climbs for Days 7, 21, 30.
- Phone-first Maya 320px verified.
- Cross-day “adjust tomorrow” live proof.
- Polished inline `input()` UX.
- Production bundle size solved.
- Perfect misconception-tag → repair copy fit everywhere.

## Remaining open ranked app items (from original handoff #4–7+)

These survive R7 and block any “product done” claim:

4. **Inline `input()` widget** — queued inputs work; polished SAB inline prompt in the output panel still open.
5. **Code-split the day pack** — main chunk still ~900 kB.
6. **Day 21 debug starter** — ~41 lines vs ~30-line brief; trim or split.
7. **Reference `conceptId` aliases** — cheat-sheet ids drift from day `conceptIds`.

**Additional pedagogy fixes surfaced by R3–R6 (not in original 4–7, still open):**

- Day 14 add `isTransfer` exercise.
- Day 30 pace for 30 m/day (move combo toward Level Up or shorten).
- Misconception proxy-tag repair fit (Day 1 style misses).
- Cross-day adjust-tomorrow persona proof.
- Phone-first smoke; fuller D7/D21/D30 live personas.

## Would a great tutor be embarrassed?

- **By the curriculum arc?** Not overall — Week 1–4 coverage, checkpoints, and alias/function/file walls are real.
- **By specific artifacts?** Yes: missing D14 transfer; long D21 starter; D30 density for Maya’s clock; occasional proxy-tag tutor talk.
- **By claiming done at R7?** Yes — **do not**. R7 closes the *renewals audit track* only.

## Final track verdict

| Question | Answer |
|---|---|
| Is the renewals track (R1–R7) complete? | **Yes — this artifact.** |
| Is PyPath the product finished? | **No.** |
| May Week 1–4 content ship under the 5/6 pedagogy bar? | **Conditionally yes**, with D14 transfer + D21 trim + D30 pacing as required follow-ups before calling pedagogy “clean.” |
| Next work outside renewals | Engineering/UX backlog items 4–7 above + pedagogy follow-ups |

## Plan after R7

1. Tiny content: D14 transfer; D21 starter trim; D30 pacing.
2. Engineering: inline input; code-split; reference id alignment.
3. QA: 320px Maya; fuller checkpoint personas.
4. Keep learning core offline.

## Checks this closeout relied on

- R1–R6 documents; content audits Weeks 1–4; Playwright smoke + personas Day 1 + Dev Day 14; checkpoint unit tests from earlier slice.
- No product “done” language elsewhere should override this file.
