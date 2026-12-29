# VERIFICATION-08 — first-load and Pyodide performance

Agent 8. Safe bundle and load-path changes only. Curriculum, runner protocol, grading, and security headers are unchanged.

## Surface

Measured the production Vite build (`npm run build` = `tsc -b && vite build`) and the static import graph of `dist/`.

Skipped: field Core Web Vitals (no RUM), server N+1 (no database), and a lab Lighthouse run. Pyodide’s runtime payload is fetched from jsDelivr at lesson time; it is not part of the Vite bundle, so it is sized from CDN `Content-Length` / `curl -w %{size_download}` and treated as a load-UX problem, not a bundle problem.

Gzip figures below are `gzip.compress(data, 9)` on the built files (matches Vite’s reported gzip within ~50 bytes).

## Baseline (before)

Commit `9a00dfd` on `master`. Cold `dist/` after `npm run build`.

| Check | Result | How |
|---|---|---|
| `npm run build` wall clock | 4652 ms (n=1, warm `node_modules`) | `date +%s%N` around the script |
| `tsc -b` | 3234 ms | separate |
| `vite build` | 2177 ms (log: built in 2.02s, then 1.88s) | separate |
| Document JS+CSS gzip | **80,664** | `index` 17,502 + `react-vendor` 45,820 + `zod` 12,295 + CSS 5,047 |
| HTML preloads | `index`, `react-vendor`, **`zod`**, CSS | `dist/index.html` |
| Onboarding route gzip | **84,034** | document + Onboarding 3,084 + interests 286 |
| Today route gzip | **98,745** | document + Today 1,656 + pack 5,738 + drills 1,443 + misconceptions 8,021 + interests 286 + labels 937 |
| Lesson + day 1 gzip | **237,450** | Today’s extras replaced by Lesson 7,058 + ExerciseHost 8,831 + **CodeMirror 121,641** + pack + drills + misconceptions + day-01 2,831 + labels + interests. CodeMirror was a static import of `ExerciseHost`, so it blocked first paint of every lesson, including predict/MCQ steps. |
| Day chunk coupling | each `day-*.js` imported the **drills** chunk | `ladder()` had been merged into `manualChunks` `"drills"` |
| Asset cache | no `Cache-Control` on `/assets/*` or the HTML shell | `public/_headers`, `netlify.toml`, `vercel.json` |
| Pyodide | one progress jump at 15%, 55%, 100%. No preconnect. Download starts only after Lesson/Practice mounts. | `pyodide.worker.ts`, `index.html` |
| Pyodide CDN (not in the bundle) | wasm 10,105,545 + stdlib zip 2,360,737 + asm.js 1,255,688 + lock 112,205 + mjs 13,931 ≈ **13.8 MB** | `curl` of `https://cdn.jsdelivr.net/pyodide/v0.27.7/full/` |

## What changed

1. **Zod leaves the document.** `learnerStore.import` dynamically imports the schema. Settings imports `MAX_IMPORT_SIZE` / `LearnerImportError` from `import-errors.ts`, which does not import Zod. Zod loads only when a learner imports a JSON file.
2. **Today, Roadmap, Progress, and Projects** read `DAY_SUMMARIES` from `day-index.ts`. They no longer static-import `pack.ts` (drills, misconceptions, reference, day loaders).
3. **`ladder` is its own chunk**, so a day file no longer pulls the drill bank.
4. **CodeMirror loads with the editor.** `ExerciseHost` lazy-imports `CodeEditor` inside the existing “Loading editor…” suspense boundary. Warm-up and predict steps render without the 122 kB editor.
5. **Cache headers** (security catch-all unchanged): `/assets/*` → `public, max-age=31536000, immutable`; `/` and `/index.html` → `no-cache`. Same rules in `_headers`, Netlify, Vercel, and Vite preview.
6. **Pyodide UX:** `preconnect` to jsDelivr; the worker streams wasm, stdlib, and the lock file and reports megabytes; asm.js imports in parallel; Today’s mission link starts that download on focus/pointer-down and prefetches the day chunk on hover. The Run button still reads “Python is loading” until the runtime is ready.
7. **`build.modulePreload.polyfill: false`.** Current browsers support `<link rel="modulepreload">`. Vite still emits its preload helper.

