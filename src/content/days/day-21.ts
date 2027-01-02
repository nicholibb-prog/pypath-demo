import type { DayContent } from "../../interfaces/content";
import { ladder } from "../ladder";

export const day21: DayContent = {
  id: 21,
  week: 3,
  kind: "checkpoint",
  checkpoint: "d21",
  title: "Checkpoint: functions, files, debug",
  subtitle: "Five predicts, a decomposition, three bugs",
  skills: ["checkpoint", "functions", "files", "debugging"],
  conceptIds: ["checkpoint.d21", "func.return", "except.handle"],
  estimatedMinutes: { core: 45, levelUp: 10 },
  warmup: [
    {
      id: "d21-p1",
      kind: "predict",
      conceptIds: ["func.print.return"],
      title: "Predict 1: print vs return",
      prompt: "What does the second print show?",
      estimatedMinutes: 1,
      hintLadder: ladder({
        nudge: "inc prints, but look for a return line.",
        clue: "The call shows 4 while it runs. Nothing is returned, so the second print shows the empty answer.",
        partial: "First the number from inside inc, then the value of x.",
        full: "Answer:\n4 then None\n\nThe call shows 4 while it runs. Nothing is returned, so the second print shows the empty answer.",
      }),
      predict: {
        code: "def inc(n):\n    print(n + 1)\nx = inc(3)\nprint(x)",
        choices: [
          { id: "a", text: "4 then None", correct: true },
          { id: "b", text: "4 then 4", misconceptionId: "func.print.return", whyWrong: "inc prints 4 but has no return, so the call gives back None. That is what x holds." },
          { id: "c", text: "only None", whyWrong: "The print inside inc runs first and shows 4. Then the last line shows None." },
        ],
      },
    },
    {
      id: "d21-p2",
      kind: "predict",
      conceptIds: ["func.scope.global"],
      title: "Predict 2: scope",
      prompt: "What prints?",
      estimatedMinutes: 1,
      hintLadder: ladder({
        nudge: "Is the n inside bump the same n as outside?",
        clue: "Giving n a value inside the function makes a local n, and that one is gone after the call.",
        partial: "The outer n keeps the value from line one.",
        full: "Answer:\n5\n\nGiving n a value inside the function makes a local n, and that one is gone after the call.",
      }),
      predict: {
        code: "n = 5\ndef bump():\n    n = 6\nbump()\nprint(n)",
        choices: [
          { id: "a", text: "5", correct: true },
          { id: "b", text: "6", misconceptionId: "func.scope.global", whyWrong: "n = 6 makes a local n inside bump. The outer n stays 5." },
          { id: "c", text: "Error", misconceptionId: "func.scope.global", whyWrong: "Using the same name inside a function is allowed. It is simply a second, local n." },
        ],
      },
    },
    {
      id: "d21-p3",
      kind: "predict",
      conceptIds: ["str.immutable"],
      title: "Predict 3: strings",
      prompt: "What prints?",
      estimatedMinutes: 1,
      hintLadder: ladder({
        nudge: "Is the result of s.upper() stored under any name?",
        clue: "The capitals are made and thrown away. s is the same text as before.",
        partial: "The word in small letters.",
        full: "Answer:\nwalk\n\nThe capitals are made and thrown away. s is the same text as before.",
      }),
      predict: {
        code: "s = \"walk\"\ns.upper()\nprint(s)",
        choices: [
          { id: "a", text: "walk", correct: true },
          { id: "b", text: "WALK", misconceptionId: "str.immutable", whyWrong: "upper() returned WALK, but the line did not store it. s still holds the old text." },
          { id: "c", text: "Walk", whyWrong: "Nothing here makes only the first letter a capital, and no new text was stored anyway." },
        ],
      },
    },
    {
      id: "d21-p4",
      kind: "predict",
      conceptIds: ["except.handle"],
      title: "Predict 4: missing file",
      prompt: "ghost.txt does not exist. Output?",
      estimatedMinutes: 1,
      hintLadder: ladder({
        nudge: "open fails. Is there an except for exactly this error?",
        clue: "The error is caught by name, so the print below it runs.",
        partial: "The short word in the last line.",
        full: "Answer:\nnope\n\nThe error is caught by name, so the print below it runs.",
      }),
      predict: {
        code: "try:\n    open(\"ghost.txt\").read()\nexcept FileNotFoundError:\n    print(\"nope\")",
        choices: [
          { id: "a", text: "nope", correct: true },
          { id: "b", text: "crash", whyWrong: "The error is caught by name, so the program carries on and prints nope." },
          { id: "c", text: "None", whyWrong: "Nothing prints None. The missing file raises an error, and the except line answers it." },
        ],
      },
    },
  ],
  learn: {
    bigIdea: "A checkpoint asks you to decompose, to catch a missing file, and to repair three realistic bugs.",
    plainEnglish:
      "You already have the tools: functions that return, with open, FileNotFoundError, range that stops before len+1, and print that is not return. Today they share one screen. The long debug file has three planted mistakes tagged to week-3 misconceptions. Read it like a detective: what should each function hand back?",
    analogy: {
      setup: "A studio session: click track (predicts), then record the song in sections (functions), then fix three bad takes.",
      mapping: "Predicts are listening. Decomposition is tracking. Debug is the punch-in.",
    },
    whyItMatters: "Week 4 is nested data, JSON, tests, and a capstone. Leaky returns will haunt all of it.",
    workedExample: {
      id: "d21-ex",
      title: "The shape of a four-function loader",
      code: "def clean(line):\n    return line.strip()\n\ndef load(path):\n    try:\n        with open(path) as f:\n            return [clean(l) for l in f if clean(l)]\n    except FileNotFoundError:\n        return []\n\ndef count(rows, word):\n    n = 0\n    for row in rows:\n        if row == word:\n            n = n + 1\n    return n\n\ndef report(n):\n    print(\"walks\", n)",
      subgoals: [
        { lineStart: 1, lineEnd: 2, label: "clean returns text" },
        { lineStart: 4, lineEnd: 9, label: "load returns a list or []" },
        { lineStart: 11, lineEnd: 16, label: "count returns an int" },
        { lineStart: 18, lineEnd: 19, label: "report prints" },
      ],
      whyItMatters: "Four jobs, four functions. Only report prints.",
      precomputedOutput: "",
    },
  },
  see: {
    predict: {
      id: "d21-p5",
      kind: "predict",
      conceptIds: ["offby.len"],
      title: "Predict 5: extra index",
      prompt: "xs has two items. What happens?",
      estimatedMinutes: 2,
      hintLadder: ladder({
        nudge: "How many turns does range(len(xs) + 1) give for two items?",
        clue: "Three turns: 0, 1 and 2. There is nothing at index 2.",
        partial: "Two letters appear, and then the third turn stops the program.",
        full: "Answer:\nprints a, b, then IndexError\n\nThree turns: 0, 1 and 2. There is nothing at index 2.",
      }),
      predict: {
        code: "xs = [\"a\", \"b\"]\nfor i in range(len(xs) + 1):\n    print(xs[i])",
        choices: [
          { id: "a", text: "prints a, b, then IndexError", correct: true },
          { id: "b", text: "prints a and b only", misconceptionId: "offby.len", whyWrong: "The + 1 makes the loop go one step too far. After a and b it asks for xs[2], which is not there." },
          { id: "c", text: "prints nothing", misconceptionId: "offby.len", whyWrong: "The first two turns work and print. The error only comes on the third." },
        ],
      },
    },
    investigate: [
      {
        id: "d21-inv",
        kind: "mcq",
        conceptIds: ["func.call.paren"],
        title: "Did you call it?",
        prompt: "print(load) versus print(load('habits.txt'))",
        estimatedMinutes: 2,
        hintLadder: ladder({
          nudge: "One of the two has brackets after load. What do brackets do?",
          clue: "Without them you only name the function. With them it runs and gives back its result.",
          partial: "The first shows the function itself, the second shows the rows from the file.",
          full: "Answer:\nFirst shows the function; second runs it.\n\nWithout them you only name the function. With them it runs and gives back its result.",
        }),
        choices: [
          { id: "a", text: "First shows the function; second runs it.", correct: true },
          { id: "b", text: "Same output.", misconceptionId: "func.call.paren", whyWrong: "They differ. The first shows a line about the function itself, the second shows what the call returns." },
          { id: "c", text: "print(load) reads the file.", misconceptionId: "func.call.paren", whyWrong: "Without brackets the function never runs, so no file is read." },
        ],
      },
    ],
  },
  try: [
    {
      id: "d21-decomp",
      kind: "blank",
      conceptIds: ["checkpoint.d21"],
      title: "Decompose into 3–5 functions",
      prompt:
        "habits.txt has one word per line. Write at least three functions: clean(line) returns stripped lower text; load(path) returns a list of cleaned nonempty lines, or [] on FileNotFoundError; count_walks(rows) returns how many equal walk. Then load habits.txt, count, and print the integer only.",
      estimatedMinutes: 12,
      fromScratch: true,
      tests: [
        { id: "t1", files: { "habits.txt": "Walk\ntea\nwalk\n" }, expectedStdout: "2\n" },
        { id: "t2", expectedStdout: "0\n" },
      ],
      referenceSolution:
        "def clean(line):\n    return line.strip().lower()\n\ndef load(path):\n    rows = []\n    try:\n        with open(path) as f:\n            for line in f:\n                text = clean(line)\n                if text:\n                    rows.append(text)\n        return rows\n    except FileNotFoundError:\n        return []\n\ndef count_walks(rows):\n    n = 0\n    for row in rows:\n        if row == \"walk\":\n            n = n + 1\n    return n\n\nrows = load(\"habits.txt\")\nprint(count_walks(rows))",
      hintLadder: ladder({
        nudge: "Three jobs, three functions: clean one line, load the file, count the rows.",
        clue: "load calls clean for each line and keeps the lines that are not empty. count_walks goes through the list and returns a number.",
        partial: "def clean(line):\n    return line.strip().lower()",
        full: "Answer:\ndef clean(line):\n    return line.strip().lower()\n\ndef load(path):\n    rows = []\n    try:\n        with open(path) as f:\n            for line in f:\n                text = clean(line)\n                if text:\n                    rows.append(text)\n        return rows\n    except FileNotFoundError:\n        return []\n\ndef count_walks(rows):\n    n = 0\n    for row in rows:\n        if row == \"walk\":\n            n = n + 1\n    return n\n\nrows = load(\"habits.txt\")\nprint(count_walks(rows))\n\nload calls clean for each line and keeps the lines that are not empty. count_walks goes through the list and returns a number.",
      }),
    },
    {
      id: "d21-x-playlist",
      kind: "blank",
      conceptIds: ["checkpoint.d21", "except.handle"],
      title: "Transfer: playlist loop count",
      prompt:
        "Same skill as the habits decompose, new story. songs.txt has one word per line. Write clean(line), load(path) (return [] on FileNotFoundError), and count_loops(rows) for how many equal loop. Load songs.txt, count, print the integer only.",
      estimatedMinutes: 8,
      fromScratch: true,
      isTransfer: true,
      transferOf: "d21-decomp",
      tests: [
        { id: "t1", files: { "songs.txt": "Loop\nverse\nloop\n" }, expectedStdout: "2\n" },
        { id: "t2", expectedStdout: "0\n" },
      ],
      referenceSolution:
        "def clean(line):\n    return line.strip().lower()\n\ndef load(path):\n    rows = []\n    try:\n        with open(path) as f:\n            for line in f:\n                text = clean(line)\n                if text:\n                    rows.append(text)\n        return rows\n    except FileNotFoundError:\n        return []\n\ndef count_loops(rows):\n    n = 0\n    for row in rows:\n        if row == \"loop\":\n            n = n + 1\n    return n\n\nrows = load(\"songs.txt\")\nprint(count_loops(rows))",
      hintLadder: ladder({
        nudge: "You have built this for habits. Which two words change for songs?",
        clue: "clean and load stay the same. The counting function looks for loop, and the file is songs.txt.",
        partial: "if row == \"loop\":",
        full: "Answer:\ndef clean(line):\n    return line.strip().lower()\n\ndef load(path):\n    rows = []\n    try:\n        with open(path) as f:\n            for line in f:\n                text = clean(line)\n                if text:\n                    rows.append(text)\n        return rows\n    except FileNotFoundError:\n        return []\n\ndef count_loops(rows):\n    n = 0\n    for row in rows:\n        if row == \"loop\":\n            n = n + 1\n    return n\n\nrows = load(\"songs.txt\")\nprint(count_loops(rows))\n\nclean and load stay the same. The counting function looks for loop, and the file is songs.txt.",
      }),
    },
    {
      id: "d21-debug",
      kind: "fix-bug",
      conceptIds: ["except.bare", "offby.len", "func.print.return"],
      title: "Debug: ~30 lines, three bugs",
      prompt:
        "habits.txt will contain walk and tea lines. The program should print exactly walks 2. Three bugs are planted, one each: name FileNotFoundError instead of a bare except; stop the loop at len(habits), not len+1; return the count from count_walks instead of printing it. Keep load, count, and report as three functions.",
      estimatedMinutes: 12,
      bugDescription:
        "Three bugs: a bare except, a range that goes one past the last index, and count_walks, which prints but returns None.",
      starterCode: `def load_habits(path):
    rows = []
    try:
        with open(path) as f:
            for line in f:
                text = line.strip().lower()
                if text:
                    rows.append(text)
        return rows
    except:
        return []


def count_walks(habits):
    total = 0
    last = len(habits) + 1
    for i in range(last):
        if habits[i] == "walk":
            total = total + 1
    print(total)


def report(n):
    print("walks", n)


habits = load_habits("habits.txt")
n = count_walks(habits)
report(n)
`,
      tests: [
        {
          id: "t1",
          files: { "habits.txt": "walk\ntea\nwalk\n" },
          expectedStdout: "walks 2\n",
        },
      ],
      referenceSolution: `def load_habits(path):
    rows = []
    try:
        with open(path) as f:
            for line in f:
                text = line.strip().lower()
                if text:
                    rows.append(text)
        return rows
    except FileNotFoundError:
        return []


def count_walks(habits):
    total = 0
    for i in range(len(habits)):
        if habits[i] == "walk":
            total = total + 1
    return total


def report(n):
    print("walks", n)


habits = load_habits("habits.txt")
n = count_walks(habits)
report(n)
`,
      hintLadder: ladder({
        nudge: "Three bugs, one each: the except line, the range stop, and count_walks ending in print.",
        clue: "except FileNotFoundError. range(len(habits)) with no + 1. return total instead of print(total).",
        partial: "except FileNotFoundError:\n    return []\nfor i in range(len(habits)):\n    return total",
        full: "Catch FileNotFoundError, loop with range(len(habits)), and return total from count_walks so report can print walks 2. Keep the three functions split.",
      }),
    },
  ],
  makeItYours: {
    id: "d21-make",
    kind: "blank",
    conceptIds: ["checkpoint.d21"],
    title: "Your word counter",
    prompt:
      "Same loader idea: a file words.txt (tests provide it) and a function that returns how many lines equal tea. Print that integer. Use FileNotFoundError → 0 if you like (not required here).",
    estimatedMinutes: 6,
    fromScratch: true,
    contextTag: "recipes",
    tests: [{ id: "t1", files: { "words.txt": "tea\nmint\ntea\n" }, expectedStdout: "2\n" }],
    referenceSolution:
      "def load(path):\n    rows = []\n    with open(path) as f:\n        for line in f:\n            rows.append(line.strip())\n    return rows\n\ndef count_tea(rows):\n    n = 0\n    for row in rows:\n        if row == \"tea\":\n            n = n + 1\n    return n\n\nprint(count_tea(load(\"words.txt\")))",
    hintLadder: ladder({
      nudge: "One function loads the lines, another counts them. Which word do you count?",
      clue: "Strip each line before you store it, or the hidden new line at its end spoils the comparison with \"tea\".",
      partial: "rows.append(line.strip())",
      full: "Answer:\ndef load(path):\n    rows = []\n    with open(path) as f:\n        for line in f:\n            rows.append(line.strip())\n    return rows\n\ndef count_tea(rows):\n    n = 0\n    for row in rows:\n        if row == \"tea\":\n            n = n + 1\n    return n\n\nprint(count_tea(load(\"words.txt\")))\n\nStrip each line before you store it, or the hidden new line at its end spoils the comparison with \"tea\".",
    }),
    explainBack: {
      prompt: "Name the three bugs from the long file.",
      keyIdeas: ["except", "range", "return"],
    },
  },
  recap: {
    bullets: [
      "Return values; print at the edges.",
      "FileNotFoundError, not except:.",
      "range(len(xs)+1) is an IndexError waiting.",
    ],
    explainBack: {
      prompt: "Why did count_walks printing total break report(n)?",
      keyIdeas: ["None", "return", "print"],
    },
    masteryCheck: [
      {
        id: "d21-c1",
        kind: "mcq",
        conceptIds: ["func.print.return"],
        title: "None on the scoreboard",
        prompt: "n = count_walks(rows) is None. Likely cause?",
        estimatedMinutes: 1,
        hintLadder: ladder({
          nudge: "What does a function hand back when it has no return line?",
          clue: "It hands back None, even if it printed the right number on the way.",
          partial: "Look for a print where a return should be.",
          full: "Answer:\nThe function printed and never returned.\n\nIt hands back None, even if it printed the right number on the way.",
        }),
        choices: [
          { id: "a", text: "The function printed and never returned.", correct: true },
          { id: "b", text: "print always returns the number.", misconceptionId: "func.print.return", whyWrong: "print shows a value on screen but hands back None. The function needs a return line." },
          { id: "c", text: "None means the file was empty only.", whyWrong: "An empty file would give a count of 0. None means that nothing was returned." },
        ],
      },
      {
        id: "d21-c2",
        kind: "mcq",
        conceptIds: ["except.bare"],
        title: "except:",
        prompt: "Bare except: is bad because…",
        estimatedMinutes: 1,
        hintLadder: ladder({
          nudge: "How many kinds of error does a bare except catch?",
          clue: "All of them, also your own typing mistakes and a press of Stop.",
          partial: "It swallows errors that you needed to see.",
          full: "Answer:\nit swallows bugs and interrupts.\n\nAll of them, also your own typing mistakes and a press of Stop.",
        }),
        choices: [
          { id: "a", text: "it swallows bugs and interrupts.", correct: true },
          { id: "b", text: "it is required for files.", misconceptionId: "except.bare", whyWrong: "Files do not need it. Use except FileNotFoundError so that only that problem is caught." },
          { id: "c", text: "it only catches FileNotFoundError.", misconceptionId: "except.bare", whyWrong: "It catches every error, not just that one. That is why real bugs stay hidden." },
        ],
      },
      {
        id: "d21-c3",
        kind: "blank",
        conceptIds: ["func.return"],
        title: "Tiny return check",
        prompt: "def twice(n) returns n * 2. Print twice(6).",
        estimatedMinutes: 2,
        fromScratch: true,
        tests: [{ id: "t1", expectedStdout: "12\n" }],
        referenceSolution: "def twice(n):\n    return n * 2\nprint(twice(6))",
        hintLadder: ladder({
          nudge: "The function gives back a value, and the print is outside it.",
          clue: "Return n * 2 inside the function, then print the call with 6.",
          partial: "print(twice(6))",
          full: "Answer:\ndef twice(n):\n    return n * 2\nprint(twice(6))\n\nReturn n * 2 inside the function, then print the call with 6.",
        }),
      },
    ],
  },
  levelUp: [
    {
      id: "d21-lu",
      kind: "explain",
      conceptIds: ["checkpoint.d21"],
      title: "How you hunt three bugs",
      prompt: "Describe your order: reproduce, locate, fix one, rerun. Two sentences.",
      keywordRule: ["reproduce", "locate", "fix", "rerun"],
      estimatedMinutes: 8,
      hintLadder: ladder({
        nudge: "You have just done it. What did you do first, and what did you do after each change?",
        clue: "See the error with your own eyes, find the line, change one thing, and run it again before the next one.",
        partial: "Try starting with: First I run the program to see the bug, then...",
        full: "A good answer: run it to reproduce the bug, locate the line, fix one thing, and rerun. A wrong None at the end usually means that a return is missing.",
      }),
      explainBack: {
        prompt: "Why fix return before celebrating the loop?",
        keyIdeas: ["None", "IndexError", "except"],
      },
    },
  ],
  tutor: {
    simpler:
      "Five quick predicts, then write small returning functions, then catch a missing file, then repair three known bugs in a longer script.",
    anotherExample: {
      id: "d21-ex2",
      title: "count without the bugs",
      code: "def count_walks(habits):\n    total = 0\n    for item in habits:\n        if item == \"walk\":\n            total = total + 1\n    return total\nprint(count_walks([\"walk\", \"tea\"]))",
      subgoals: [
        { lineStart: 1, lineEnd: 6, label: "loop items, not extra indexes" },
        { lineStart: 7, lineEnd: 7, label: "print the returned 1" },
      ],
      whyItMatters: "Iterating the list directly avoids range(len+1).",
      precomputedOutput: "1",
    },
    reviewYesterday: "The expense file project was the dress rehearsal. Today you split it and debug it.",
  },
};
