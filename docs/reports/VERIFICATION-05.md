# Verification 05 — UI polish and accessibility

Agent 5. Incremental CSS and component fixes on the screens that already exist. No screens or features were removed.

## Audit

Checked Today, onboarding, lesson (including the phone tutor sheet), practice, roadmap, projects, progress, reference, and settings, plus the shared shell, editor, trace, and exercise host.

| ID | Sev | Issue | Where | Fix |
|---|---|---|---|---|
| A01 | High | Skip link did not move focus. `#main` was not focusable. | Every page `<main>` | `tabIndex={-1}` on each main landmark |
| A02 | High | Tutor sheet had no Escape, no initial focus, and no focus return. Background stayed tabbable. | `Lesson.tsx`, `A11yDialog.tsx` | Dialog focus cycle, Escape, restore focus, `inert` on the page shell |
| A03 | High | `text-indigo-600` links fail on dark surfaces (about 2.7:1). | Roadmap, projects, progress, reference, Today | `--link` token (`#4f46e5` light, `#c7d2fe` dark) and an underline |
| A04 | High | "Goal met" (`#059669`, 3.71:1) and "Day done" (`#ea580c`, 3.50:1) fail on cards. | `Habit.tsx`, lesson step chips | `text-ok` / `text-warn` using `--ok` and `--amber` |
| A05 | High | Code line numbers used `--muted` (`#4b5568`) on ink-950 (2.52:1). | `TraceView.tsx`, any `.muted` inside `.bg-ink-950` | Slate gutter (`#cbd5e1`, 12.75:1) plus a current-line border and text |
| A06 | High | CodeMirror sat inside a second `role="textbox"`. | `CodeEditor.tsx` | Name lives on the editor's own field (`Python editor`) |
| A07 | High | Repeated links named only "Open". | Roadmap, projects, progress, reference | Screen-reader text adds the day or term |
| A08 | Medium | Onboarding progress bars had no step name. Daily-minute radios were not one group. | `Onboarding.tsx` | Hidden step names; `name="daily-minutes"` |
| A09 | Medium | Habit bars and the day ring were unnamed graphics. Week dots did not say practiced / not yet. | `Habit.tsx`, `Today.tsx` | `progressbar` values and day status text |
| A10 | Medium | Import, quota, reminder, reference search, and drill position updates were easy to miss. | Settings, reference, practice | `role="status"` / `aria-live` |
| A11 | Medium | "Stronger contrast" did not restyle indigo/teal controls or links. Text size did not scale Tailwind `rem` sizes, and it did not apply during onboarding. | `index.css`, `Layout.tsx`, `Onboarding.tsx` | High-contrast overrides; `html` font size from `--font-scale` |
| A12 | Medium | Mobile tab labels were 10px and ignored the text-size setting. The bar ignored the safe-area inset. | `Layout.tsx` | `text-xs`, safe-area padding, scroll margin so focus clears the bar |
| A13 | Medium | Parsons move / leave-out controls repeated the same name. Scrollable code samples were not keyboard-reachable. | `ExerciseHost.tsx`, reference, onboarding | Names include the line or example; `tabIndex={0}` on those blocks |
| A14 | Low | Duplicate SVG gradient id when two flames were on screen. Trace table headers had no scope. | `Habit.tsx`, `TraceView.tsx` | `useId()`; `scope="col"`; empty-variable text |

Muted body text was already above 4.5:1 (`#4b5568` on `#f6f3ec` is 6.77:1; `#9aa6c3` on `#0b1020` is 7.77:1). Focus rings were already above 4.5:1. Those tokens were left in place.

## Checks

### Lint

```
npm run lint
```

Exit 0. 0 errors. 1 pre-existing warning: `Onboarding.tsx` exports `PROBES` (react-refresh). That export was already on `master`.

### Tests

```
npm test
```

Exit 0. 22 files, 89 tests, 0 failed.

New coverage:

- `src/lib/a11y.test.ts` — token pairs in `src/index.css` meet 4.5:1, including dark links, success/warning text, focus, and the code gutter. Also asserts the old muted-on-code pairing still fails, so the gutter override stays necessary.
- `src/components/a11y-ui.test.tsx` — link names, empty reference search, habit progress bars, trace current line, onboarding step names and radio group, reminder live region, skip link, focusable Today main, tutor dialog Tab wrap and Escape focus return, and a single CodeMirror textbox named "Python editor".

`e2e/learner-stress.spec.ts` now expects the tutor sheet to close on Escape and return focus. That file was not executed here (it drives Pyodide). The same phone flow was spot-checked below.

### Spot-check

Chromium (Playwright) against `npm run dev` at `http://127.0.0.1:4173`. Seeded local learner unless noted.

| Flow | Result |
|---|---|
| Onboarding, fresh storage: progress list includes "About you" and "current"; 30 min radio name is `daily-minutes`; Next opens example code | Pass |
| Today: first Tab focuses "Skip to content"; Enter moves focus to `#main`; day ring is a progressbar at 1; roadmap link is underlined | Pass |
| 320px Today, roadmap, projects, settings, reference: `scrollWidth` equals the viewport. Mobile nav can scroll to Reference and Settings | Pass |
| Dark theme roadmap link: 12.69:1 (`rgb(199, 210, 254)` on `rgb(11, 16, 32)`) | Pass |
| Lesson Learn step code gutter: 12.75:1 | Pass |
| Stronger contrast: roadmap link computes to `rgb(0, 0, 0)` | Pass |
| Text size 1.3 at 320px: root font is `20.8px`; Today and Settings do not force page scroll | Pass |
| 390px lesson: Tutor opens a dialog, focus starts on Close, Shift+Tab stays inside, Escape closes it and returns focus to Tutor | Pass |

A screen reader was not used. Names and focus were checked through the accessibility tree (Testing Library and Playwright).

## Left open

- Full Playwright suite, including the updated tutor test, was not run.
- Gradient fills (habit bar, flame) are decorative and were not measured as text.
- CodeMirror's internal focus ring was not restyled.
- The pre-existing `PROBES` fast-refresh warning remains.
