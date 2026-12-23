# Security pass — 2026-09-24

Scope: security review and fixes only (no feature work) for PyPath / Python Sensei.
Owner: Nicholi. Coordinator: Jack.
Reviewed ref: `origin/master` @ `dcceec9` (2 commits total). Branch: `cursor/security-pass-2026-09-24-39e7`.

PyPath is a static, local-first SPA: no backend, no accounts, no API keys. Learner Python runs in
Pyodide inside a Web Worker; progress lives in IndexedDB with a `localStorage` mirror. The attack
surface is therefore: what the browser will load/execute (CSP), what learner code can reach from the
worker, imported progress files, and third-party supply chain (Pyodide CDN, npm).

## Summary

| Status | Count |
| --- | --- |
| Fixed in this PR | 3 (S-01 hardening, S-02, S-05) |
| Mitigated, residual deferred | 2 (S-03, S-04) |
| Deferred (low / not exploitable / needs major upgrade) | 3 (S-06, S-09, S-10) |
| Informational, no action needed | 3 (S-08, S-11, S-13) |

Later follow-up: S-07 is fixed by `vitest` 5.1.1, which clears the two critical npm audit findings (`@vitest/mocker` path traversal and `tinypool` prototype-pollution RCE). S-12 is accepted, not removed. See the style-src tradeoff below. `e2e/security-csp.spec.ts` asserts the served CSP, including `style-src 'self' 'unsafe-inline'` and a `script-src` that does not allow `'unsafe-inline'`.

No secrets were found in the working tree or in git history, so **no credential rotation is required**.

## Findings

