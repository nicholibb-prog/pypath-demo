# Renewal 1 — Pre-code lock

Date: 2026-09-16

## What I re-researched and what changed

Appendix A was re-checked against current (September 2026) primary and review sources. The mission stands. Two pacing facts were new enough to change the plan; nothing in the Day-30 skill list or checkpoint bars needed to be dropped.

### Top programs (verified)

| Program | Still true | Notes |
|---|---|---|
| Codecademy | Instant in-browser practice; learners finish knowing syntax and then stall on blank-editor work | CourseFacts 2026: "familiarity over depth"; Reddit: answers given too early. Absorb: minute-one coding. Avoid: fill-in as the only mode. |
| DataCamp | Short lessons + Daily Practice (spaced). Fill-in-the-blank still the main complaint ("given 80% of the code") | onlinecourseing 2026; Dreamgrow. Data-only focus is not our path. Absorb: daily spaced practice + sub-skill flags. |
| Boot.dev | Write-from-start; Training Grounds (Aug 2025) schedules topics by struggle + elapsed time | r/learnprogramming: later "concept walls". **2026 drop-off report:** Python ch. 7–9 (comparisons, loops, lists) lose 11.5% / 10.5% / 15%. That is our Week 1–2 danger zone. |
| Python for Everybody | Patient plain English; lecture-first; weak in-browser lab; capstone under-scaffolded | Skill Springer 2026; digital course evaluator. Absorb: analogy-first copy. Avoid: video-length teaching. |
| 100 Days of Code | Daily project habit; still the highest "you built something" score | moonlitemoney 2026; courselegend 2026: at least two days broken on external APIs (Tequila/Nutritionix/Tinder). Burnout around the one-month mark. Absorb: one real artifact per phase. **Never depend on live APIs.** |
| CS50P | Mandatory problem sets, check50-style exact cases, gentle reuse of last week | BSWEN 2026-03-17: "hours on errors that an instructor could have explained in minutes." Psets 4–8 hours — too long for our 30–60 min day. Absorb: 5 ramping exercises + exact failing case. Avoid: silent stuckness. |
| Helsinki MOOC 2026 | You cannot watch your way through; TMC autograde; 25% of each part required | programming-26.mooc.fi. Expects discipline from day one. Absorb: mandatory checks. Soften: kind recovery, never shame. |
| Exercism | Code-quality mentoring after tests pass; not for absolute beginners; volunteer queues measured in days | officebook 2026; Exercism V2 blog. Absorb: idiomatic note *after* correctness, instantly. |
| Real Python | Library, not a tutor | Unchanged. We are a tutor. |

Independent project-test scores (edubracket / Appendix A): Codecademy 78/100, 100 Days 92/100. PyPath's differentiator is **from-scratch ability with retention**, not completion or a project gallery.

### Pedagogy evidence (verified)

- Retrieval + spacing: Dunlosky et al. 2013 (high utility). Interleaving: Sana & Yan 2022.
- Python practice tool (YeckehZaare, Resnick, Ericson, ICER 2019): topic-level SM-2-style scheduling; **+1.04% exam grade per hour**; credit **days practiced**, not items.
- Counting Days RCT (YeckehZaare & Resnick, *npj Science of Learning* 2025): two RCTs; days-counting beats questions-counting, especially for lower-GPA students. **Streak metric = days with practice. Missing a day never resets a "loss."**
- Parsons: Ericson et al. 2017; Haynes & Ericson CHI 2021. Common vs uncommon solutions (2022): the efficiency gain **vanishes** if the block order is an unusual form. **All Parsons use the most common solution shape.**
- PRIMM: Sentance, Waite & Kallia 2019 (~493 students). Predict before Run is mandatory.
- Subgoal labels: Margulieux, Catrambone & Guzdial 2016; 2020 withdrawal/failure drop.
- Faded examples: Renkl, Atkinson & Maier 2000; expertise reversal — fade on success, restore on struggle.
- Misconceptions: Qian & Lehman 2017; progmiscon.org **AssignmentCopiesObject** held by 26/97 surveyed teachers (Chiodini et al. 2025). Batchelder names-and-values: assignment does not copy; we teach this gently Day 2 and hard on Day 11.
- Tutoring: VanLehn 2011 **human d=0.79, step-based ITS d=0.76** vs no tutoring. Ma et al. 2014: ITS ≈ individualized human. Interaction plateau: **step-level** is the bar, not answer-level.

### Runner (verified against current Pyodide docs)

