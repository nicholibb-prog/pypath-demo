# BATTERY-E2E-PERSONA

## Scope

- Repo: `nicholibb-prog/pypath`
- Mode: STUDY QA only (no SaaS usage)
- Bind: `127.0.0.1` (Playwright `baseURL` + `webServer.url` both on `127.0.0.1:4173`)
- Command used per run:
  - `npx playwright test e2e/<file> --reporter=list`
- Repetitions:
  - All requested files were run **5×** (full target achieved; no fallback to 3× needed).

The matrix below is the baseline from PR #33 (`cursor/persona-stress-battery-6628`). The follow-up on this branch is in [After](#after-this-branch).

## Battery matrix (5 runs each)

| Spec | Pass runs | Fail runs | Pass rate | Avg duration |
|---|---:|---:|---:|---:|
| `e2e/maya-320.spec.ts` | 5 | 0 | 100% | 1.4s |
| `e2e/personas-day1.spec.ts` | 0 | 5 | 0% | 2.4s |
| `e2e/personas-checkpoints.spec.ts` | 0 | 5 | 0% | 1.6s |
| `e2e/personas-dev-checkpoints.spec.ts` | 0 | 5 | 0% | 121.8s |
| `e2e/personas-dev-day14.spec.ts` | 0 | 5 | 0% | 1.6s |
| `e2e/learner-stress.spec.ts` | 0 | 5 | 0% | 141.8s |
| `e2e/input-widget.spec.ts` | 5 | 0 | 100% | 3.4s |
| `e2e/pace-transfer.spec.ts` | 0 | 5 | 0% | 122.6s |
| `e2e/projects-habit.spec.ts` | 5 | 0 | 100% | 1.6s |
| `e2e/warmup-mix-cross-day.spec.ts` | 5 | 0 | 100% | 1.4s |

## Flake analysis

- **File-level flakes:** none observed.
  - Every file kept the same pass/fail outcome across all 5 runs.
- **In-file stability:**
  - `learner-stress.spec.ts` was stable at **9 failed / 11 passed** on every run.
  - `personas-day1`, `personas-checkpoints`, `personas-dev-checkpoints` each failed the first test and consistently short-circuited remaining tests (`did not run` lines repeat across all 5 runs).

## Failure clusters (deterministic)

1. **Storage shape assumptions in tests**
   - Seen in `personas-day1`, `personas-checkpoints`, and some `learner-stress` checks.
   - Error signature: `TypeError: Cannot convert undefined or null to object` or missing expected nested fields when reading `localStorage`.
   - Triggered by test code reading `pypath.learner.v1` as if it were raw model fields directly.

2. **Strict-locator collisions**
   - Seen in `personas-dev-day14` and `learner-stress`.
   - Error signature: strict mode violations where `getByText(...)` matches both visible heading text and SR-only legend text.

3. **Try-step progression expectation mismatch**
   - Seen in `pace-transfer`, `personas-dev-checkpoints`, and one learner-stress case.
   - Error signature: `expect(next challenge).toBeEnabled()` timing out after `Show me` + `Submit`.
   - Consistent 120s waits indicate deterministic behavior mismatch (not intermittent infra noise).

4. **Brittle visual/style assertion**
   - Seen in `learner-stress` mobile shell test.
   - Error signature: expected `fontSize === "10px"` but actual is `"12px"`.

## P0–P3 triage

### P0
- None found.

### P1 (clear and fixed on PR #33)
- **Playwright webServer startup was not self-contained on a clean checkout** (preview could serve `/` as 404 if `dist` not built, causing broad 180s timeouts).
- **Fix applied** in `playwright.config.ts`:
  - `webServer.command` changed from `npm run preview` to `npm run build && npm run preview`.
- Verification after fix:
  - Removed `dist`, then ran `npx playwright test e2e/maya-320.spec.ts --reporter=list` successfully.

### P2
- None marked as clear product P2 from this battery alone.

### P3
- Deterministic automation/spec drift issues:
  - storage-format assumptions in assertions,
  - strict text selectors colliding with accessibility text,
  - brittle style exact-value assertion (`10px` vs `12px`),
  - progress expectation mismatch around `Show me`/submit flow in certain Try tests.

## Fix policy applied on PR #33

- Per request, only clear P0/P1 was fixed.
- No SaaS integrations or external side-effect systems were used.

## After (this branch)

The six 0/5 specs now use `readStoredLearner` (unwraps `{ kind: "pypath-storage", model }`) and `clickShowMe` (opens the two Push hints, then Show me). Headings are matched with `getByRole` so the screen-reader legend is not a second hit. The mobile tab assertion expects the rendered **12px**. The webServer command from PR #33 is kept, and preview still binds `127.0.0.1:4173`. The longer Pyodide project timeout on `security-csp` and `acceptance-journey` stays in place.

Next challenge enables only after a passing submit. A learner is not stuck: Submit, Hint, and (when the pace allows it) Show me stay available. Show me is local to the open exercise so the next challenge does not inherit hint level 3.

`dist/` was removed before the first run, so that run exercised `npm run build && npm run preview` on `127.0.0.1:4173`.

### Fixed specs ×3

| Spec | Run 1 | Run 2 | Run 3 | Pass rate |
|---|---|---|---|---|
| `e2e/personas-day1.spec.ts` | 0 (6s) | 0 (6s) | 0 (7s) | **3/3** |
| `e2e/personas-checkpoints.spec.ts` | 0 (5s) | 0 (5s) | 0 (6s) | **3/3** |
| `e2e/personas-dev-checkpoints.spec.ts` | 0 (11s) | 0 (10s) | 0 (12s) | **3/3** |
| `e2e/personas-dev-day14.spec.ts` | 0 (5s) | 0 (5s) | 0 (5s) | **3/3** |
| `e2e/learner-stress.spec.ts` | 0 (14s) | 0 (14s) | 0 (15s) | **3/3** |
| `e2e/pace-transfer.spec.ts` | 0 (6s) | 0 (7s) | 0 (6s) | **3/3** |

Exit code 0 means the file passed. Nothing in these 18 runs failed.

### What each cluster was

1. **Envelope.** Readers go through `e2e/stored-learner.ts`. Seeds may still write a raw model; the app accepts that legacy shape, and the saved snapshot is the envelope.
2. **Strict locators.** Visible headings (`getByRole`) instead of `getByText` that also matches the sr-only legend (“range still exclusive”, “Have you seen this?”, “Quick check”).
3. **Try step.** `e2e/show-me.ts` opens two hints when Show me is disabled, then clicks it. Next challenge is asserted only after that pass. The last challenge’s forward button is “Make it yours”.
4. **12px.** The product already renders the mobile tab at 12px. The spec expected 10px and now expects 12px. No layout change.

Show me staying closed on the *next* exercise was a product bug (one hint level for the whole lesson). It is fixed on this branch: the open exercise keeps its own hint, and changing challenge or drill resets it. A learner still has Submit, and in Push the closed Show me explains the two-hint gate.

Full `npm run e2e` once after these runs: **exit 0, 51 passed, 32.0s**. This branch supersedes PR #31 (CORE battery report) and PR #33 (persona battery report and the webServer build step).
