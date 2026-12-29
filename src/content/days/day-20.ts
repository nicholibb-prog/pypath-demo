import type { DayContent } from "../../interfaces/content";
import { ladder } from "../ladder";

export const day20: DayContent = {
  id: 20,
  week: 3,
  kind: "project",
  title: "Project: expense file",
  subtitle: "A tiny ledger on disk",
  skills: ["project", "files", "parsing-lines", "totals"],
  conceptIds: ["project.expense", "file.read", "except.handle"],
  estimatedMinutes: { core: 40, levelUp: 18 },
  warmup: [
    {
      id: "d20-w1",
      kind: "predict",
      conceptIds: ["file.read"],
      title: "Yesterday's with",
      prompt: "If data.txt holds bus 3\\n, what shape is the read?",
      estimatedMinutes: 1,
      hintLadder: ladder({
        nudge: "Stay on this task only: Yesterday's with.",
        clue: "Apply the lesson idea to “Yesterday's with”. Not this: 3; Error.",
        partial: "The matching choice for “Yesterday's with” is:\nbus 3",
        full: "Yesterday's with\nStay on this task only: Yesterday's with.\n\nAnswer:\nbus 3",
      }),
      predict: {
        code: "with open(\"data.txt\", \"w\") as f:\n    f.write(\"bus 3\\n\")\nwith open(\"data.txt\") as f:\n    print(f.read())",
        choices: [
          { id: "a", text: "bus 3", correct: true },
          { id: "b", text: "3", misconceptionId: "file.close" },
          { id: "c", text: "Error", misconceptionId: "except.bare" },
        ],
      },
    },
    {
      id: "d20-w2",
      kind: "mcq",
      conceptIds: ["input.str"],
      title: "File text is still text",
      prompt: "After parts = 'bus 3'.split(), what type is parts[1] before int()?",
      estimatedMinutes: 1,
      hintLadder: ladder({
        nudge: "input() always hands you text. int() is what turns that text into a number.",
        clue: "Keep the text as text until you actually need a number, then wrap it in int(). Not this: int, because it looks like a number.; None.",
        partial: "The matching choice for “File text is still text” is:\nstr — you must int() before adding.",
        full: "File text is still text\nKeep the text as text until you actually need a number, then wrap it in int().\n\nAnswer:\nstr — you must int() before adding.",
      }),
      choices: [
        { id: "a", text: "str — you must int() before adding.", correct: true },
        { id: "b", text: "int, because it looks like a number.", misconceptionId: "input.str" },
        { id: "c", text: "None", misconceptionId: "func.print.return" },
      ],
    },
    {
      id: "d20-w3",
      kind: "mcq",
      conceptIds: ["except.handle"],
      title: "Missing ledger",
      prompt: "If expenses.txt is not there, what do you catch?",
      estimatedMinutes: 1,
      hintLadder: ladder({
        nudge: "Stay on this task only: Missing ledger.",
        clue: "Apply the lesson idea to “Missing ledger”. Not this: bare except; KeyError.",
        partial: "The matching choice for “Missing ledger” is:\nFileNotFoundError",
        full: "Missing ledger\nStay on this task only: Missing ledger.\n\nAnswer:\nFileNotFoundError",
      }),
      choices: [
        { id: "a", text: "FileNotFoundError", correct: true },
        { id: "b", text: "bare except", misconceptionId: "except.bare" },
        { id: "c", text: "KeyError", misconceptionId: "dict.key.missing" },
      ],
    },
  ],
  learn: {
    bigIdea: "An expense tracker is a file of lines, a running total, and an optional missing-file path.",
    plainEnglish:
      "Each line looks like bus 3 or lunch 12 — a word, a space, an integer. Open expenses.txt with with, loop the lines, split, convert the amount with int, add. Print the integer total. If the project asks you to survive a missing file, except FileNotFoundError and print 0. There is no bank API; the sandbox file is the whole world.",
    analogy: {
      setup: "A paper envelope of receipts in a desk drawer.",
      mapping: "The drawer is the sandbox. Each receipt is a line. Adding them with a pencil is the loop. An empty drawer is FileNotFoundError.",
    },
    whyItMatters: "Tomorrow's checkpoint will ask you to split this into functions and debug a 30-line version.",
    workedExample: {
      id: "d20-ex",
      title: "Two receipts",
      code: "total = 0\nwith open(\"expenses.txt\") as f:\n    for line in f:\n        parts = line.split()\n        total = total + int(parts[1])\nprint(total)",
      subgoals: [
        { lineStart: 1, lineEnd: 1, label: "start the pencil total at 0" },
        { lineStart: 2, lineEnd: 5, label: "open, split, int, add" },
        { lineStart: 6, lineEnd: 6, label: "print once" },
      ],
      whyItMatters: "split() turns 'bus 3' into ['bus', '3']; int turns '3' into 3.",
      precomputedOutput: "15",
    },
  },
  see: {
    predict: {
      id: "d20-pred",
      kind: "predict",
      conceptIds: ["project.expense"],
      title: "Predict before you run",
      prompt: "File is: bus 3\\nlunch 12\\n  Total?",
      estimatedMinutes: 2,
      hintLadder: ladder({
        nudge: "Stay on this task only: Predict before you run.",
        clue: "Apply the lesson idea to “Predict before you run”. Not this: 312; buslunch.",
        partial: "The matching choice for “Predict before you run” is:\n15",
        full: "Predict before you run\nStay on this task only: Predict before you run.\n\nAnswer:\n15",
      }),
      predict: {
        code: "total = 0\nfor line in [\"bus 3\", \"lunch 12\"]:\n    parts = line.split()\n    total = total + int(parts[1])\nprint(total)",
        choices: [
          { id: "a", text: "15", correct: true },
          { id: "b", text: "312", misconceptionId: "str.concat.num" },
          { id: "c", text: "buslunch", misconceptionId: "print.sep.concat" },
        ],
      },
    },
    investigate: [
      {
        id: "d20-inv",
        kind: "mcq",
        conceptIds: ["str.concat.num"],
        title: "Add, don't glue",
        prompt: "If you forget int() and do total + parts[1] with total starting at 0?",
        estimatedMinutes: 2,
        hintLadder: ladder({
          nudge: "You cannot glue a number onto a string with +. Convert with str() or use an f-string.",
          clue: "Convert the number, or use an f-string, before you join it to text. Not this: It concatenates to '03'.; Python int()s automatically..",
          partial: "The matching choice for “Add, don't glue” is:\nTypeError — int plus str.",
          full: "Add, don't glue\nConvert the number, or use an f-string, before you join it to text.\n\nAnswer:\nTypeError — int plus str.",
        }),
        choices: [
          { id: "a", text: "TypeError — int plus str.", correct: true },
          { id: "b", text: "It concatenates to '03'.", misconceptionId: "str.concat.num" },
          { id: "c", text: "Python int()s automatically.", misconceptionId: "input.str" },
        ],
      },
    ],
  },
  try: [
        {
      id: "d20-fix",
      kind: "fix-bug",
      conceptIds: ["file.close"],
      title: "Use with, not a dangling open",
      prompt: "Total expenses.txt (tests provide bus 3 and lunch 12). Switch to with open so the handle closes.",
      estimatedMinutes: 5,
      starterCode:
        "total = 0\nf = open(\"expenses.txt\")\nfor line in f:\n    parts = line.split()\n    total = total + int(parts[1])\nprint(total)",
      bugDescription: "file.close: prefer with open(...) as f: so the file closes even if a line is messy.",
      tests: [
        {
          id: "t1",
          files: { "expenses.txt": "bus 3\nlunch 12\n" },
          expectedStdout: "15\n",
        },
      ],
      codeRules: [
        {
          mustMatch: "\\bwith\\s+open\\s*\\(",
          message: "The total is right, but the file is never closed. Start the block with: with open(\"expenses.txt\") as f:",
        },
      ],
      referenceSolution:
        "total = 0\nwith open(\"expenses.txt\") as f:\n    for line in f:\n        parts = line.split()\n        total = total + int(parts[1])\nprint(total)",
      hintLadder: ladder({
        nudge: "with open(...) closes the file for you, even when something inside fails.",
        clue: "Open the file with with so it closes when the block ends. Total expenses.txt (tests provide bus 3 and lunch 12). Switch to with open so the handle closes.",
        partial: "A line from this solution:\nwith open(\"expenses.txt\") as f:",
        full: "Use with, not a dangling open\nOpen the file with with so it closes when the block ends.\n\nAnswer:\ntotal = 0\nwith open(\"expenses.txt\") as f:\n    for line in f:\n        parts = line.split()\n        total = total + int(parts[1])\nprint(total)",
      }),
    },
    {
      id: "d20-blank",
      kind: "blank",
      conceptIds: ["project.expense"],
      title: "Build the tracker",
      prompt:
        "Read expenses.txt. Each line: label, space, integer. Print the sum of the integers. Tests ship the file.",
      estimatedMinutes: 10,
      fromScratch: true,
      starterCode: "",
      tests: [
        { id: "t1", files: { "expenses.txt": "bus 3\nlunch 12\n" }, expectedStdout: "15\n" },
        { id: "t2", files: { "expenses.txt": "tea 4\n" }, expectedStdout: "4\n" },
      ],
      referenceSolution:
        "total = 0\nwith open(\"expenses.txt\") as f:\n    for line in f:\n        parts = line.split()\n        total = total + int(parts[1])\nprint(total)",
      hintLadder: ladder({
        nudge: "Stay on this task only: Build the tracker.",
        clue: "Apply the lesson idea to “Build the tracker”. Read expenses.txt. Each line: label, space, integer. Print the sum of the integers. Tests ship the file.",
        partial: "A line from this solution:\nprint(total)",
        full: "Build the tracker\nStay on this task only: Build the tracker.\n\nAnswer:\ntotal = 0\nwith open(\"expenses.txt\") as f:\n    for line in f:\n        parts = line.split()\n        total = total + int(parts[1])\nprint(total)",
      }),
    },
    {
      id: "d20-x",
      kind: "blank",
      conceptIds: ["except.handle"],
      title: "Transfer: missing file prints 0",
      prompt: "Same totaling, but if expenses.txt is missing print 0 instead of crashing.",
      estimatedMinutes: 7,
      fromScratch: true,
      isTransfer: true,
      transferOf: "d20-blank",
      tests: [
        { id: "t1", files: { "expenses.txt": "jam 5\n" }, expectedStdout: "5\n" },
        { id: "t2", expectedStdout: "0\n" },
      ],
      referenceSolution:
        "total = 0\ntry:\n    with open(\"expenses.txt\") as f:\n        for line in f:\n            parts = line.split()\n            total = total + int(parts[1])\nexcept FileNotFoundError:\n    total = 0\nprint(total)",
      hintLadder: ladder({
        nudge: "Stay on this task only: Transfer: missing file prints 0.",
        clue: "Apply the lesson idea to “Transfer: missing file prints 0”. Same totaling, but if expenses.txt is missing print 0 instead of crashing.",
        partial: "A line from this solution:\nprint(total)",
        full: "Transfer: missing file prints 0\nStay on this task only: Transfer: missing file prints 0.\n\nAnswer:\ntotal = 0\ntry:\n    with open(\"expenses.txt\") as f:\n        for line in f:\n            parts = line.split()\n            total = total + int(parts[1])\nexcept FileNotFoundError:\n    total = 0\nprint(total)",
      }),
    },
  ],
  makeItYours: {
    id: "d20-make",
    kind: "blank",
    conceptIds: ["file.write"],
    title: "Write your own two receipts",
    prompt:
      "Create expenses.txt with two lines you invent (label then integer). Read it back and print the total. Tests only check that a number is printed.",
    estimatedMinutes: 8,
    fromScratch: true,
    contextTag: "budgeting",
    tests: [{ id: "t1", expectedStdoutContains: ["\n"] }],
    referenceSolution:
      "with open(\"expenses.txt\", \"w\") as f:\n    f.write(\"bus 3\\n\")\n    f.write(\"tea 4\\n\")\ntotal = 0\nwith open(\"expenses.txt\") as f:\n    for line in f:\n        total = total + int(line.split()[1])\nprint(total)",
    hintLadder: ladder({
      nudge: "Stay on this task only: Write your own two receipts.",
      clue: "Apply the lesson idea to “Write your own two receipts”. Create expenses.txt with two lines you invent (label then integer). Read it back and print the total. Tests only check that a number is…",
      partial: "A line from this solution:\nprint(total)",
      full: "Write your own two receipts\nStay on this task only: Write your own two receipts.\n\nAnswer:\nwith open(\"expenses.txt\", \"w\") as f:\n    f.write(\"bus 3\\n\")\n    f.write(\"tea 4\\n\")\ntotal = 0\nwith open(\"expenses.txt\") as f:\n    for line in f:\n        total = total + int(line.split()[1])\nprint(total)",
    }),
    explainBack: {
      prompt: "Why int(parts[1]) before adding?",
      keyIdeas: ["string", "int", "split"],
    },
  },
  recap: {
    bullets: [
      "A ledger file is lines of text, not numbers, until you int().",
      "with open + for line in f: is the read loop.",
      "FileNotFoundError is the empty-drawer path.",
    ],
    explainBack: {
      prompt: "Walk through totaling bus 3 and lunch 12 from a file.",
      keyIdeas: ["split", "int", "add"],
    },
    masteryCheck: [
      {
        id: "d20-c1",
        kind: "predict",
        conceptIds: ["project.expense"],
        title: "Predict",
        prompt: "Total of tea 4 and jam 5?",
        estimatedMinutes: 1,
        hintLadder: ladder({
          nudge: "Stay on this task only: Predict.",
          clue: "Apply the lesson idea to “Predict”. Not this: 45; tea jam.",
          partial: "The matching choice for “Predict” is:\n9",
          full: "Predict\nStay on this task only: Predict.\n\nAnswer:\n9",
        }),
        predict: {
          code: "total = 0\nfor line in [\"tea 4\", \"jam 5\"]:\n    total = total + int(line.split()[1])\nprint(total)",
          choices: [
            { id: "a", text: "9", correct: true },
            { id: "b", text: "45", misconceptionId: "str.concat.num" },
            { id: "c", text: "tea jam", misconceptionId: "print.sep.concat" },
          ],
        },
      },
      {
        id: "d20-c2",
        kind: "mcq",
        conceptIds: ["except.bare"],
        title: "Keep except tight",
        prompt: "For a missing expenses.txt you should…",
        estimatedMinutes: 1,
        hintLadder: ladder({
          nudge: "Name the error you expect, such as FileNotFoundError. A bare except hides other bugs.",
          clue: "Catch the specific error the prompt names. Not this: except:; ignore errors by not using try.",
          partial: "The matching choice for “Keep except tight” is:\nexcept FileNotFoundError",
          full: "Keep except tight\nCatch the specific error the prompt names.\n\nAnswer:\nexcept FileNotFoundError",
        }),
        choices: [
          { id: "a", text: "except FileNotFoundError", correct: true },
          { id: "b", text: "except:", misconceptionId: "except.bare" },
          { id: "c", text: "ignore errors by not using try", misconceptionId: "except.bare" },
        ],
      },
            {
              id: "d20-c3",
              kind: "blank",
              conceptIds: ["project.expense"],
              title: "One-line ledger",
              prompt: "File will be: water 2\\n  Print the total.",
              estimatedMinutes: 3,
              fromScratch: true,
              tests: [{ id: "t1", files: { "expenses.txt": "water 2\n" }, expectedStdout: "2\n" }],
              referenceSolution:
                "total = 0\nwith open(\"expenses.txt\") as f:\n    for line in f:\n        total = total + int(line.split()[1])\nprint(total)",
              hintLadder: ladder({
                nudge: "Stay on this task only: One-line ledger.",
                clue: "Apply the lesson idea to “One-line ledger”. File will be: water 2\\n Print the total.",
                partial: "A line from this solution:\nprint(total)",
                full: "One-line ledger\nStay on this task only: One-line ledger.\n\nAnswer:\ntotal = 0\nwith open(\"expenses.txt\") as f:\n    for line in f:\n        total = total + int(line.split()[1])\nprint(total)",
              }),
            },
    ],
  },
  levelUp: [
{
      id: "d20-parsons",
      kind: "parsons",
      conceptIds: ["project.expense"],
      title: "Assemble the ledger loop",
      prompt: "Total the amounts in expenses.txt and print.",
      estimatedMinutes: 6,
      hintLadder: ladder({
        nudge: "Stay on this task only: Assemble the ledger loop.",
        clue: "Apply the lesson idea to “Assemble the ledger loop”. Total the amounts in expenses.txt and print.",
        partial: "A line from this solution:\nprint(total)",
        full: "Assemble the ledger loop\nStay on this task only: Assemble the ledger loop.\n\nAnswer:\ntotal = 0\nwith open(\"expenses.txt\") as f:\n    for line in f:\n        parts = line.split()\n        total = total + int(parts[1])\nprint(total)",
      }),
      parsons: {
        blocks: [
          { id: "p1", text: "total = 0", indent: 0 },
          { id: "p2", text: "with open(\"expenses.txt\") as f:", indent: 0 },
          { id: "p3", text: "for line in f:", indent: 1 },
          { id: "p4", text: "parts = line.split()", indent: 2 },
          { id: "p5", text: "total = total + int(parts[1])", indent: 2 },
          { id: "p6", text: "print(total)", indent: 0 },
          { id: "p7", text: "except:", indent: 0, distractor: true, misconceptionId: "except.bare" },
          { id: "p8", text: "total = total + parts[1]", indent: 2, distractor: true, misconceptionId: "input.str" },
        ],
        solution: ["p1", "p2", "p3", "p4", "p5", "p6"],
      },
    },
    {
      id: "d20-lu",
      kind: "blank",
      conceptIds: ["project.habit"],
      title: "Optional: habit stamps",
      prompt:
        "habits.txt has one word per line. Print how many lines equal walk (lowercase already). File is provided.",
      estimatedMinutes: 12,
      fromScratch: true,
      tests: [
        { id: "t1", files: { "habits.txt": "walk\ntea\nwalk\n" }, expectedStdout: "2\n" },
        { id: "t2", files: { "habits.txt": "read\n" }, expectedStdout: "0\n" },
      ],
      referenceSolution:
        "n = 0\nwith open(\"habits.txt\") as f:\n    for line in f:\n        if line.strip() == \"walk\":\n            n = n + 1\nprint(n)",
      hintLadder: ladder({
        nudge: "Stay on this task only: Optional: habit stamps.",
        clue: "Apply the lesson idea to “Optional: habit stamps”. habits.txt has one word per line. Print how many lines equal walk (lowercase already). File is provided.",
        partial: "A line from this solution:\nprint(n)",
        full: "Optional: habit stamps\nStay on this task only: Optional: habit stamps.\n\nAnswer:\nn = 0\nwith open(\"habits.txt\") as f:\n    for line in f:\n        if line.strip() == \"walk\":\n            n = n + 1\nprint(n)",
      }),
    },
  ],
  tutor: {
    simpler:
      "Open the file. For each line, split, int the second piece, add. Print the sum. If the file might be gone, try/except FileNotFoundError.",
    anotherExample: {
      id: "d20-ex2",
      title: "Travel costs",
      code: "total = 0\nfor line in [\"train 20\", \"hostel 40\"]:\n    total = total + int(line.split()[1])\nprint(total)",
      subgoals: [
        { lineStart: 1, lineEnd: 1, label: "zero" },
        { lineStart: 2, lineEnd: 4, label: "same parse, trip story" },
      ],
      whyItMatters: "Identical totaling, suitcase instead of groceries.",
      precomputedOutput: "60",
    },
    reviewYesterday: "You learned with and FileNotFoundError. Today they power a whole mini-app.",
  },
};
