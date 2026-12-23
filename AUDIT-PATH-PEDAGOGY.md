# AUDIT-PATH-PEDAGOGY.md

**Scope**: PyPath study QA (local app only, no SaaS).  
**Auditor**: Cloud Agent — manual/code path audit + SkipAhead  
**Date**: 2026-10-05  
**Branch**: `cursor/audit-path-pedagogy-d3db`  
**All 330 pre-existing tests pass before and after fixes.**

---

## 1. SkipAhead Code Path Trace

### Files examined
- `src/components/SkipAhead.tsx`
- `src/learner/path.ts` — `skipToDay`, `completeDay`, `pathSnapshot`
- `src/pages/Today.tsx`, `src/pages/Settings.tsx`
- `src/pages/skip-ahead.test.tsx`

### Confirmed behaviours

| Claim | Status | Evidence |
|---|---|---|
| Lesson-complete cannot jump frontier | **CONFIRMED** | `completeDay` (path.ts:273) returns the unchanged model when `dayId > snap.focusDayId` |
| SkipAhead never moves frontier backward | **CONFIRMED** | `skipToDay` (path.ts:244) returns early when `startDayId <= snap.focusDayId` |
| SkipAhead never fires when path is complete | **CONFIRMED** | `skipToDay` checks `snap.pathComplete`; UI disables via `blocked` guard (SkipAhead.tsx:29) |
| **Today** surface exists | **CONFIRMED** | `Today.tsx:117` — `<SkipAhead heading="Already finished earlier days?" whenDone="hide" framed />` |
| **Settings** surface exists | **CONFIRMED** | `Settings.tsx:170` — `<SkipAhead heading="Continue from a later day" whenDone="note" anchor="continue-from-day" />` |
| `whenDone="hide"` removes the control once path finishes | **CONFIRMED** | `SkipAhead.tsx:29-30` |
| `whenDone="note"` renders a status message instead of the control | **CONFIRMED** | `SkipAhead.tsx:57-64` |
| User confirmation required before any change | **CONFIRMED** | `window.confirm(…)` at `SkipAhead.tsx:40-47` |
| Mastery/checkpoints/XP survive a skip | **CONFIRMED** | `skipToDay` only updates `path.focusDayId` and `path.completedDayIds`; `model.concepts`, `model.streak`, `model.history` are untouched |

### Flow diagram

```
SkipAhead UI
  input[type=number]  min=focusDayId+1, max=30
  button disabled unless parsed > snap.focusDayId
  ↓ apply()
  window.confirm()
  ↓ confirmed
  patchModel(m => skipToDay(m, parsed))
    skipToDay()
      guard: pathComplete || startDayId <= focusDayId  → no-op
      normalizePath()  → sets path.focusDayId = startDayId
      completedDayIds filled [1 … startDayId-1]
      mastery/history unchanged
```

No P0/P1 issues in SkipAhead or `skipToDay`/`completeDay`.

---

## 2. Route Map (React Router)

Source: `src/App.tsx`

| Path | Component | Notes |
|---|---|---|
| `/onboarding` | `OnboardingPage` | Outside `<Layout>`, no nav chrome |
| `/` | redirect | → `/today` if onboarded; → `/onboarding` otherwise |
| `/today` | `TodayPage` | Primary entry point; shows SkipAhead |
| `/learn/:dayId` | `LessonPage` | `dayId` is a numeric string 1–30 |
| `/roadmap` | `RoadmapPage` | 30-day grid overview |
| `/practice` | `PracticePage` | Due-concept drill loop |
| `/projects` | `ProjectsPage` | Weekly project files |
| `/progress` | `ProgressPage` | Mastery + checkpoint summary |
| `/reference` | `ReferencePage` | Searchable concept cards |
| `/settings` | `SettingsPage` | Theme, a11y, pace, data, SkipAhead |
| `*` | redirect | → `/` (catch-all) |

All routes inside `<Layout>` share the skip-link, primary nav, and mobile tab bar.  
`<Layout>` redirects to `/onboarding` if `model.current.onboardingComplete` is falsy.

---

## 3. Persistence Keys

### IndexedDB

| Database | Object store | Key name | Content |
|---|---|---|---|
| `pypath` | `kv` | `learner.v1` | Full learner model (JSON envelope with FNV-1a checksum) |
| `pypath` | `kv` | `learner.v1.savedAt` | ISO-8601 timestamp of last successful write |
| `pypath` | `kv` | `learner.backup` | Pre-import/reset snapshot (raw JSON) |
| `pypath` | `kv` | `learner.quarantine` | Array of unreadable records, max 3, capped at 100 kB each |

