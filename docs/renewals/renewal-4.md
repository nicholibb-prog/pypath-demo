# Renewal 4 — Week 2 pedagogy scores

Date: 2026-09-23

## What I re-researched and what changed

R3 closed Week 1 at ~8.0/9 with a soft spot on proxy misconception repair. This renewal scores **Week 2 (Days 8–14)** — the Boot.dev drop-off zone (loops / lists / aliasing).

**New live evidence:** seeded Dev × Day 14 Chromium pass (`e2e/personas-dev-day14.spec.ts`, transcript `docs/qa/persona-dev-day14-2026-09-23.md`). Not a full 13-day climb; highest-value alias / Trace / checkpoint checks.

## Audit results vs Section 1 and Section 3.6

**Week 2 inventory (content audit)**

| Day | Kind | Core | Transfer | Trace/preTrace | Key misconceptions |
|---|---|---|---|---|---|
| 8 | lesson | 42 | yes | yes | `range.inclusive`, `offby.len`, `loop.body.print` |
| 9 | lesson | 43 | yes | yes | `while.exit`, `truthy.zero` |
| 10 | lesson | 44 | yes | yes | `index.one`, `slice.end.exclusive` |
| 11 | lesson | 45 | yes | yes (rich alias Trace) | `list.alias` (heavy) |
| 12 | lesson | 44 | yes | yes | `dict.*`, `list.alias` |
| 13 | project | 45 | yes | learn Trace fallback | shop tracker + alias traps |
| 14 | checkpoint | 45 | **NO `isTransfer`** | Learn Trace = cart demo; See has mutation **trace exercise** + alias predict | `list.alias`, `range.inclusive`, `offby.len` |

All cores ≤ 45. Day 14 is the **only** day in the entire 30-day pack without `isTransfer: true` (confirmed inventory).

### Section 3.6 — Day 14 (live seeded Dev + content)

| Rubric row | Score | Evidence |
|---|---|---|
| Diagnose before teaching | 1 | Warm-up first (range → alias → dict) |
| Ask before telling | 1 | Hints default 0; See predict before deeper try |
| Watch the attempt | 1 | Wrong submits show **Not yet.** on exercise |
| Name the wrong idea | **1** | Live: wrong `b = a` → tutor: "`b = a` makes `b` another name for the same list… Copy with `a.copy()`" — good fit for Dev’s `list.alias` |
| Transfer variant | **0** | No `isTransfer` on Day 14; try list has no labeled transfer (live false). Review-style items exist but do not meet the transfer flag bar used elsewhere |
| Adjust tomorrow | 0.5 | Scheduler/Practice Lab exist; cross-day proof still absent |
| Kind, specific | 1 | Kind catalog + Not yet; checkpoint result path remains |
| Unstick | 1 | Same shell as Week 1 (hints / stuck / Just show me) |
| Explain it back | 1 | Recap explain + Independent copy mastery |

**Day 14 subtotal: 7.5 / 9** — passes ~5/6 bar **except** transfer is a hard zero. Structure otherwise strong; alias naming is *better* than Week 1’s proxy miss.

### Days 8–13 (content)

| Day | /9 | Notes |
|---|---|---|
| 8–10 | 8 | Loop/index traps; transfer present |
| 11 | **8.5** | Alias Trace + methods; Dev criterion home |
| 12 | 8 | Dicts + residual alias |
| 13 | 8 | Project stitches week |

Live Day 11 Learn opened in same persona run: Trace/alias evidence **true**.

**Week 2 mean: ~7.9 / 9** (pulled down by Day 14 transfer gap; alias pedagogy is a bright spot).

### Persona criteria (Week 2)

| Criterion | Result |
|---|---|
| Dev: aliasing in Trace | **Partial → mostly met** — Day 11 Learn Trace rich; Day 14 See has mutation trace exercise + alias predict; Day 14 Learn Trace is cart total (not alias frames) |
| Dev: Level 3 / mastery honesty | Carried from Day 1; not re-abused on D14 seed |
| Maya: `range.inclusive` | Authored on D8/D14; live wrong-range showed Not yet (Dev seed also hit it) |

Would a great tutor be embarrassed? **By Day 14 missing a flagged transfer**, yes slightly — every other day has one. Not by alias teaching.

**Verdict:** Week 2 **conditionally passes** the shipping bar: content depth is strong; **fix Day 14 transfer** before calling the checkpoint pedagogically complete. Product not done.

## Gap list (ranked)

1. **Day 14 missing `isTransfer`** — only gap day in the pack; add a short transfer blank/MCQ.
2. Misconception repair fit (carried) — Week 2 alias tags look healthier than Day 1 proxy.
3. Cross-day adjust-tomorrow live proof.
4. Full Maya/Dev climbs for D7/D14/D30 (seeded D14 only).
5. Phone-first 320px Maya.
6. Inline `input()` widget.
7. Bundle code-split (~900 kB).
8. Day 21 starter length (→ R5).
9. Reference conceptId aliases.

## Plan changes

- R5: Week 3 scores; measure Day 21 debug starter vs ~30-line brief.
- Prefer a tiny Day 14 transfer content fix when Curriculum owns the file — not done in this docs renewal.
- R6–R7 as scheduled.

## Risks

- Checkpoint without transfer under-tests retention at the Week 2 gate.
- Alias Trace split across Day 11 (rich) vs Day 14 (predict + mutation trace) may confuse “where is Trace?” for Dev.

## Checks

- Content audit D8–14; Dev Day 14 Playwright 1/1; Day 11 Learn spot-check in same run.
- Docs-only (plus new e2e persona spec + qa transcript).
