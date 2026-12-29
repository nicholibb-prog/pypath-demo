# VERIFICATION-06 — Lesson pedagogy

Agent 6/10. Content and copy only: clearer prompts, task-specific hint ladders, and wrong-answer feedback that names the mistake the learner picked. No day removed. No exercise type removed. Exercise ids match `master`.

## 1. Sample of all 30 days

Every day already has a worked example, an analogy, a transfer item, and misconception tags on most wrong choices. The weak pattern is structural: **one hint ladder is reused for every exercise on the day**, so hint 3 often shows a different program, and several wrong choices wear a **proxy tag** whose catalog paragraph lectures about a neighboring bug.

| Days | What is weak |
|---|---|
| 1 | Shared partial was `print("Hello, Maya")` on every task, including “print Sensei” and the transfer. “Saves a file named Hi” was tagged `print.as.input`. Reversed output was tagged `quote.mix`. Mastery prompt was “Output of this program?” |
| 2 | After `y = x` then `x = 5`, the wrong answer `5` was tagged `var.box`. That catalog entry’s repair is list aliasing; the “box photocopies” story actually predicts the correct `2` for numbers. `print(a)` showing the letter `a` used the same tag. |
| 3, 6, 7 | One ladder per day. Ladder text is closer to the day’s single idea, so the mismatch is milder than days 1–2 and 4–5. |
| 4 | Yesterday’s `7 // 2` warmup used the `input()` ladder, whose partial is `n = int(input())`. “7 then 7” on quoted digits was tagged `input.str` even though the snippet never calls `input()`. |
| 5 | Picking `advance` when `grade` is 8 was tagged `assign.eq`, so the tutor talked about `=` vs `==`. `**` was tagged the same way. The investigate prompt told the learner that `or` returns the first truthy piece. |
| 8 | Shared partial was `for n in range(1, 6)` on bib numbers, stirs, and beeps. `range(1, 3)` printing `0, 1, 2` was tagged `while.exit`. |
| 9, 10, 12, 13, 14 | Same one-ladder pattern. Days 10 and 12 repeat “What prints?” / “What is the output of this snippet?” Day 14 already has a transfer item. |
| 11 | `pets[0]` → Bean was tagged `index.one`. The shared partial (`pets.copy()`) does not help the sort, extend, or shallow-copy items. |
| 15 | “Only None” was tagged `print.sep.concat`. The dict warmup (“goal” instead of `2`) was tagged `var.box`. The shared partial was `points(goals)` on add, bowls, and triple. |
| 16–20, 22–26 | Learn copy is specific. Hints are still one ladder per day, so coding tasks share one partial. |
| 21 | Debug exercise’s ladder partial was an unrelated `load()` function, not the three planted bugs. The starter is about 28 lines (the older “~41 lines” note is stale). |
| 27–30 | Capstone copy is usable. Day 30’s 45-minute core versus a 30-minute day is a pacing choice, not a sentence fix, so the exercise list was left as authored. |

## 2. What changed

Focus days **1, 2, 4, 5, 8, 11, and 15**, plus the Day 21 debug task:

- Each exercise has its own hint ladder. The partial and full rungs match that task’s solution (quoted output or the reference line), not a neighbor’s example.
- Vague prompts such as “What prints?” now say which value to watch.
- Every wrong choice on those days has `whyWrong`: the sentence shown when that choice is submitted.
- Proxy tags were retagged or dropped when the catalog paragraph would teach the wrong chapter. New catalog entries: `print.as.file`, `quote.visible`, `exec.order`, `assign.rebind`, `print.follows.name`. Day 1’s “asks the user to type Hi” stays `print.as.input`.
- Day 1’s plain-English paragraph now separates show / ask / save. Day 2’s worked example says that moving one name leaves the other name put. Day 5’s investigate prompt no longer gives away the `or` result. Day 21’s debug prompt names the three bugs as a checklist, and its hints name `FileNotFoundError`, `range(len(habits))`, and `return total`.

`whyWrong` is optional on `choiceSchema` (`min(12)` when present). Days that were not rewritten still validate. Grading uses `whyWrong` as the failure detail. The tutor leads with that sentence, then the catalog paragraph when a tag remains.

## 3. Schema and tests

`contentPackSchema` still requires 30 days, the same exercise kinds, and hint strings of at least 8 characters. `src/content/pedagogy.test.ts` checks the focus days: every wrong choice has a real `whyWrong`, coding hints mention that task’s solution text, prompts are not the old one-liners, and every misconception id in the pack exists. Day 1’s print-versus-input tag is still asserted.

## 4. Three verification passes

Exercise ids and `kind` lists on all 30 day files match `master` (compared with `git show master:src/content/days/day-*.ts`).

1. **Focused tests, mid-edit** — `npx vitest run src/content/pedagogy.test.ts src/content/schema.test.ts src/tutor/grade.test.ts`  
   Exit 0. **14 passed**, 0 failed.

2. **Full suite, typecheck, lint** — `npm test` then `npx tsc -b --pretty false` then `npm run lint`  
   `npm test`: exit 0, **22 files, 84 passed**, 0 failed.  
   `tsc -b`: exit 0.  
   `eslint .`: exit 0, **0 errors**. One existing warning in `src/pages/Onboarding.tsx` (`react-refresh/only-export-components`), not in this diff.

3. **After hint-sentence polish** — `npm test && npx tsc -b --pretty false`  
   Exit 0. **84 passed**, 0 failed. `TSC_OK`.

Focus-day counts after the patch: Day 1 has 12 `whyWrong` lines and 14 task ladders; Day 2 has 12 and 14; Day 4 has 18 and 16; Day 5 has 20 and 17; Day 8 has 16 and 16; Day 11 has 16 and 16; Day 15 has 16 and 15. None of those days still use a shared `hintLadder: L`.
