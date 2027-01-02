import type { DayContent } from "../../interfaces/content";
import { ladder } from "../ladder";

export const day14: DayContent = {
  id: 14,
  week: 2,
  kind: "checkpoint",
  checkpoint: "d14",
  title: "Checkpoint: lists, loops, dicts",
  subtitle: "Prove week 2 under a light clock",
  skills: ["checkpoint", "loops", "lists", "dicts", "aliasing"],
  conceptIds: ["checkpoint.d14", "loop.for", "list.alias", "dict.lookup"],
  estimatedMinutes: { core: 45, levelUp: 10 },
  warmup: [
    {
      id: "d14-w1",
      kind: "mcq",
      conceptIds: ["range.inclusive"],
      title: "range still exclusive",
      prompt: "How many turns is for n in range(1, 5)?",
      estimatedMinutes: 1,
      hintLadder: ladder({
        nudge: "range(start, stop) starts at start and stops before stop.",
        clue: "Write the values down: 1, 2, 3, 4. The 5 is where it stops.",
        partial: "There is one turn for each of 1, 2, 3 and 4.",
        full: "Answer:\n4 turns: 1, 2, 3, 4\n\nrange(1, 5) starts at 1 and stops before 5, so 5 itself never gets a turn.",
      }),
      choices: [
        { id: "a", text: "4 turns: 1, 2, 3, 4", correct: true },
        {
          id: "b",
          text: "5 turns including 5",
          misconceptionId: "range.inclusive",
          whyWrong: "range(1, 5) stops before 5. The values are 1, 2, 3, and 4: four turns, not five.",
        },
        {
          id: "c",
          text: "1 turn",
          misconceptionId: "range.inclusive",
          whyWrong: "range(1, 5) is not one step. It visits every integer from 1 up to, but not including, 5.",
        },
      ],
    },
    {
      id: "d14-w2",
      kind: "mcq",
      conceptIds: ["list.alias"],
      title: "Copy or alias?",
      prompt: "You want a second independent list. Which line?",
      estimatedMinutes: 1,
      hintLadder: ladder({
        nudge: "b = a is a second name for the same list. Use .copy() when the copy must stay independent.",
        clue: "One line makes a second name, one line asks a question, and one line really makes a second list.",
        partial: "The method that makes a second list is called copy.",
        full: "Answer:\nb = a.copy()\n\na.copy() builds a new list with the same items. b = a would only give the same list a second name.",
      }),
      choices: [
        { id: "a", text: "b = a.copy()", correct: true },
        {
          id: "b",
          text: "b = a",
          misconceptionId: "list.alias",
          whyWrong: "b = a is a second name for the same list. An append on b still changes a. Use .copy() for a separate list.",
        },
        {
          id: "c",
          text: "b == a",
          misconceptionId: "assign.eq",
          whyWrong: "== asks whether two values match. It does not build a second list. Assign a copy with b = a.copy().",
        },
      ],
    },
    {
      id: "d14-w3",
      kind: "predict",
      conceptIds: ["dict.lookup"],
      title: "Key vs index",
      prompt: "prices stores the key tea with the value 3. What does print(prices[\"tea\"]) show?",
      estimatedMinutes: 1,
      hintLadder: ladder({
        nudge: "A dict answers by key. The key you write must be one that was stored.",
        clue: "The key tea is in the dict, so the lookup gives the number stored beside it.",
        partial: "The value that was stored under \"tea\" on line one.",
        full: "Answer:\n3\n\nThe brackets hold a key, not a position. The value stored under \"tea\" is 3.",
      }),
      predict: {
        code: "prices = {\"tea\": 3}\nprint(prices[\"tea\"])",
        choices: [
          { id: "a", text: "3", correct: true },
          {
            id: "b",
            text: "KeyError if you needed prices[0]",
            misconceptionId: "dict.order.index",
            whyWrong: "prices[\"tea\"] uses the stored key tea and prints 3. This line does not look up slot 0, so it does not raise KeyError.",
          },
          {
            id: "c",
            text: "None",
            misconceptionId: "dict.key.missing",
            whyWrong: "The string key tea is in the dict, so brackets return 3. A missing key or the wrong type of key does not print None.",
          },
        ],
      },
    },
  ],
  learn: {
    bigIdea: "A checkpoint is the same Python, just without a worked example holding your hand.",
    plainEnglish:
      "Today you show four skills from the week: write a loop that totals a cart through a dict; trace a loop that mutates a list; fix a program that both walks off the end and aliases when it should copy; snap a short Parsons into the usual form. You get a few attempts. Treat distractors as known traps, not new ideas.",
    analogy: {
      setup: "A swim meet: same strokes you practiced, now with a whistle and a clipboard.",
      mapping: "The clipboard is the tests. The whistle is the timer. The strokes are for, lists, dicts, copy.",
    },
    whyItMatters: "Week 3 adds functions. You want these objects steady before names start living in call frames.",
    workedExample: {
      id: "d14-ex",
      title: "The shape you already know",
      code: "prices = {\"tea\": 3, \"bun\": 2}\ncart = [\"tea\", \"bun\"]\ntotal = 0\nfor item in cart:\n    total = total + prices[item]\nprint(total)",
      subgoals: [
        { lineStart: 1, lineEnd: 2, label: "dict plus list" },
        { lineStart: 3, lineEnd: 6, label: "loop, add, print once" },
      ],
      whyItMatters: "This is part (a). Your job is to write it from a prompt, not from this file.",
      precomputedOutput: "5",
    },
  },
  see: {
    predict: {
      id: "d14-pred",
      kind: "predict",
      conceptIds: ["list.alias"],
      title: "Predict a mutation",
      prompt: "What does this code print? Read every line, then pick the matching output.",
      estimatedMinutes: 2,
      hintLadder: ladder({
        nudge: "How many lists does this program make? Count the square brackets on the right of =.",
        clue: "ys = xs makes a second name for one list. The 3 that is added through ys is also in xs.",
        partial: "The 1 and 2 it started with, and the 3 that came through ys.",
        full: "Answer:\n[1, 2, 3]\n\nxs and ys are two names for one list, so the 3 added through ys shows up when you print xs.",
      }),
      predict: {
        code: "xs = [1, 2]\nys = xs\nys.append(3)\nprint(xs)",
        choices: [
          { id: "a", text: "[1, 2, 3]", correct: true },
          {
            id: "b",
            text: "[1, 2]",
            misconceptionId: "list.alias",
            whyWrong: "ys = xs does not copy the list. append(3) changes the one list both names point at, so xs is [1, 2, 3].",
          },
          {
            id: "c",
            text: "[3]",
            misconceptionId: "list.alias",
            whyWrong: "append adds 3 onto the existing items. It does not replace the list, so xs prints [1, 2, 3], not [3].",
          },
        ],
      },
    },
    investigate: [
      {
        id: "d14-trace",
        kind: "trace",
        conceptIds: ["list.mutate.iter"],
        title: "(b) Trace loop-with-mutation",
        prompt:
          "Trace to the end. nums starts [1, 2, 3]. The loop appends 9 once, then stops because of the flag. What is nums?",
        estimatedMinutes: 5,
        hintLadder: ladder({
          nudge: "In which round is done still False? That is the only round that appends.",
          clue: "The append happens while n is 1, and then done becomes True. The loop still visits every item left in the list, and that includes the new one at the end.",
          partial: "After round one nums is [1, 2, 3, 9] and done is True. Now let n walk through 2, 3 and the last item without adding anything.",
          full: "Answer:\nnums = [1, 2, 3, 9]\ndone = True\nn = 9\n\nOnly the first round appends. The loop then goes on to the new item too, so n ends as 9.",
        }),
        trace: {
          code: "nums = [1, 2, 3]\ndone = False\nfor n in nums:\n    if not done:\n        nums.append(9)\n        done = True",
          finalLocals: { nums: "[1, 2, 3, 9]", done: "True", n: "9" },
          frames: [
            { line: 1, locals: { nums: "[1, 2, 3]" }, stdout: "" },
            { line: 2, locals: { nums: "[1, 2, 3]", done: "False" }, stdout: "" },
            {
              line: 5,
              locals: { nums: "[1, 2, 3, 9]", done: "True", n: "1" },
              stdout: "",
              note: "Appending while iterating adds work at the tail; the flag keeps it to one extra item.",
            },
          ],
        },
      },
    ],
  },
  try: [
    {
      id: "d14-prog",
      kind: "blank",
      conceptIds: ["checkpoint.d14"],
      title: "(a) Loop + list + dict program",
      prompt:
        "prices: water=2, pretzel=5, tea=3. cart: pretzel, water, tea, tea. Print the integer total only.",
      estimatedMinutes: 10,
      fromScratch: true,
      tests: [{ id: "t1", expectedStdout: "13\n" }],
      referenceSolution:
        "prices = {\"water\": 2, \"pretzel\": 5, \"tea\": 3}\ncart = [\"pretzel\", \"water\", \"tea\", \"tea\"]\ntotal = 0\nfor item in cart:\n    total = total + prices[item]\nprint(total)",
      hintLadder: ladder({
        nudge: "Loop the cart, look each item up in the price dict, and print the total once after the loop.",
        clue: "water is 2, pretzel is 5, tea is 3, and tea appears twice. Add those lookups. Do not copy the list.",
        partial: "for item in cart:\n    total = total + prices[item]",
        full: "Answer:\nprices = {\"water\": 2, \"pretzel\": 5, \"tea\": 3}\ncart = [\"pretzel\", \"water\", \"tea\", \"tea\"]\ntotal = 0\nfor item in cart:\n    total = total + prices[item]\nprint(total)\n\nThe lookups are 5, 2, 3 and 3, which add up to 13.",
      }),
    },
    {
      id: "d14-fix",
      kind: "fix-bug",
      conceptIds: ["offby.len", "list.alias"],
      title: "(c) Fix off-by-one AND aliasing",
      prompt:
        "laps must stay [2, 4, 6] while backup gains 8. Then print each laps value using a safe index loop. Two bugs: alias copy, and range that walks off the end.",
      estimatedMinutes: 8,
      starterCode:
        "laps = [2, 4, 6]\nbackup = laps\nbackup.append(8)\nprint(laps)\nprint(backup)\nfor i in range(len(laps) + 1):\n    print(laps[i])",
      bugDescription:
        "Two bugs: backup = laps shares the list, so use copy(). And range(len(laps) + 1) goes one past the last index.",
      tests: [
        {
          id: "t1",
          expectedStdout: "[2, 4, 6]\n[2, 4, 6, 8]\n2\n4\n6\n",
        },
      ],
      referenceSolution:
        "laps = [2, 4, 6]\nbackup = laps.copy()\nbackup.append(8)\nprint(laps)\nprint(backup)\nfor i in range(len(laps)):\n    print(laps[i])",
      hintLadder: ladder({
        nudge: "The last valid index is len - 1. range(len(xs)) stays in bounds; range(len(xs) + 1) does not.",
        clue: "backup = laps shares the list, so use copy() before append. range(len(laps) + 1) walks off the end; range(len(laps)) stays in bounds.",
        partial: "One line you need:\nbackup = laps.copy()",
        full: "Answer:\nlaps = [2, 4, 6]\nbackup = laps.copy()\nbackup.append(8)\nprint(laps)\nprint(backup)\nfor i in range(len(laps)):\n    print(laps[i])\n\ncopy() keeps the 8 out of laps. laps has three items, so range(len(laps)) gives 0, 1 and 2 and stays inside the list.",
      }),
    },
    {
      id: "d14-parsons",
      kind: "parsons",
      conceptIds: ["checkpoint.d14"],
      title: "(d) Parsons: few attempts",
      prompt:
        "Print each score from scores using indexes. Two distractors are classic traps. Aim to solve in at most three tries: body indent, and range(len) not len+1.",
      estimatedMinutes: 6,
      hintLadder: ladder({
        nudge: "Print each score with an index loop. range(len(scores)) stays in bounds, and the print is indented.",
        clue: "Use range(len(scores)), not len + 1. Indent print(scores[i]) under the for.",
        partial: "for i in range(len(scores)):",
        full: "Answer:\nscores = [10, 20, 30]\nfor i in range(len(scores)):\n    print(scores[i])\n\nrange(len(scores)) gives 0, 1 and 2. The print is indented, so it runs once for each index.",
      }),
      parsons: {
        blocks: [
          { id: "p1", text: "scores = [10, 20, 30]", indent: 0 },
          { id: "p2", text: "for i in range(len(scores)):", indent: 0 },
          { id: "p3", text: "print(scores[i])", indent: 1 },
          {
            id: "p4",
            text: "for i in range(len(scores) + 1):",
            indent: 0,
            distractor: true,
            misconceptionId: "offby.len",
          },
          {
            id: "p5",
            text: "print(scores[i])",
            indent: 0,
            distractor: true,
            misconceptionId: "loop.body.print",
          },
        ],
        solution: ["p1", "p2", "p3"],
      },
    },
    {
      id: "d14-x",
      kind: "blank",
      conceptIds: ["checkpoint.d14", "loop.for", "dict.lookup"],
      title: "Review transfer: kennel nights",
      prompt:
        "Same skills, boarding story. rates: cat=20, dog=30. guests: cat, dog, cat. Print the integer bill only. Tests expect 70.",
      estimatedMinutes: 6,
      fromScratch: true,
      isTransfer: true,
      transferOf: "d14-prog",
      contextTag: "pets",
      tests: [{ id: "t1", expectedStdout: "70\n" }],
      referenceSolution:
        "rates = {\"cat\": 20, \"dog\": 30}\nguests = [\"cat\", \"dog\", \"cat\"]\ntotal = 0\nfor g in guests:\n    total = total + rates[g]\nprint(total)",
      hintLadder: ladder({
        nudge: "Loop the guest list, look each guest up in rates, and print the bill once after the loop.",
        clue: "cat is 20 and dog is 30. The guest list is cat, dog, cat. Add those three lookups.",
        partial: "total = total + rates[g]",
        full: "Answer:\nrates = {\"cat\": 20, \"dog\": 30}\nguests = [\"cat\", \"dog\", \"cat\"]\ntotal = 0\nfor g in guests:\n    total = total + rates[g]\nprint(total)\n\nThe lookups are 20, 30 and 20, which add up to 70.",
      }),
    },
  ],
  makeItYours: {
    id: "d14-make",
    kind: "blank",
    conceptIds: ["checkpoint.d14"],
    title: "Your own three-item till",
    prompt: "One dict with two keys, a cart of three items (repeats ok), print the total. Pick your own product names as long as the math is 12.",
    estimatedMinutes: 6,
    fromScratch: true,
    contextTag: "budgeting",
    tests: [{ id: "t1", expectedStdout: "12\n" }],
    referenceSolution:
      "prices = {\"a\": 4, \"b\": 4}\ncart = [\"a\", \"b\", \"a\"]\ntotal = 0\nfor item in cart:\n    total = total + prices[item]\nprint(total)",
    hintLadder: ladder({
      nudge: "Use a dict with two keys, a cart of three items, add each lookup into a total, and print that total.",
      clue: "Repeats are fine. The printed total has to be 12. Copying the cart is not part of this task.",
      partial: "prices = {\"a\": 4, \"b\": 4}",
      full: "Answer:\nprices = {\"a\": 4, \"b\": 4}\ncart = [\"a\", \"b\", \"a\"]\ntotal = 0\nfor item in cart:\n    total = total + prices[item]\nprint(total)\n\nThree lookups of 4 make 12. Your names and prices can differ, as long as the total is 12.",
    }),
    explainBack: {
      prompt: "Name the two bugs in part (c) in your own words.",
      keyIdeas: ["copy", "alias", "range", "len"],
    },
  },
  recap: {
    bullets: [
      "Cart total: loop list, look up dict, print after.",
      "Aliasing: two names, one list until you copy.",
      "Valid indexes are 0 through len-1; range(len(xs)+1) falls off.",
    ],
    explainBack: {
      prompt: "Why does range(len(xs)+1) explode, and why does b = a make append visible on both?",
      keyIdeas: ["off-by-one", "same object"],
    },
    masteryCheck: [
      {
        id: "d14-c1",
        kind: "predict",
        conceptIds: ["slice.end.exclusive"],
        title: "Slice check",
        prompt: "What is [10, 20, 30, 40][0:2]?",
        estimatedMinutes: 1,
        hintLadder: ladder({
          nudge: "The stop index is not included, the same exclusive-stop rule as range.",
          clue: "Take the items at index 0 and index 1. The item at index 2 is where the slice stops.",
          partial: "Two items, 10 and 20, still in a list.",
          full: "Answer:\n[10, 20]\n\n0:2 takes index 0 and index 1. Index 2 is the stop, so 30 is left out.",
        }),
        predict: {
          code: "print([10, 20, 30, 40][0:2])",
          choices: [
            { id: "a", text: "[10, 20]", correct: true },
            {
              id: "b",
              text: "[10, 20, 30]",
              misconceptionId: "slice.end.exclusive",
              whyWrong: "A slice stops before the end index. [0:2] keeps indexes 0 and 1 only, so the result is [10, 20].",
            },
            {
              id: "c",
              text: "[20, 30]",
              misconceptionId: "slice.end.exclusive",
              whyWrong: "Index 0 is included. [0:2] starts at 10 and stops before 30, so the slice is [10, 20].",
            },
          ],
        },
      },
      {
        id: "d14-c2",
        kind: "mcq",
        conceptIds: ["while.exit"],
        title: "while still needs an update",
        prompt: "while n < 5: print(n)  with n starting at 0 and never changing…",
        estimatedMinutes: 1,
        hintLadder: ladder({
          nudge: "The body runs only while the test is still true. Watch the line that updates the test.",
          clue: "The question n < 5 is asked again before each turn. With n always 0 the answer is always True.",
          partial: "Without a line such as n = n + 1 inside the loop, there is no way out.",
          full: "Answer:\nnever ends.\n\nn stays 0, so n < 5 is True every time and the loop prints 0 again and again.",
        }),
        choices: [
          { id: "a", text: "never ends.", correct: true },
          {
            id: "b",
            text: "stops when the condition is first True.",
            misconceptionId: "while.exit",
            whyWrong: "The body runs while n < 5 is true. That test starts true, and n never changes, so the loop does not stop.",
          },
          {
            id: "c",
            text: "runs five times automatically.",
            misconceptionId: "while.exit",
            whyWrong: "Nothing in the body updates n. Python does not count five turns for you, so this while never ends.",
          },
        ],
      },
      {
        id: "d14-c3",
        kind: "blank",
        conceptIds: ["list.alias"],
        title: "Independent copy",
        prompt: "a = [1]. Copy to b. Append 2 to b only. Print a then b.",
        estimatedMinutes: 3,
        fromScratch: true,
        tests: [{ id: "t1", expectedStdout: "[1]\n[1, 2]\n" }],
        referenceSolution: "a = [1]\nb = a.copy()\nb.append(2)\nprint(a)\nprint(b)",
        hintLadder: ladder({
          nudge: "b must not notice changes in a, and a must not notice changes in b. One = is not enough for that.",
          clue: "Use a.copy() to make b, then append to b only. If you wrote b = a, the 2 would show up in both.",
          partial: "b = a.copy()",
          full: "Answer:\na = [1]\nb = a.copy()\nb.append(2)\nprint(a)\nprint(b)\n\nb is its own list, so the append changes only b. You see [1], then [1, 2].",
        }),
      },
    ],
  },
  levelUp: [
    {
      id: "d14-lu",
      kind: "explain",
      conceptIds: ["list.alias"],
      title: "Teach the clipboard",
      prompt: "In two sentences, explain why team = roster does not protect roster from append.",
      estimatedMinutes: 8,
      keywordRule: ["arrow", "object", "copy()"],
      hintLadder: ladder({
        nudge: "Picture the two names as two arrows. Where does each arrow point?",
        clue: "Both arrows point at one list object, so append through one name shows through the other. copy() makes a second object.",
        partial: "Try starting with: team = roster only adds a second arrow to the same...",
        full: "A good answer: team = roster gives a second arrow to the same list object, so append changes what both names show. Only copy() makes a separate list.",
      }),
      explainBack: {
        prompt: "Two names, one list. What copies?",
        keyIdeas: ["arrow", "object", "copy()"],
      },
    },
  ],
  tutor: {
    simpler:
      "Write a till (list + dict + loop). Trace a list that grows. Fix copy and range. Snap three Parsons lines. That is the gate.",
    anotherExample: {
      id: "d14-ex2",
      title: "Pet boarding bill",
      code: "rates = {\"cat\": 20, \"dog\": 30}\nguests = [\"cat\", \"dog\", \"cat\"]\ntotal = 0\nfor g in guests:\n    total = total + rates[g]\nprint(total)",
      subgoals: [
        { lineStart: 1, lineEnd: 2, label: "rates and guest list" },
        { lineStart: 3, lineEnd: 6, label: "total 70" },
      ],
      whyItMatters: "Same checkpoint skill, kennel instead of snacks.",
      precomputedOutput: "70",
    },
    reviewYesterday: "The shop tracker was the dress rehearsal. Today you run it without the rehearsal notes.",
  },
};