| ID | Sev | Area | Evidence | Status | Why |
| --- | --- | --- | --- | --- | --- |
| S-01 | Info | Secrets hygiene | Tree + all history (`git rev-list --all`), `.gitignore` | **Fixed** (hardening) | No keys/tokens/private keys/`.env` ever committed (scanned for AWS, GitHub, OpenAI/Anthropic, Slack, Google, npm, Vercel, Netlify, JWT, PEM and generic `key/secret/token=` patterns). `.gitignore` already ignored `.env*`; added `.npmrc`, `*.pem`, `*.key`, `*.p12`, `*.pfx`, and un-ignored `.env.example`. No `.env.example` added because the app reads no env vars. |
| S-02 | Medium | Headers / CSP | `public/_headers`, `netlify.toml`, `vercel.json`, `vite.config.ts` (only COOP/COEP) | **Fixed** | No Content-Security-Policy, `nosniff`, clickjacking or referrer protection. Added a strict CSP (`script-src 'self' 'wasm-unsafe-eval' https://cdn.jsdelivr.net/pyodide/`, `connect-src` same, `object-src 'none'`, `base-uri 'none'`, `frame-ancestors 'none'`) plus `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`. Single source in `security-headers.ts`; `src/security-headers.test.ts` fails if any deploy config drifts. Vite dev server gets everything except CSP (dev needs inline React-refresh + HMR). |
| S-03 | Medium | Learner code → browser APIs | `src/runner/pyodide.worker.ts:166` (`runPythonAsync`) | **Mitigated** by S-02; residual deferred | Learner Python can `import js` and use worker APIs: `fetch` to any CORS-enabled host and same-origin IndexedDB. Pasted code could have read local progress (name, goal, drafts) and sent it off-site — verified: without CSP, `js.fetch(...)` to an off-allowlist jsDelivr URL succeeded. With the CSP it is blocked (`e2e/security-csp.spec.ts`). Residual: code can still read/modify local progress in this browser. Removing `js`/`pyodide` from the learner namespace is bypassable and changes runner semantics — deferred. |
| S-04 | Medium | Supply chain | `src/runner/constants.ts:2`, `src/runner/pyodide.worker.ts:53` | **Mitigated**; residual deferred | Pyodide (JS + WASM + stdlib) is fetched at runtime from jsDelivr with no integrity check (SRI is not available for dynamic `import()` / Pyodide's internal fetches). Version is pinned (`0.27.7`) and the CSP now restricts loads to jsDelivr's `/pyodide/` path (not all of jsDelivr, which serves arbitrary npm/GitHub files). Full fix — self-host the Pyodide assets on the same origin (~20+ MB, build/deploy change) — deferred. |
| S-05 | Low | Untrusted input (import) | `src/learner/store.ts` `import()`, `src/pages/Settings.tsx` import handler | **Fixed** | Imported JSON was saved after only a `"version" in model` check. A wrong-typed field (e.g. `history: "x"`) was persisted and crashed every page load until storage was cleared; a bad file also caused an unhandled rejection with no message. Now: 5 MB cap, structural zod schema (`src/learner/import-schema.ts`). The concept, lesson, and top-level objects are `.strict()`, so unknown keys are rejected. `__proto__`, `constructor`, and `prototype` anywhere in the file are rejected before they are copied. Nested records that are still versioned (history events, checkpoints, settings) keep their known extra fields. Friendly error message. Tests in `src/learner/import-schema.test.ts` (round-trip of a real export, legacy settings without `paceMode`, wrong types, unknown top-level keys, prototype-pollution payloads, oversize). |
| S-06 | Moderate (advisory) | Dependency | `react-router-dom@6.30.x` — GHSA-wrjc-x8rr-h8h6, GHSA-337j-9hxr-rhxg | **Deferred** | Open redirect needs attacker-controlled paths passed to `<Link>`/`navigate`; every target here is a static route or numeric day ID. The second advisory is SSR-only (this is a client SPA). Fix requires React Router v7 (major) — not a "clear small win". Re-evaluate when upgrading. |
| S-07 | Critical (dev-only) | Dependency | `vitest` ≤ 4.1.10 (`@vitest/mocker` path traversal, `tinypool` prototype-pollution RCE) | **Fixed** | Test tooling only, never shipped. `vitest` 5.1.1 drops both critical advisories. `npm audit` no longer reports those two. |
| S-08 | Info | Unsafe patterns / XSS | `src/**` | No action | No `eval`, `new Function`, `innerHTML`, `dangerouslySetInnerHTML`, `document.write`, `insertAdjacentHTML`, `srcdoc` or script-tag injection. No markdown renderer; tutor content, learner names/goals, output and tracebacks all render as React text (escaped). No user-controlled URLs in `href`/`src`. `scripts/*.py` are local content helpers with no shell/exec. |
| S-09 | Low | Local storage / PII | `src/learner/store.ts` (`pypath` IndexedDB, `pypath.learner.v1` localStorage) | **Deferred** (accepted by design) | Name, goal, interests, code drafts and tutor log are stored unencrypted, duplicated in IndexedDB and localStorage. No tokens, credentials or API keys are stored anywhere. Encrypting with a key held in the same browser adds no real protection. Recommend a one-line privacy note in Settings/README; "Reset all progress" already clears both stores. |
| S-10 | Low | ReDoS | `src/tutor/detectors.ts:30-40` | **Deferred** | Detector regexes run on the learner's own code on the main thread. Worst case measured is polynomial (~320 ms on 20 KB of pathological input), and only the learner can trigger it on themselves. |
| S-11 | Info | Public env / bundle | `src/**`, `dist/` | No action | No `import.meta.env` / `VITE_*` usage; built bundle contains no secret-like strings. Dev and preview servers bind `127.0.0.1` only. |
| S-12 | Low | CSP strictness | `security-headers.ts` `style-src 'self' 'unsafe-inline'` | **Accepted** | See the tradeoff below. Script execution stays locked: `script-src` has no `'unsafe-inline'` and no `'unsafe-eval'`. |
| S-13 | Info | Compatibility of S-02 | `security-headers.ts` | Note | Browsers without `'wasm-unsafe-eval'` support (older Safari releases) will not start Python under this CSP; the app's existing fallback applies (predict / Parsons / trace still work; code tasks are saved). Chromium verified by e2e. HSTS is not set here — Netlify/Vercel add it on their domains; confirm if a custom domain is used. |

## Style-src `'unsafe-inline'` tradeoff (S-12)

`style-src` is `'self' 'unsafe-inline'`. `script-src` is not.

CodeMirror 6 injects a `<style>` element when the editor mounts. A hash would break on the next editor release, because the CSS text is not stable. A nonce (`EditorView.cspNonce`) has to be a new value on every document response. This app is a static host (Netlify, Vercel, `vite preview`): one CSP is served for every file, so there is no per-response nonce to mint.

What we give up: if an attacker can already inject HTML into the page, they can inject CSS. That can restyle the UI or, in older browsers, exfiltrate attributes. It cannot run a script. The app renders tutor text, names, goals, output, and tracebacks as React text. There is no `dangerouslySetInnerHTML`.

What we keep: `script-src` is `'self' 'wasm-unsafe-eval'` only. `'unsafe-inline'`, `'unsafe-eval'`, and `*` are absent from `script-src`. `'wasm-unsafe-eval'` lets Pyodide compile WebAssembly and does not allow `eval` or `new Function`. `object-src 'none'`, `base-uri 'none'`, and `frame-ancestors 'none'` stay.

Removing `'unsafe-inline'` from `style-src` without a nonce blanks the editor. That is a worse failure for a learner than the CSS residual, so the directive stays and the e2e spec asserts it.

## Verification

- `npm test`: all unit tests pass, including 12 new ones (header drift, CSP shape, Pyodide path within CSP, import validation).
- `npm run lint`, `tsc -b`, `npm run build`: clean.
- `e2e/security-csp.spec.ts` (Chromium, `vite preview` with production headers): CSP header served; page `fetch` to an off-allowlist URL is blocked; Pyodide boots and runs learner code under the CSP; learner `js.fetch` to an off-allowlist URL prints `CSP-BLOCKED`. The same spec against the no-CSP dev server fails with `CSP-LEAKED`, which shows the test really checks the CSP.
- Full e2e suite, before and after: the same 7 specs fail on unmodified `master` and on this branch (stale selectors such as the old "Make" step label and "Warm-up" text). The 4 specs that pass on `master`, including 3 that submit code through Pyodide, still pass under the CSP, and the 2 new CSP specs pass. No regressions.

## Drift / merge notes

- This pass reviewed the **remote** (`origin/master` @ `dcceec9`). Nicholi's local OneDrive tree has uncommitted edits (App.tsx, Habit, Layout, theme, Onboarding, Today, index.css, tailwind, `public/_headers`) that are not on the remote, so they were not reviewed.
- **`public/_headers` will conflict** with the local dirty copy. Keep the local lines and add the five new headers under `/*`. `src/security-headers.test.ts` only compares the `/*` rule, so extra path rules (e.g. `/assets/*` caching) are fine. Any header added to `/*` must also be added to `security-headers.ts`.
- If the local edits add any inline `<script>`, a new third-party origin (fonts, analytics, images), or a new worker, the CSP will block it. Extend `security-headers.ts` deliberately rather than loosening `script-src`.
- Several e2e specs appear to target a newer UI than the remote has, consistent with the local tree being ahead.

## Out of scope (observed, not security)

- The Practice page's Run only works after a Lesson page has been opened in the same session: `runnerAdapter.init` is only called from `src/pages/Lesson.tsx:70`. On a fresh load of `/practice`, Run returns "Run is unavailable."
