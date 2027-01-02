# Verification 04 — Progress persistence

Agent 4. Local-first only: no accounts, no backend. Canonical address stays **http://127.0.0.1:4173**.

## 1. Audit

Progress lives in IndexedDB database `pypath`, object store `kv`, key `learner.v1`, with a mirror at `localStorage` key `pypath.learner.v1`. Settings export/import and reset go through `IndexedLearnerStore`. The dev server, preview, and Playwright base URL were already pinned to `127.0.0.1:4173`. Nothing in the UI said so.

Trust gaps before this change:

- `load()` used the IndexedDB string whenever it was non-null. A corrupt IndexedDB value hid a good `localStorage` copy, and a failed parse returned `null`, which looks like a brand-new learner. The next save then overwrote the only copies.
- A failed IndexedDB read looked the same as an empty database. The loader could not tell “missing” from “unreadable”, so a later repair write could have replaced a copy that was only temporarily unavailable.
- If IndexedDB rejected a write and `localStorage` accepted it, the next load still preferred the older IndexedDB row.
- Load cast parsed JSON to `LearnerModel`. Import validated with Zod; load did not. A wrong-typed field in storage could throw on every page.
- `normalizeLearnerModel` filled a missing `paceMode`, but there was no version migration, and a missing `version` was not stamped.
- Import and reset replaced the live learner with no on-device backup. Export of an empty store was `{ "empty": true }`. A real export was the raw model only.
- There was no origin/port warning. `localhost`, another port, and `https://127.0.0.1:4173` are different storage buckets and look like lost progress.

Left as they were: onboarding draft key, reminder settings, the quota error string, and the public `LearnerModelStore` methods `load`, `save`, `export`, and `import`.

## 2. What changed

- Both copies are validated with the import schema and migrated. The newer valid copy wins (`savedAt`, otherwise the latest history timestamp). Equal timestamps keep IndexedDB.
- A missing mirror is filled from the good copy. A corrupt string is quarantined (last 3 entries, clipped) and replaced only when the read succeeded and the bytes did not parse. A failed read is not overwritten.
- Missing or non-positive `version` becomes `1`. A missing or unknown pace becomes `calm`. Version `2` and unknown fields stay when the shape still matches. Migration is written back so the next load does not repeat the notice.
- Import and reset write `learner.backup` / `pypath.learner.backup` first, and refuse to replace progress when that write fails. Settings and onboarding can restore it. Restore swaps the current learner into the backup slot.
- Export JSON is `{ pypath, exportedAt, canonicalOrigin, model }` with `canonicalOrigin` exactly `http://127.0.0.1:4173`. Raw learner files still import.
- A banner appears when `location.origin` is not `http://127.0.0.1:4173`, including on the restoring screen and onboarding. Paths on that origin do not warn.

## 3. Tests

| File | What it locks |
|---|---|
| `src/learner/store.test.ts` | Round-trip, corrupt IndexedDB, both copies corrupt, newer `savedAt`, history tie-break, migration, failed read does not overwrite, import backup, restore, reset backup, quota, `localStorage` key, fake IndexedDB |
| `src/learner/import-schema.test.ts` | Legacy file without `paceMode`, missing version, bad pace, newer version kept, export envelope, corrupt envelope, existing rejection cases |
| `src/lib/origin.test.ts` | Constant is `http://127.0.0.1:4173`; Vite, Playwright, `package.json`, and `start-pypath.cmd` still say `127.0.0.1` and `4173` |
| `src/components/StorageBanners.test.tsx` | Banner copy and link on a wrong origin; hidden on the canonical origin |
| `e2e/persistence-trust.spec.ts` | Real Chromium on `http://127.0.0.1:4173`: no banner, seed, corrupt mirror, export envelope, import, restore, reset |

## 4. Three verification passes

### Pass 1 — full unit suite

`npx vitest run` at 18:28 UTC. **24 files, 109 tests passed.**

### Pass 2 — types, lint, persistence tests

`npx tsc -b` passed. `npx eslint .` passed with one pre-existing warning: `src/pages/Onboarding.tsx` exports `PROBES` next to the page component (`react-refresh/only-export-components`). That export was already there.

`npx vitest run` on the store, import schema, origin, banner, and app-store tests. **5 files, 39 tests passed.**

### Pass 3 — browser on http://127.0.0.1:4173

`npm run build` succeeded (`tsc -b` and Vite).

`npx playwright test e2e/persistence-trust.spec.ts --repeat-each=3 --workers=2` against `vite preview` on **http://127.0.0.1:4173**. **3 passed.**

The flow checked, in Chromium:

- Onboarding at the canonical origin shows no origin warning.
- A `localStorage` seed opens Today with that learner’s win and interest.
- Replacing the `localStorage` mirror with `{` still opens the same learner, and the page says the other copy was used.
- Export JSON has `pypath: 1` and `canonicalOrigin: "http://127.0.0.1:4173"`.
- Import asks before replacing, keeps a backup, and shows the imported win.
- Restore backup brings the previous win back.
- Reset returns to onboarding and still offers Restore backup.
- The origin warning stays absent for the whole flow.

A first browser attempt used `page.reload()` after writing storage. Chromium could restore the previous document and skip hydration. The spec now writes storage and then navigates to a new URL. Three parallel repeats passed after that fix.

The same persistence unit files were run once more after the spec edit: **4 files, 38 tests passed.** `tsc` had already passed on this source; the spec edit does not change the app bundle.

## Limits

- The dev server refuses other hosts and ports (`strictPort`), so the browser pass cannot open `localhost` or `:5173` against this app. Those warnings are covered by the unit tests, which require the canonical string `http://127.0.0.1:4173`.
- Two valid copies with the same timestamp keep the IndexedDB one. With no timestamp, the later history event wins.
- Quarantine stores at most three clipped payloads. It is not a full file export.
- The onboarding fast-refresh lint warning is unchanged.