Pyodide stable keyboard-interrupt docs (version 314.0.7 pages, Sep 2026):

- Worker **required** for interrupts.
- `SharedArrayBuffer` + `pyodide.setInterruptBuffer`; write **2** for SIGINT; Pyodide clears to 0.
- `setStdin` handlers must return **synchronously** → `Atomics.wait` on a SAB, or queued-inputs + re-run when COI is absent.
- Both cancel paths required: SAB interrupt **and** terminate+respawn.
- COOP `same-origin` + COEP `require-corp` (or `credentialless`) on the Vite server and preview.

No change to Section 9. Pin Pyodide **0.28.x** (or latest 0.27 if 0.28 wasm layout surprises us at R2) from jsDelivr, cached by the browser, with an honest size warning (~15–30 MB first load).

## Audit results vs Section 1 and Section 3.6

No product UI exists yet. This audit is of the **spec**, not the build.

**Section 1 (Day-30 bar):** Keep the 16 skills. They are measurable (blank editor + tests + keyword-rule explain-backs + transfer variants). CS50P's "write working code, not just recognize syntax" is the same bar. We will **not** add classes/async/frameworks to the required path.

**Checkpoints:** Keep Days 7/14/21/30 as specified. They map cleanly onto Boot.dev's drop-off (comparisons/loops/lists by Day 7–14) and CS50P's "functions + files + debugging" wall (Day 21). Time box each checkpoint to 30–45 minutes by shrinking CS50P-style psets to 4 artifacts, not 4–8 hour projects.

**Section 3.6 rubric:** Nothing ships below 5/6. The tutoring loop, question ladders, transfer variants, and learner model are locked in the schemas below. First scored day is Day 1 at R2.

Would a great human tutor be embarrassed? Not by the spec. The risk is **thin content** and **generic feedback**. R1 action: misconception catalog ≥ 40 with beginner-English repair copy, and a content schema that *forces* ladders, transfer variants, and tags.

## Gap list (ranked)

1. **No application yet** — empty repo (only Cursor settings). Highest priority: vertical slice.
2. **Week 1–2 drop-off** — extra faded reps on `==` vs `=`, loop exit, list indexing/aliasing. Not optional.
3. **Stuckness** — CS50P failure mode. After ~4 minutes or 3 failed runs, offer the next hint *proactively*. Must be in the lesson shell, not copy-only.
4. **Parsons quality** — common-form solutions only; 2-D indent; 1–2 distractors tagged to misconception IDs.
5. **API rot** — simulated local JSON only; teach "what an API is and is not" without `fetch`.
6. **Runner honesty** — both interrupt paths, both `input()` paths, fallback UI. Blocker for R2.
7. **Catalog completeness** — seed had 26; v1 now 45 (see `src/content/misconceptions.ts`).
8. **Offline fonts** — system font stack; no Google Fonts in the core path.

## Plan changes

1. Extra scaffolding on Days 5–12 (comparisons, loops, lists) — more completion → Parsons → blank-editor, not more lecture.
2. Checkpoint artifacts stay four items; none may exceed the day's minute budget even if CS50P equivalents take hours.
3. Practice Lab "Weak spots" copies DataCamp skill flags + Boot.dev Training Grounds weighting, without XP shops.
4. File ownership and schemas locked (this document + `docs/handoffs/000-roster-and-ownership.md`).
5. Stack: React 18, TypeScript strict, Vite 6, Tailwind 3, CodeMirror 6, Zod, Vitest, Playwright. No backend.

## Risks

| Risk | Mitigation |
|---|---|
| Pyodide first-load on slow links | Teach while loading; honest progress; cache; fallback for precomputed items |
| SAB / COI missing (some browsers, file://) | Queued `input()` + worker terminate cancel; same copy either path |
| 30 days of thin content | Schema rejects days missing ladder, transfer, misconception tags, blank-editor task (Week 2+) |
| Time budget overflow | Each day `estimatedMinutes.core` ≤ 45; checkpoint tasks are short; Level Up is optional |
| IndexedDB quota | localStorage fallback + export/import + clear error, never silent loss |
| Merge into grok bot later | Four interfaces only; JSON content + JSON learner model |

## Locked artifacts

- Content schema: `src/content/schema.ts`
- Learner model: `src/interfaces/learner.ts`
- Misconception catalog v1 (45): `src/content/misconceptions.ts`
- Roster + file ownership: `docs/handoffs/000-roster-and-ownership.md`
- Personas: `docs/personas.md`
- Integration interfaces: `docs/integration.md`
