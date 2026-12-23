# Renewal 3 — Week 1 pedagogy scores

Date: 2026-09-23

## What I re-researched and what changed

Since R2: checkpoint results persist on Days 7/14/21/30 (`src/learner/checkpoint.ts`); Playwright Chromium is installed; smoke + Maya/Dev Day 1 persona passes are recorded in `docs/qa/persona-transcripts-2026-09-23.md`. Submit feedback, `write(buf)` stdout, Parsons leave-out, and `todayDayId` behavior remain shipped.

This renewal scores **Week 1 (Days 1–7)** against Section 3.6 with evidence from content audit, unit/schema tests, smoke, and live Day 1 persona transcripts. Full interactive Chromium passes of Days 7/14/30 are still not done; those days are scored from authored content + readiness notes, and called out as could-not-verify where live behavior matters.

No new pedagogy research overturned R1. Boot.dev Week 1–2 drop-off (comparisons / loops / lists) still frames why Days 5–7 carry extra `assign.eq` / `input.str` / branch reps before the Week 2 loop wall.

## Audit results vs Section 1 and Section 3.6

**Implemented and verified (post-R2)**

- CheckpointResult written on Mark day complete for d7/d14/d21/d30 (Learning / Practicing / Solid + review plan).
- `npm test` 15, `tsc -b`, eslint (0 errors), `vite build`, Playwright smoke 1/1, persona Day 1 2/2.
- Week 1 content: every day has hint ladders, ≥1 `isTransfer` exercise, explain-back, from-scratch blanks; Day 6 project; Day 7 checkpoint with explain keyword-rule.

**Week 1 inventory (content audit)**

| Day | Kind | Core min | Transfer | From-scratch blanks | Tagged misconceptions (sample) |
|---|---|---|---|---|---|
| 1 | lesson | 35 | yes (`d1-blank-x`) | yes | `input.str`, `quote.mix`, `indent.decor` |
| 2 | lesson | 40 | yes | yes | `var.box`, `assign.eq`, `assign.direction` |
| 3 | lesson | 42 | yes | yes | `int.div`, `modulo.sign` |
| 4 | lesson | 43 | yes | yes | `input.str`, `str.concat.num` |
| 5 | lesson | 44 | yes | yes | `assign.eq`, `and.or.chain`, `input.str` |
| 6 | project | 45 | yes | yes | `input.str`, `assign.eq`, `quote.mix` |
| 7 | checkpoint | 45 | yes (`d7-x`) | yes | `input.str`, `assign.eq`, `int.div`, … |

All Week 1 cores ≤ 45 minutes. Checkpoint Day 7 stays inside the 30–45 box.

### Section 3.6 — Day 1 (live Chromium + content)

Scores are 0 / 0.5 / 1. Evidence over claims. Maya + Dev transcripts: `docs/qa/persona-transcripts-2026-09-23.md`.

| Rubric row | Score | Evidence |
|---|---|---|
| Diagnose before teaching | 1 | Warm-up first; onboarding placement; Maya wrong choice recorded before Learn |
| Ask before telling | 1 | Hint ladder starts at 0; See predict locks Run; persona flows asked before full reveal |
| Watch the attempt | 1 | ExerciseHost grades choices/code; Submit shows on-exercise verdict |
| Name the wrong idea | **0.5** | Live: Maya `input.str` lands in history + tutor fires catalog copy — **but** on `print("Hi")` MCQ the repair text lectures about `input()`/`int()`, which is catalog-true for the tag and a weak fit for “print asks the user.” A human tutor would name *that* mix-up first. |
| Transfer variant | 1 | `d1-blank-x` reachable in Chromium (Maya/Dev) |
| Adjust tomorrow | **0.5** | SM-2 + Practice Lab due list exist; not live-proven that Day 2 warmup mixes Maya’s `input.str` hit |
| Kind, specific | 1 | “Not yet.” + kind catalog; done-step “did not fall behind”; no streak punishment |
| Unstick | 1 | 3 fails raise hint; ≥4 min + ≥1 fail polls nextPrompt; “I'm stuck” / Just show me (Dev: Level 3 shown) |
| Explain it back | 1 | Recap explain-back + tutor button; Day 7 adds keyword-rule explain (Week 1 exit) |

**Day 1 subtotal: 7.5 / 9** (~5/6 bar ≈ 7.5/9). Structure clears the bar; live naming quality is the soft spot.