### localStorage (prefix `pypath.`)

| Full key | Content |
|---|---|
| `pypath.learner.v1` | Mirror of the IDB model (same envelope format) |
| `pypath.learner.v1.savedAt` | Mirror of the IDB timestamp |
| `pypath.learner.backup` | Mirror of the IDB backup |
| `pypath.learner.quarantine` | Mirror of the IDB quarantine |
| `pypath.onboarding.draft.v1` | In-progress onboarding form state; cleared on `resetAll()` |

### Storage strategy

Primary store is IndexedDB (`idbBackend`). localStorage is a real-time mirror (`LocalStorageByteStore`). On load, the more recently stamped intact snapshot wins (`IndexedLearnerStore.choose`). A corrupt slot is quarantined; a missing slot is silently repaired from the other. The envelope format (kind `pypath-storage`, version 1) includes a FNV-1a 32-bit checksum over the model JSON.

**No learner data was read or included in this report.**

---

## 4. Pedagogy Spot-Check

Criteria applied:
- **Misconception tags**: every distractor has a `misconceptionId` pointing to a real entry and, for focus days, a non-empty `whyWrong ≥ 24 chars` distinct from the choice text.
- **Transfer**: each day has at least one `isTransfer: true` exercise in `try`.
- **levelUp**: present and marked optional.
- **Reference drift**: reference card `dayId` matches the day the concept is first taught.

### Day 1 — "The computer talks back"

| Check | Result |
|---|---|
| Misconception tags (warmup, see, try, recap) | PASS — `print.as.input`, `print.as.file`, `print.newline`, `str.quotes.optional`, `quote.visible`, `exec.order` all present and registered |
| `whyWrong` on distractors | PASS — all non-correct choices ≥ 24 chars, text differs from choice |
| Transfer exercise | PASS — `d1-blank-x` (`isTransfer: true`, `transferOf: "d1-blank"`) |
| levelUp | PASS — `d1-lu` (blank, `print.sep.concat`) |
| Reference drift | PASS — `r-print` and `r-str` both at `dayId: 1` |

### Day 2 — "Names that point"

| Check | Result |
|---|---|
| Misconception tags | PASS — `print.newline`, `assign.direction`, `assign.eq`, `assign.rebind`, `print.follows.name`, `var.box` |
| `whyWrong` on distractors | PASS |
| Transfer | PASS — `d2-x` (`isTransfer: true`, `transferOf: "d2-blank"`) |
| levelUp | PASS — `d2-lu` (predict, `var.box`) |
| Reference drift | PASS — `r-var` and `r-assign` at `dayId: 2` |

### Day 3 — "Numbers that compute"

| Check | Result |
|---|---|
| Misconception tags | PASS — `int.div`, `modulo.sign`, `var.box` registered |
| **`whyWrong` on d3-w1 choices b and c** | **FAIL (P2)** — choices `"n"` and `"print(n)"` carry `misconceptionId: "var.box"` but no `whyWrong`. Generic fallback `"That output is not what Python does."` fires instead of an explanation about names showing their values |
| Transfer | PASS — `d3-x` (`isTransfer: true`, `transferOf: "d3-blank"`) |
| levelUp | PASS — `d3-lu` (predict, `int.div`, negative floor division) |
| Reference drift | PASS — `r-div` and `r-mod` both at `dayId: 3` |

### Day 14 — "Checkpoint: lists, loops, dicts"

| Check | Result |
|---|---|
| Misconception tags | PASS — `range.inclusive`, `list.alias`, `dict.lookup`, `assign.eq`, `dict.order.index`, `list.mutate.iter`, `offby.len`, `loop.body.print`, `while.exit`, `slice.end.exclusive`, `func.print.return` |
| `whyWrong` on distractors | PASS (not a FOCUS_DAY but checked manually) |
| Transfer | PASS — `d14-x` (kennel nights, `isTransfer: true`, `transferOf: "d14-prog"`) |
| levelUp | PASS — `d14-lu` (explain, `list.alias`, keyword rule `["arrow","object","copy()"]`) |
| Reference drift | PASS — `r-list` at `dayId: 10`, `r-dict` at `dayId: 12`, `r-for` at `dayId: 8` |

