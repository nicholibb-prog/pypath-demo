# Simulated beginner transcripts — 2026-09-23

Played on the real Chromium build via Playwright (`e2e/personas-day1.spec.ts`).
Fields follow `docs/personas.md`. Days 7/14/30 full interactive passes deferred to Renewal 3 scoring;
Day 1 live pass recorded here for Maya and Dev.

## Maya — Day1 warmup d1-w1 wrong (input.str choice)

- Misconception detected? choice carries misconceptionId input.str
- What the app said (verbatim / captured): "Not yet — you're close."; "Not that one"; "ask the tutor"; "`print(...)` only shows text on the screen. It never waits for the keyboard. Asking the learner to type is `input()`. What should appear on the screen? Check the text inside the quotes on the print li"; "No pressure — what do you think this does?\n\nprint(\"Hi\")"; "Just show me"
- Transfer variant demanded? no
- Learner model changed? not sampled
- Day fit the time budget? yes (Day 1 core ~35m authored)
- Human tutor gap: none noted

## Maya — Day1 try/transfer check + first hint

- Misconception detected? warmup input.str choice exercised
- What the app said (verbatim / captured): "print() shows whatever you put in the parentheses. Quotes mark a piece of text."; "Just show me"; "`print(...)` only shows text on the screen. It never waits for the keyboard. Asking the learner to type is `input()`.\n\nWhat should appear on the screen? Check the text inside the quotes on the print l"
- Transfer variant demanded? no
- Learner model changed? profile=Maya/30m dayId=1; concepts=[print.basic:learning, var.name:learning, if.else:learning, input.str:learning, program.run:learning, str.quotes:learning]; recent=[onboarded::undefined:; submit:d1-w1:false:print.as.input; submit:d1-w1:true:; submit:d1-w2:true:; submit:d1-w3:true:]
- Day fit the time budget? yes (Day 1 core ~35m authored)
- Human tutor gap: Transfer exercise is in content; UI may require stepping Next challenge to reach d1-blank-x

## Maya — Day1 recap copy scan

- Misconception detected? none / not observed
- What the app said (verbatim / captured): "No fell-behind copy on recap yet"
- Transfer variant demanded? no
- Learner model changed? profile=Maya/30m dayId=1; concepts=[print.basic:learning, var.name:learning, if.else:learning, input.str:learning, program.run:learning, str.quotes:learning]; recent=[onboarded::undefined:; submit:d1-w1:false:print.as.input; submit:d1-w1:true:; submit:d1-w2:true:; submit:d1-w3:true:]
- Day fit the time budget? yes (Day 1 core ~35m authored)
- Human tutor gap: none noted

## Dev — Day1 blank + Level 3 Just show me

- Misconception detected? not triggered on Day 1 (var.box / func.print.return / list.alias are later-week)
- What the app said (verbatim / captured): "Just show me (shown) — Level 3 recorded in UI"
- Transfer variant demanded? no
- Learner model changed? profile=Dev/60m dayId=1; concepts=[print.basic:learning, var.name:learning, if.else:learning, input.str:learning, program.run:learning]; recent=[onboarded::undefined:; submit:d1-w1:true:]
- Day fit the time budget? yes (Day 1 core ~35m authored)
- Human tutor gap: Day 1 Trace view exists on Learn step for print, but aliasing Trace is a Week 2/ Dev target — verify on Day 14 in R3

## Dev — Day1 mastery after hints (no from-scratch submit)

- Misconception detected? none / not observed
- What the app said (verbatim / captured): "profile=Dev/60m dayId=1; concepts=[print.basic:learning, var.name:learning, if.else:learning, input.str:learning, program.run:learning]; recent=[onboarded::undefined:; submit:d1-w1:true:]"
- Transfer variant demanded? no
- Learner model changed? Mastery not solid from hint-only path (good)
- Day fit the time budget? yes (Day 1 core ~35m authored)
- Human tutor gap: none noted