### Section 3.6 — Days 2–7 (content + readiness; not full live click-through)

| Day | Composite /9 | Notes |
|---|---|---|
| 2 | 8 | `var.box` (Dev) taught early; transfer + from-scratch present |
| 3 | 8 | Arithmetic traps tagged; transfer present |
| 4 | 8 | `input.str` (Maya) first-class; transfer present |
| 5 | 8.5 | Drop-off prep: `assign.eq`, `and.or.chain`, Parsons |
| 6 | 8 | Project stitches input + branch; transfer present |
| 7 | 8 | Checkpoint pass bar + explain; `assign.eq` / `input.str`; checkpoint model write verified by unit tests, not full UI replay this renewal |

Shared soft spots on 2–7 (hence not 9/9): **Adjust tomorrow** still 0.5 until a cross-day persona proves struggle → next warmup; **Name the wrong idea** held at 1 for *tags* but discounted in the Week average because Day 1 live showed proxy-tag awkwardness may recur.

**Week 1 mean (D1 live + D2–7 content): ~8.0 / 9.**

### Persona success criteria (Week 1 scope)

| Criterion | Maya | Dev |
|---|---|---|
| Asked before answered | Met (Day 1 live) | Met |
| Wrong idea named kindly | Partial — named via catalog; line/context fit imperfect on d1-w1 | N/A on Day 1 held set |
| Transfer required | Met Day 1; Day 7 transfer authored | Met Day 1 |
| Never “fell behind” | Done-step copy met; recap quiet | Same |
| Level 3 available but recorded | n/a | Met (`Just show me (shown)`) |
| Mastery not Solid from hints | n/a | Met (`print.basic:learning`) |
| Aliasing in Trace | Week 2 / Day 14 — **out of Week 1** | Deferred to R4 |

Would a great tutor be embarrassed? **Not by Week 1 structure or coverage.** Mild embarrassment risk remains: misconception IDs used as proxies can pull the *wrong chapter’s* repair paragraph (Maya Day 1). Checkpoint object + E2E smoke from the R2 gap list are no longer the embarrassment.

**Verdict:** Week 1 **passes** the Section 3.6 shipping bar (nothing structurally below ~5/6). Product is **not** done — Renewals 4–7 remain. Do not treat “app opens” or “Week 1 scored” as completion.

## Gap list (ranked)

1. **Misconception repair fit** — When a choice’s `misconceptionId` is a proxy (e.g. `input.str` on a print/input confusion), tutor paste of catalog `beginnerExplanation` can miss the idea the learner actually held. Prefer exercise-local repair lines, or tighter tags.
2. **Cross-day “adjust tomorrow” proof** — Live: struggle on Day N should appear in Day N+1 warmup / Practice Lab. Scheduler exists; persona proof does not.
3. **Persona Days 7 / 14 / 30 full Chromium passes** — Content ready; Pyodide coding click-through + Trace (Dev × Day 14 alias) still open.
4. **Phone-first Maya (320px)** — Not smoke-tested this cycle.
5. **Inline `input()` widget** — Queued inputs work; polished SAB inline prompt still open (carried from R2).
6. **Bundle size** — Main chunk still ~900 kB; code-split day pack.
7. **Day 21 debug starter length** — Still slightly long vs brief (Week 3 / R4–R5).
8. **Reference `conceptId` aliases** — Cheat-sheet ids still drift from day ids.

## Plan changes

- R4: Week 2 pedagogy scores (Days 8–14), with live Dev × Day 14 alias/Trace if feasible; tighten misconception-fit gap #1 on the worst Week 1 offenders if a one-line content fix is clear.
- R5–R6: Weeks 3–4 + checkpoint live bars; R7 is the definition of done for the renewals track.
- Do not add networking, accounts, or a second tutor backend.
- Prefer smallest content/tutor fixes over rebuilds.

## Risks

- Proxy misconception tags → confident but slightly off tutor talk (observed).
- Day 30 combo (~25m inside a 45m core) may overflow for Maya’s 30 min/day — watch in R6/R7.
- First Pyodide load still heavy; Teach-while-loading still the mitigation.
- COI may be absent; both cancel/input paths must stay.

## Checks this renewal relied on

- Content audit Days 1–7; schema unit tests; prior `checkpoint` unit tests; Playwright smoke + `personas-day1`; persona transcripts.
- No code change in this renewal (docs-only). Gaps above are intentional deferrals, not silent passes.
