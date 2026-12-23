# BATTERY-E2E-CORE — PyPath STUDY (QA)

**Repo:** `nicholibb-prog/pypath` (STUDY build, not SaaS)  
**Date (UTC):** 2026-10-05  
**Agent:** Cloud QA — CORE E2E cluster  
**Baseline:** the tables below are the first ×5 pass, before the fixes in this branch. The outcome is in [After](#after-this-branch).  
**Playwright `baseURL`:** `http://127.0.0.1:4173` (per `playwright.config.ts`)  
**Server:** Playwright `webServer` is `npm run build && npm run preview` on `127.0.0.1:4173`  
**Host binding:** `127.0.0.1` only (no `0.0.0.0`)

## Commands

Per-suite battery (×5 each):

```bash
npx playwright test e2e/<file>.spec.ts --reporter=list
```

Full suite (once):

```bash
npm run e2e -- --reporter=list
```

## Environment

| Item | Value |
|------|--------|
| Node | 20.x (engine `^18 \|\| ^20 \|\| >=22`) |
| Playwright | `@playwright/test` ^1.51.1, Chromium 153 |
| Build | `npm run build` succeeded |
| Pyodide CDN | `https://cdn.jsdelivr.net/pyodide/` reachable (HTTP 200) |
| COOP/COEP | `crossOriginIsolated: true`, `SharedArrayBuffer` available on preview |

## Per-suite ×5 results (exit codes)

| Suite | Run 1 | Run 2 | Run 3 | Run 4 | Run 5 | Pass rate |
|-------|-------|-------|-------|-------|-------|-----------|
| `smoke.spec.ts` | 0 (2s) | 0 (2s) | 0 (2s) | 0 (2s) | 0 (2s) | **5/5** |
| `critical-flows.spec.ts` | 0 (3s) | 0 (3s) | 0 (2s) | 0 (3s) | 0 (2s) | **5/5** |
| `feature-surface.spec.ts` | 1 (3s) | 1 (2s) | 1 (2s) | 1 (2s) | 1 (2s) | **0/5** |
| `persistence-trust.spec.ts` | 0 (2s) | 0 (3s) | 0 (2s) | 0 (2s) | 0 (2s) | **5/5** |
| `security-csp.spec.ts` | 1 (182s) | 1 (181s) | 1 (181s) | 1 (182s) | 1 (181s) | **0/5** |
| `acceptance-journey.spec.ts` | 1 (183s) | 1 (183s) | 1 (183s) | 1 (182s) | 1 (183s) | **0/5** |

**Battery wall time:** ~31 minutes (sequential ×5).  
**Raw logs:** `e2e-battery-logs/` (local only, not committed).

## Full `npm run e2e` (once)

| Metric | Value |
|--------|--------|
| Duration | **494 s (~8.2 min)** |
| Playwright exit | **1** (19 failed, 26 passed, 6 did not run) |
| CORE files in full run | Same failures as battery for `feature-surface`, `security-csp`, `acceptance-journey`; other CORE files passed |

Failures outside CORE (informational): `learner-stress`, `pace-transfer`, `personas-*`, etc. — largely the same Pyodide-timeout and strict-locator themes.

---

## Severity rubric (this run)

| Level | Meaning |
|-------|---------|
| **P0** | Ship blocker: data loss, security bypass, app unusable |
| **P1** | Core learner path broken or untrusted |
| **P2** | Important but secondary; clear test/harness gap |
| **P3** | Minor; deterministic test maintenance |

---

## Findings (CORE only)

### P1 — Pyodide cold start exceeds E2E waits; code-run assertions never complete

**Suites:** `security-csp.spec.ts`, `acceptance-journey.spec.ts` (primary journey + dependent cases)

**Symptom**

- `security-csp`: `Test timeout of 180000ms` while clicking disabled **Next drill**; never reaches enabled **Run** (`runBtn` wait 120s insufficient).
- `acceptance-journey` / *day 1 through a later day*: after **Show me** + **Submit** on “Your first blank editor”, verdict stays **“Python isn't ready. Python is still starting…”** for 180s; expected **“Your code matched the hidden tests.”** never appears.
- Ad-hoc probe (removed after QA): on `/practice`, **Run** became enabled after **~240s** with `crossOriginIsolated: true` — i.e. runtime works but slower than test budgets.

**Root cause (clear)**

- First-load Pyodide download/compile in this environment takes **>3 minutes**.
- Tests cap waits at **120–180s** and do not wait for **Run** enabled before submitting code exercises (or retry Submit after boot).

**Product vs test**

- Preview headers/CSP/COOP look correct; CDN reachable. Not a CSP allowlist bug in the passing CSP meta-test.
- Learner-facing risk on very slow networks: long “Starting Python…” (UX), but not classified P0 without evidence of permanent failure.

**Action taken:** **Report only** (no product change). Recommended follow-up: raise Pyodide-ready waits in CORE specs (e.g. 300s+), wait for `Run` enabled before graded Submit, optionally serialize Pyodide-heavy suites in CI.

---

### P2 — `savedInterests` reads legacy localStorage shape

**Suite:** `acceptance-journey.spec.ts` → *export JSON round-trips through import*

**Symptom:** `expect.poll(() => savedInterests(page)).toContain("games")` — received `[]` after checking **games** on Settings.

**Root cause (clear):** `savedInterests` parses `localStorage["pypath.learner.v1"]` as `{ profile: … }`, but persistence uses the **`pypath-storage` envelope** (`model` nested under `kind: "pypath-storage"`). UI save likely works; the test helper is stale.

**Action taken:** **Report only** (test harness fix: decode envelope before reading `profile.interests`).

---

### P2 — Offline Pyodide test does not see blocked CDN

**Suite:** `acceptance-journey.spec.ts` → *when Pyodide cannot start…*

**Symptom:** Expected `/Run is unavailable in this browser/i` within 30s; not shown (Pyodide still booting or route abort too late vs parallel warm).

**Root cause:** Unclear in single-worker battery; likely **race with Pyodide init** or **cached worker** after abort. Not treated as product P0.

**Action taken:** **Report only.**

---

### P3 — Playwright strict-mode duplicate text (a11y)

**Suite:** `feature-surface.spec.ts` → *every primary surface and lesson chrome still renders*

**Symptom:** `getByText('Week 1 tools')` matches **2** nodes (`<p>` + `.sr-only` in roadmap link).

**Root cause (clear):** Extra screen-reader copy duplicates visible labels; locator should be narrowed (e.g. `exact: true` + `.first()`, or role-scoped).

**Action taken:** **Report only** (test-only fix).

---

## CORE summary

| Suite | Status | Highest severity |
|-------|--------|------------------|
| smoke | ✅ Stable | — |
| critical-flows | ✅ Stable | — |
| persistence-trust | ✅ Stable | — |
| feature-surface | ❌ 0/5 | P3 |
| security-csp | ❌ 0/5 | P1 (timing/harness) |
| acceptance-journey | ❌ 0/5 | P1 (+ P2/P2 on other tests) |

**P0:** None observed.  
**P1 fixes applied:** None (timeouts/harness; root cause documented).  
**P2/P3 fixes applied:** None (per scope: P0/P1 product fixes only when unambiguous).

---

## Reproduce locally

```bash
npm ci && npm run build
npx playwright test e2e/smoke.spec.ts --reporter=list
# … repeat for each CORE file ×5 …
npm run e2e -- --reporter=list
```

Ensure nothing else binds `127.0.0.1:4173`. First Pyodide load may take several minutes on a cold cache.

---

## After (this branch)

Re-ran on 2026-10-05 against preview `http://127.0.0.1:4173` with a warm jsDelivr cache. `npm test`: **64 files, 342 tests, passed**.

### CORE ×3 (was 0/5 each)

| Suite | Run 1 | Run 2 | Run 3 | Pass rate |
|-------|-------|-------|-------|-----------|
| `feature-surface.spec.ts` | 0 (3s) | 0 (3s) | 0 (2s) | **3/3** |
| `security-csp.spec.ts` | 0 (3s) | 0 (3s) | 0 (4s) | **3/3** |
| `acceptance-journey.spec.ts` | 0 (6s) | 0 (6s) | 0 (7s) | **3/3** |

### Full `npm run e2e` (once)

| Metric | Before | After |
|--------|--------|--------|
| Duration | 494 s | **29.1 s** |
| Result | exit 1 — 19 failed, 26 passed, 6 did not run | **exit 0 — 51 passed** |

The fast times are a warm CDN cache on this VM. They are not evidence that a cold Windows load is quick. Pyodide-heavy projects still use a 720s timeout and wait on `data-python-status`, not a fixed sleep. Playwright’s webServer command is `npm run build && npm run preview` on `127.0.0.1:4173`, so a clean checkout does not preview a missing `dist`. A later full run with that command was **exit 0, 51 passed, 32.0s**. The persona 0/5 specs are recorded in `BATTERY-E2E-PERSONA.md`. This branch supersedes PR #31 and PR #33.

### What changed

**Submit before Python is ready (product).** A Submit while the runtime is still starting used to record a “still starting” verdict and stop. The check is now queued and runs when Run becomes ready, or it explains that the run was not graded if Python cannot start. Unit coverage is in `ExerciseHost.test.tsx`.

**Next drill (harness, confirmed in the product).** The page-level Next drill button is disabled only on the last of the 12 drills. The old CSP loop clicked Next while the code editor was still behind lazy load, walked past the runnable drill, and then waited forever on the disabled last button. The spec now clicks only an enabled “Next drill” and stops when `[data-python-status]` is on the page.

**Show me / Next challenge (product + harness).** See the persona verdicts below. Push still keeps Show me closed until two hints are open, and that sentence is on the page. Hint level used to live on the whole lesson, so the next exercise opened with Show me already closed. Hints are now local to the open exercise and reset when the challenge, lesson step, or drill changes.

**Storage envelope (harness).** `savedInterests` and the persona readers unwrap `{ kind: "pypath-storage", model }`.

**Offline Pyodide (harness).** There is no service worker. `page.route` does not see the module worker, so the spec installs `context.route` on `https://cdn.jsdelivr.net/**` before navigation. “Run is unavailable in this browser” is asserted on the runnable blank editor, not on the completion exercise, which has no Run banner.

**Week 1 tools (harness).** The locator is the visible `p.font-medium`, not the screen-reader suffix on the roadmap link.

**Pyodide origin.** Every cold start loads Pyodide 0.27.7 from `https://cdn.jsdelivr.net/pyodide/v0.27.7/full/` (about 13.8 MB: wasm, stdlib zip, asm, lockfile, and the module). Hosting that tree under `public/` is feasible without loosening CSP, because `'self'` is already allowed. This branch does not vendor the blob.

### Persona verdicts (PR #33 triage)

**(3) Next challenge after Show me + Submit — not a permanent dead-end.** Reproduced on Day 1 Try in both paces, with Python already ready.

The page-level **Next challenge** button is enabled only after a passing submit for that exercise (`exerciseCompletedOnDay`). Show me fills an answer; it does not skip the pass bar. After the pass, Submit’s label becomes “Next challenge” and the page button enables too.

- **Calm:** Show me is enabled immediately. Show me + Submit on the completion and on the Parsons challenge enabled Next on the next paint.
- **Push:** Show me starts disabled. The visible line is “Show me stays closed until two hints are open.” Two Hint clicks, then Show me, then Submit, enable Next. The same gate applies again on the blank editor, at Hint 0/3, because the hint no longer leaks from the previous challenge.
- **Last challenge:** the forward control is **Make it yours**, disabled until that challenge passes. There is no Next challenge button. Submit, Hint, and (when the pace allows it) Show me stay enabled, so the learner still has a way forward.

The real product bug was the shared hint: after Show me, the next exercise inherited hint level 3, Show me stayed disabled, and the copy still told the learner to open two hints. Submit was still enabled, so it was not a silent lock, but the hinted recovery could not be followed. That reset is the product fix.

**(4) Mobile font — already 12px. Spec was stale.** At a 320px viewport the Settings link in “Primary mobile” computed to **12px** (`text-xs` on a 16px root). The spec expected the old 10px. `text-[10px]` is not in the layout, and the a11y unit test forbids it. The assertion now expects 12px. The link’s box starts past x=320 because the tab bar scrolls sideways inside itself; the page does not.
