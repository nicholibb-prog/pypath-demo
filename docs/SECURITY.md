# Security model

PyPath is a static, local-first web app. This document states what it does with
your data, what it deliberately cannot do, and where the remaining risks are.

Status: public demo on GitHub Pages. The controls below are the ones the built
app enforces there; section 3 says which part does the enforcing.

## 1. What leaves the device

| Action | Network | Notes |
|---|---|---|
| Reading lessons, drills, checkpoints | none | All content is bundled. |
| Running Python | none | Pyodide is self-hosted under `/pyodide/` (no CDN). |
| Opening the app again | this site only | A service worker keeps the app and Python on the device. It asks for a newer version first and falls back to the copy. |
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

GitHub Pages cannot send headers of its own, so the controls come from three places.

| Control | GitHub Pages, first visit | GitHub Pages, later visits | Netlify, Vercel, local preview |
|---|---|---|---|
| Content policy | `<meta>` tag in the page | `<meta>` tag in the page | `<meta>` tag and header |
| No framing, nosniff, no referrer, permissions | not available | added by the service worker | header |
| Cross-origin isolation | not available | added by the service worker | header |
| HTTPS only (HSTS) | set by GitHub for `github.io` | same | header |

- **Content policy**: `default-src 'self'`, no inline script, no `eval`, no third-party
  script origin, `object-src 'none'`, `base-uri 'none'`.
- **Learner code**: Python runs in a worker started from a blob, because such a worker
  follows the page's policy. A worker loaded from a file would follow only that file's
  headers, which do not exist on GitHub Pages. A browser test checks that Python
  cannot reach another site on a first visit with no headers at all.
- **Cross-origin isolation** gives `SharedArrayBuffer`, which `input()` in the output
  panel and an instant Stop need. Without it Stop restarts Python and `input()` asks
  for the line and runs again.
- **Offline copy**: every kept file is checked against the SHA-256 written at build
  time, so an error page or half of an old deploy is refused.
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
3. **Advisories.** `npm audit` reported 0 on 2026-12-29. Four packages deep in the
   tree are lifted with `overrides` in `package.json`; drop each override when the
   package above it moves on.
4. **One shared address.** Every project page of a GitHub account has the same origin,
   so another page on `*.github.io/` under that account could read this site's
   storage. Put a real project on its own domain.
5. **Browser extensions.** An extension with host permissions can read the
   IndexedDB contents. Out of scope for the app; relevant for shared machines.
6. **iOS memory.** The natural voice needs a few hundred MB of heap; Safari may
   evict the tab. Not a security issue, but it is a reliability cliff.
7. **No encrypted backup.** The JSON export is plaintext. Treat it like a
   document, not a secret store.

## 5. Reporting

Use GitHub's private security advisory form rather than a public issue. Please
include the browser and version, the exact steps, and whether the natural voice was
enabled at the time.