### Day 28 — "Capstone BUILD: Trail Journal"

| Check | Result |
|---|---|
| Misconception tags (general) | PASS — all referenced IDs exist in `MISCONCEPTION_BY_ID` |
| **d28-c1 predict code** | **FAIL (P1) — FIXED** — see §5 P1-A |
| **d28-c1 misconception tags on distractors** | **FAIL (P1) — FIXED** — see §5 P1-B |
| Transfer | PASS — `d28-x` (cafe cups, `isTransfer: true`, `transferOf: "d28-blank"`) |
| levelUp | PASS — `d28-parsons` + `d28-lu` (class Trip, optional) |
| Reference drift | PASS — `r-fun` at `dayId: 15`, `r-dict` at `dayId: 12` |

---

## 5. Findings by Severity

### P0 — Critical (blocking, system incorrect)

**None.**

---

### P1 — High (pedagogic correctness; code fix applied)

#### P1-A · Day 28 masteryCheck `d28-c1`: predict code trivially reveals the answer

**File**: `src/content/days/day-28.ts`, exercise `d28-c1`

**Before**: `predict.code` was `print("oslo")`. The answer ("oslo") is directly visible in the code; the learner never needs to reason about `longest_name` logic. This defeats the mastery-check gate.

**After**: `predict.code` is the actual `longest_name` body expanded inline:
```python
trips = [{"name": "oslo", "miles": 4}, {"name": "lis", "miles": 2}]
best = trips[0]
for t in trips:
    if t["miles"] > best["miles"]:
        best = t
print(best["name"])
```
The learner must trace the `>` comparison and `best` replacement to predict `oslo`.

---

#### P1-B · Day 28 masteryCheck `d28-c1`: distractor misconception tags mismapped

**File**: `src/content/days/day-28.ts`, exercise `d28-c1`, choices `b` and `c`

**Before**: Both `"lis"` and `"6"` were tagged `misconceptionId: "func.print.return"`. The repair for `func.print.return` explains "print shows a value and gives back None; return hands the value to the caller." That repair is irrelevant when the learner confuses which trip wins the comparison (`"lis"`) or confuses `longest_name` with `total_miles` (`"6"`). The tutor fires an off-topic repair message.

**After**: `misconceptionId` removed from both distractors; each has a precise `whyWrong`:
- `"lis"`: `"The loop keeps best when the next miles is strictly greater. oslo has 4 miles and lis has 2, so oslo stays in best from the first comparison."`
- `"6"`: `"6 is the total from total_miles, not a name. longest_name returns the name string of the trip with the highest miles count."`

All 330 tests pass after both fixes.

---

### P2 — Medium (noticeable gap; documented, no code fix per scope)

#### P2-A · Day 3 warmup `d3-w1`: distractor choices missing `whyWrong`

**File**: `src/content/days/day-03.ts`, exercise `d3-w1` (warmup "Yesterday's name")

Choices `b` (`"n"`) and `c` (`"print(n)"`) carry `misconceptionId: "var.box"` but no `whyWrong`. When the learner selects them, `gradeNonCode` (grade.ts:59-63) falls back to the generic string `"That output is not what Python does."` The tutor fires the `var.box` repair, but the inline verdict text gives no hint. Since day 3 is not in `FOCUS_DAYS`, the existing pedagogy test does not catch this.

**Suggested fix**: Add `whyWrong: "print(n) shows the value n points at, not the letter n. The name n points at 4, so the output is 4."` to both choices.

---

#### P2-B · `ExerciseHost` Parsons preview `<pre>` not `aria-hidden`

**File**: `src/components/ExerciseHost.tsx`, line 500

```tsx
<pre className="muted mt-2 text-xs">{parsonsPreview}</pre>
```

This block renders the assembled Parsons code as a plain text preview for sighted confirmation. Screen readers announce it after already narrating each interactive block item, causing duplicate reading. It carries no accessible name and provides no additional information for AT users.

**Suggested fix**: Add `aria-hidden="true"` to this `<pre>` element.

---

### P3 — Low (polish; documented only)

#### P3-A · Reference cards `r-tuple` and `r-set` point to `dayId: 23` without a dedicated day

**File**: `src/content/reference.ts`

Both entries note "No dedicated day yet" in their summaries but use `dayId: 23, conceptId: "nest.list"`. Any tooling that filters reference cards by the day currently being studied will surface tuple/set on day 23, which may surprise learners. Low risk; the text is self-disclosing.