## After (same method, one production build)

| Item | Before | After | Delta |
|---|---|---|---|
| Document JS+CSS gzip | 80,664 | **67,542** | −13,122 (−16.3%). HTML preloads `index` + `react-vendor` + CSS only. |
| Onboarding route gzip | 84,034 | **70,897** | −13,137 (−15.6%) |
| Today route gzip | 98,745 | **73,625** | −25,120 (−25.4%). No pack, drills, or misconceptions. |
| Lesson + day 1, no code editor | 237,450 (editor was mandatory) | **103,946** | −133,504 (−56.2%) on first lesson paint |
| Lesson + day 1 + editor | 237,450 | **226,328** | −11,122 (−4.7%) once a code exercise mounts |
| `zod` chunk gzip | on every page (12,295) | 12,295, **only from `import-schema`** | off the entry graph |
| `codemirror` chunk gzip | static dep of ExerciseHost (121,641) | static dep of `CodeEditor` only | deferred |
| Day → drills | every day imported drills | every day imports `ladder` (94 bytes gzip) | drill bank stays with `pack` |
| Preview `Cache-Control` | unset | `/` `no-cache`; `/assets/index-*.js` `public, max-age=31536000, immutable` | `curl -sI` against `vite preview` on 127.0.0.1:4173. COOP, COEP, and CSP still present. |
| `npm run build` | 4652 ms | 4791 ms; Vite log “built in 1.87s” | wall clock unchanged within noise |

## Triplicate verification

Commit `4abb883` (`cursor/perf-first-load-e903`). Each run is a fresh process. All six exited 0.

| Run | `npm test` | `npm run build` |
|---|---|---|
| 1 | 4072 ms, 22 files, **81 passed** | 5099 ms, Vite “built in 2.11s” |
| 2 | 4094 ms, 22 files, **81 passed** | 5045 ms, Vite “built in 2.04s” |
| 3 | 4088 ms, 22 files, **81 passed** | 5135 ms, Vite “built in 2.14s” |

`npm run lint` exits 0. The only eslint finding is the pre-existing `react-refresh/only-export-components` warning in `src/pages/Onboarding.tsx`.

### Browser (Playwright Chromium against `vite preview` on 127.0.0.1:4173)

Onboarding first paint requested only `index`, `react-vendor`, CSS, `Onboarding`, and `interests`. It did not request Zod, CodeMirror, pack, drills, or misconceptions. The smoke path (name → placement → Day 1 → warm-up) reached the warm-up heading. That navigation loaded `day-01` and did not load CodeMirror.

A Day 1 lesson already on the completion exercise showed the progress bar (`aria-valuenow` 5, “Downloading Python runtime… 0.0 / 12.6 MB…”), then loaded `CodeEditor` and `codemirror`. “Python is loading” cleared and Submit stayed available. A direct worker `init` posted `ready` in about 1.7 s, including the cache-warm download.

Preview headers on that server: `/` is `Cache-Control: no-cache`; `/assets/index-*.js` is `public, max-age=31536000, immutable`. COOP, COEP, and CSP are still set.

## Residual risk

- The worker reads the large Pyodide files so the HTTP cache can serve `loadPyodide`’s follow-up fetch and so the bar can move. jsDelivr sends `cache-control: public, max-age=31536000`. A browser that does not reuse that cache entry would download those files twice; startup still calls `loadPyodide`, so a failed warm does not block Python.
- The ~13.8 MB runtime is unchanged. Shrinking it means dropping stdlib modules the later days import.
- `npm run build` is still dominated by `tsc -b` (~3.2 s). Chunking does not make typecheck faster.
- CodeMirror is still 122 kB gzip when a blank / fix / modify exercise mounts.
- Browsers without `modulepreload` still load routes; they just do not get the preload hint.
