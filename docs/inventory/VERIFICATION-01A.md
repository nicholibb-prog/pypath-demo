# Verification 01A

Assist inventory for PyPath-01. Product behavior was not changed.

Branch: `cursor/feature-matrix-gaps-ce90`

## Scope

- `docs/inventory/ASSIST-01-GAPS.md` — gaps vs README, `docs/`, and `src/`
- `src/inventory/feature-presence.test.ts` — locks routes, exercise kinds, day map, settings, persistence keys, origin, fallback copy, and security headers

The presence test first failed to collect: Vitest's `import.meta.url` is not a `file:` URL, so `fileURLToPath` threw. The test now reads repo files from `process.cwd()`. Assertions did not change.

## `npm test` × 3

Each run is `vitest run` from the repo root after that path fix. All three exited 0.

| Run | Test files | Tests | Exit |
| --- | --- | --- | --- |
| 1 | 22 passed | 86 passed | 0 |
| 2 | 22 passed | 86 passed | 0 |
| 3 | 22 passed | 86 passed | 0 |

`src/inventory/feature-presence.test.ts` accounted for 8 of those tests on every run.

## `npm run lint`

Exit 0. ESLint reported one existing warning, not from this change:

`src/pages/Onboarding.tsx` — `react-refresh/only-export-components` (fast refresh wants component-only exports).

## Playwright

Not run in this assist pass. `npm test` is the unit suite. Browser coverage stays with the existing `e2e/` specs and the acceptance agent.

## Feature check

No route, exercise kind, day, settings action, or persistence key was removed. The gap note only records mismatches.