#### P3-B · Multiple concurrent `aria-live` regions in `ExerciseHost`

**File**: `src/components/ExerciseHost.tsx`

Three `aria-live="polite"` regions (hint list `<ol>`, verdict `<p>`, output panel `<div>`) can update in rapid succession (e.g., Run completes and verdict fires simultaneously). Some screen readers queue all announcements; others drop earlier ones. No functional breakage, but fast runners may miss a verdict announcement.

#### P3-C · `<button>Stop</button>` has no accessible description of scope

**File**: `src/components/ExerciseHost.tsx`, line ~557

The "Stop" button cancels the running Python process but has no `aria-label` or `aria-description` indicating what it stops. Users navigating by keyboard or AT hear only "Stop, button." Consider `aria-label="Stop Python run"` or wrapping with a `<span className="sr-only">Python run</span>` suffix.

#### P3-D · SkipAhead `anchor` prop creates a hash target with no inbound skip link

**File**: `src/pages/Settings.tsx:170` (`anchor="continue-from-day"`)

The `<section id="continue-from-day">` is reachable via `#continue-from-day` in the URL but no skip link or in-page anchor button points to it. Deep-linking works; discoverability via keyboard navigation is not affected since the section is linearly ordered. Low priority.

---

## 6. a11y Static Audit

### SkipAhead component (`src/components/SkipAhead.tsx`)

| Feature | Status | Detail |
|---|---|---|
| Section has accessible name | PASS | `aria-labelledby={titleId}` → `<h2>` |
| Input implicitly labeled | PASS | `<label>` wraps "Continue from day" text and `<input>` |
| Input help text linked | PASS | `aria-describedby={helpId}` → instruction paragraph |
| `min`/`max` attributes on number input | PASS | `min={snap.focusDayId + 1}` `max={30}` |
| Button disabled when input invalid | PASS | `disabled={!ready}` |
| Minimum touch target on button | PASS | `min-h-11` (≥ 44 px) |
| Status message live region | PASS | `role="status"` + `aria-live="polite"` |
| Confirm dialog accessible | PASS | `window.confirm()` — native browser dialog, announced by all AT |
| Blocked state message | PASS | Replaced by `<p>` with explanatory text; `<section>` still labelled |

No P0/P1 a11y issues in SkipAhead.

### `ExerciseHost` lesson primitive (`src/components/ExerciseHost.tsx`)

| Feature | Status | Detail |
|---|---|---|
| MCQ/predict choices in `<fieldset>` | PASS | `<legend className="sr-only">{ex.title} choices</legend>` |
| Parsons move-up/down buttons named | PASS | `<span className="sr-only">Move up: {b.text}</span>` |
| Parsons leave-out / put-back buttons named | PASS | `<span className="sr-only">: {b.text}</span>` suffix |
| Verdict live region | PASS | `role="status"` + `aria-live="polite"` |
| Hint list live region | PASS | `aria-live="polite"` on `<ol>` |
| Output panel live region | PASS | `aria-live="polite"` on output `<div>` |
| Code-to-predict block focusable + named | PASS | `tabIndex={0}` + `aria-label="Code to predict"` |
| Trace code block named | PASS | `aria-label="Code to trace"` |
| Explain textarea named | PASS | `aria-label="Explain in your own words"` |
| Trace final-value inputs labeled | PASS | Wrapped in `<label>Final {name}</label>` |
| Inline input for `input()` labeled | PASS | `<label>` wraps prompt text and `<input>` |
| **Parsons preview `<pre>` not `aria-hidden`** | **FAIL (P2)** | See §5 P2-B |
| Stop button lacks scope description | FAIL (P3) | See §5 P3-C |

---

## 7. Test Coverage Note

The existing pedagogy test suite (`src/content/pedagogy.test.ts`) checks `FOCUS_DAYS = [1, 2, 4, 5, 8, 11, 15]` for `whyWrong` completeness and hint uniqueness. Days 3, 14, and 28 fall outside this set. P2-A (day 3 missing `whyWrong`) and the now-fixed P1-A/P1-B (day 28 masteryCheck) were not caught by automated tests.

Consider expanding `FOCUS_DAYS` to include capstone/checkpoint days (e.g., 7, 14, 21, 28) or adding a dedicated check for `masteryCheck` exercises across all days.
