# Security model

PyPath is a static, local-first web app. This document states what it does with
your data, what it deliberately cannot do, and where the remaining risks are.

Status: **private repository, pre-release.** Nothing here is exposed publicly
yet; the controls below are the ones the built app enforces.

## 1. What leaves the device

| Action | Network | Notes |
|---|---|---|
| Reading lessons, drills, checkpoints | none | All content is bundled. |
| Running Python | none | Pyodide is self-hosted under `/pyodide/` (no CDN). |
| Progress, streaks, mastery | none | IndexedDB on this origin only. |
| Export / import | none | A local file the learner downloads or selects. |
| **Natural voice, first use** | `huggingface.co` | Kokoro-82M weights, ~90 MB, one time, only after an explicit opt-in. Cached afterwards; narration then works offline. |
| Natural voice, later runs | none | Served from the browser cache. |

There is **no analytics, no error reporting, no account system, and no server
component**. The Content-Security-Policy is the enforcement point: `script-src`
allows only `'self'`, so a compromised dependency cannot pull remote code, and
`connect-src` allows only `'self'` plus the voice-weight hosts so that learner
Python cannot exfiltrate data through `import js`.

## 2. Data at rest

- Everything lives in IndexedDB under the app origin, with a localStorage
  fallback. Another origin (`localhost` vs `127.0.0.1` vs another port) is a
  different bucket and will look like lost progress.
- No encryption at rest beyond what the browser and OS provide. Anyone with
  access to the browser profile can read the progress database. Export to JSON
  before wiping a device.
- Nothing is synced. There is no cloud copy to breach.

## 3. Enforced controls

- **CSP**: `default-src 'self'`, no inline script, no `eval`, no third-party
  script origin. `object-src 'none'`, `base-uri 'none'`, `frame-ancestors 'none'`.
- **Headers**: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`,
  `Referrer-Policy: no-referrer`, a restrictive `Permissions-Policy` (camera,
  microphone, geolocation, payment, USB all denied), HSTS.
- **Cross-origin isolation**: COOP `same-origin` + COEP `credentialless`, which
  SharedArrayBuffer needs and which also blocks cross-origin embedding.
- **Supply chain**: runtime pinned (`pyodide@0.27.7`, exact), lockfile committed,
  ONNX runtime copied from `node_modules` so no remote JavaScript is imported.
- **Single source of truth** for headers in `security-headers.ts`; a test fails
  if `public/_headers`, `netlify.toml` or `vercel.json` drift from it.

## 4. Known residual risks

1. **Third-party weight host.** Enabling the natural voice makes one request to
   Hugging Face. It is consent-gated and disclosed in the UI, but it does mean
   the fact of first use is visible to that host. Self-hosting the weights
   removes this at the cost of ~90 MB of repository or hosting weight.
2. **`phonemizer` / eSpeak NG.** `kokoro-js` pulls `phonemizer`, which declares
   Apache-2.0 but wraps eSpeak NG (**GPL-3.0**). Verify the bundled wasm before
   claiming a permissively licensed distributed build.
3. **Advisories with no upstream fix.** `npm audit --omit=dev` reports high
   severity in `@huggingface/transformers`, `kokoro-js` and `sharp`. No patched
   version exists as of 2026-11-23. They are confined to the optional natural
   voice path, which only loads after an explicit opt-in; the core tutor does
   not import them. Re-check on each Kokoro update.
4. **End-to-end tests cannot run in this environment** until Chromium's system
   libraries are installed (`libnspr4`, `libnss3`). Unit tests, lint and the
   production build do run. On a machine with those libraries:
   `npx playwright install --with-deps`.
3. **Browser extensions.** An extension with host permissions can read the
   IndexedDB contents. Out of scope for the app; relevant for shared machines.
4. **iOS memory.** The natural voice needs a few hundred MB of heap; Safari may
   evict the tab. Not a security issue, but it is a reliability cliff.
5. **No encrypted backup.** The JSON export is plaintext. Treat it like a
   document, not a secret store.

## 5. Reporting

While the repository is private, report concerns directly to the maintainer.
Once public, use GitHub's private security advisory flow rather than a public
issue. Please include the browser and version, the exact steps, and whether the
natural voice was enabled at the time.
