import type { DayContent } from "../../interfaces/content";
import { ladder } from "../ladder";

const L = ladder({
  nudge: "Split work into small functions that return values. Catch FileNotFoundError. Fix three planted bugs in the long file.",
  clue: "clean(line) returns stripped text. load(path) returns a list. count(rows, word) returns an int. report(n) prints.",
  partial: "def load(path):\n    try:\n        with open(path) as f:\n            return [line.strip() for line in f if line.strip()]\n    except FileNotFoundError:\n        return []",
  full: "Checkpoint d21: five predicts, a 3–5 function decomposition, a playlist transfer of the same decompose pattern, and a ~30-line debug with off-by-one, print-vs-return, and a bare except.",
});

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
      hintLadder: L,
      predict: {
        code: "def inc(n):\n    print(n + 1)\nx = inc(3)\nprint(x)",
        choices: [
          { id: "a", text: "4 then None", correct: true },
          { id: "b", text: "4 then 4", misconceptionId: "func.print.return" },
          { id: "c", text: "only None", misconceptionId: "print.sep.concat" },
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
      hintLadder: L,
      predict: {
        code: "n = 5\ndef bump():\n    n = 6\nbump()\nprint(n)",
        choices: [
          { id: "a", text: "5", correct: true },
          { id: "b", text: "6", misconceptionId: "func.scope.global" },
          { id: "c", text: "Error", misconceptionId: "func.scope.global" },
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
      hintLadder: L,
      predict: {
        code: "s = \"walk\"\ns.upper()\nprint(s)",
        choices: [
          { id: "a", text: "walk", correct: true },
          { id: "b", text: "WALK", misconceptionId: "str.immutable" },
          { id: "c", text: "Walk", misconceptionId: "str.immutable" },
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
      hintLadder: L,
      predict: {
        code: "try:\n    open(\"ghost.txt\").read()\nexcept FileNotFoundError:\n    print(\"nope\")",
        choices: [
          { id: "a", text: "nope", correct: true },
          { id: "b", text: "crash", misconceptionId: "except.bare" },
          { id: "c", text: "None", misconceptionId: "dict.key.missing" },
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
      hintLadder: L,
      predict: {
        code: "xs = [\"a\", \"b\"]\nfor i in range(len(xs) + 1):\n    print(xs[i])",
        choices: [
          { id: "a", text: "prints a, b, then IndexError", correct: true },
          { id: "b", text: "prints a and b only", misconceptionId: "offby.len" },
          { id: "c", text: "prints nothing", misconceptionId: "offby.len" },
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
        hintLadder: L,
        choices: [
          { id: "a", text: "First shows the function; second runs it.", correct: true },
          { id: "b", text: "Same output.", misconceptionId: "func.call.paren" },
          { id: "c", text: "print(load) reads the file.", misconceptionId: "func.call.paren" },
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
      hintLadder: L,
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
      hintLadder: L,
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
        "except.bare; offby.len (range last+1); func.print.return (count_walks prints and returns None).",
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
    hintLadder: L,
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
        hintLadder: L,
        choices: [
          { id: "a", text: "The function printed and never returned.", correct: true },
          { id: "b", text: "print always returns the number.", misconceptionId: "func.print.return" },
          { id: "c", text: "None means the file was empty only.", misconceptionId: "func.print.return" },
        ],
      },
      {
        id: "d21-c2",
        kind: "mcq",
        conceptIds: ["except.bare"],
        title: "except:",
        prompt: "Bare except: is bad because…",
        estimatedMinutes: 1,
        hintLadder: L,
        choices: [
          { id: "a", text: "it swallows bugs and interrupts.", correct: true },
          { id: "b", text: "it is required for files.", misconceptionId: "except.bare" },
          { id: "c", text: "it only catches FileNotFoundError.", misconceptionId: "except.bare" },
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
        hintLadder: L,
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
      estimatedMinutes: 8,
      hintLadder: L,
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
