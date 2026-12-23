# Complementary build and route-load notes

This change is the build-time and route-graph half of the PyPath performance work. It leaves the Pyodide worker, the runner adapter, Vite `manualChunks`, and deploy cache headers alone so that work can land separately.

## Method

Same machine, production `npm run build`, cold runs delete `dist/` and `node_modules/.tmp/` first. Wall clock is `Date.now()` around the process. Gzip sizes are `zlib.gzipSync` on the built files. Route bytes are the static `import` graph of that route chunk, excluding the shell already on every page (`index-*.js`, `react-vendor-*.js`, `zod-*.js`).

## Build wall clock

| Run | Before | After |
|---|---:|---:|
| cold 1 | 5160 ms | 3621 ms |
| cold 2 | 5167 ms | 3498 ms |
| cold 3 | 5161 ms | 3462 ms |
| cold mean | 5163 ms | 3527 ms |

Before, `tsc -b` (2922 ms) and `vite build` (2390 ms) ran one after the other. After, they run together. A type error still fails the build and deletes `dist/` (`tsc -b` exit 1 with incremental diagnostics; `--force` exit 2). Checked by injecting `export const broken: number = "no"` and confirming `dist/` was absent.

`incremental` was not actually on, even though `tsBuildInfoFile` was set. Warm `tsc -b` was 2858 ms and 2811 ms. With `"incremental": true`, cold `tsc -b` is 2867 ms and warm `tsc -b` is 70 ms. A warm `npm run build` (typecheck cache kept, `dist/` cleared) is 2368 ms.

## Reference route JavaScript

Opening Reference used to pull the content pack, drills, and misconceptions.

| Chunk | Before raw / gzip | After raw / gzip |
|---|---:|---:|
| Reference page | 1406 / 745 | 1327 / 699 |
| reference cards | inside pack | 5328 / 2273 |
| pack | 17436 / 5728 | not on this route |
| drills | 4007 / 1430 | not on this route |
| misconceptions | 22292 / 8027 | not on this route |
| **route extra** | **45141 / 15930** | **6655 / 2972** |

Search, card count, and day links are the same list (`REFERENCE` is the shell's `reference` array).

## What did not get smaller

Practice no longer calls `loadContentShell()`, but the exercise host still reaches the pack through the rule tutor, and detection still loads misconceptions. Practice route extra gzip went from 147917 to 148163 (+246) because the reference cards are now their own chunk on that path. The entry chunk went from 17556 to 17644 gzip (+88) for the runtime status line. CSS hash `index-CujV3GDa.css` is unchanged (5047 gzip).

## Python runtime status

Lesson and Practice already start Pyodide. The download message was only rendered on Today. Other routes now show that same message while `fraction < 1`, and hide it when the runtime reports ready, so "Python is ready." does not stick. The exercise button still says "Python is loading" while the worker is starting.
