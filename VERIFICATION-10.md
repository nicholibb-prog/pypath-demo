# Verification 10 — integration gate

Branch: `cursor/acceptance-integration-3557`

This pull request verified the acceptance journey (day 1 through a later day, all nine exercise kinds, export/import, and the Pyodide-down path) and the save-queue / Day-1 wait-for-save.

The Day-1 completion poll and the save-queue are in the first commit `cc611f4` (rebased onto `master` `dac18da`; previously `048a269`). That commit waits in `e2e/acceptance-journey.spec.ts` until saved history contains `day-complete` for day 1, and it serializes learner saves with `saveGen` / `enqueueSave` in `src/store/app-store.ts`. The learner-stress “Show me” check that waits for the stored `d1-complete` row is in the follow-up commit with this file.

Commands, in order, three times, after that wait-for-save. An immediate `localStorage` read had failed once while the on-screen verdict was already visible.

```bash
npm test
npm run lint
npm run build
npx playwright test --reporter=line
```

Log: three rounds, 2026-10-05, all exit 0.

| Round | `npm test` | `npm run lint` | `npm run build` | `npx playwright test` |
|---|---|---|---|---|
| 1 | exit 0 | exit 0 | exit 0 | exit 0, 40 passed (27.0s) |
| 2 | exit 0 | exit 0 | exit 0 | exit 0, 40 passed (25.8s) |
| 3 | exit 0 | exit 0 | exit 0 | exit 0, 40 passed (26.1s) |

Unit tests each round: 21 files, 79 tests, 0 failed.

Lint each round: exit 0, 0 errors. One pre-existing warning in `src/pages/Onboarding.tsx` (`react-refresh/only-export-components`). Not introduced here.

`npm run build` is `tsc -b && vite build`. Exit 0 each round.

Playwright is the full `e2e/` directory (40 tests), including `e2e/acceptance-journey.spec.ts`:

- day 1 through a later day, all nine exercise kinds
- export JSON round-trip through import
- Pyodide CDN blocked: non-run kinds still pass, blank-editor text survives reload

## Open gaps (not dropped)

Recorded on the pull request. Still true after these runs:

1. Tutor panel does not restore `tutorLog` after refresh (`docs/integration.md`).
2. Quota failure is a Settings sentence, not a dialog that offers export (`docs/integration.md`).
