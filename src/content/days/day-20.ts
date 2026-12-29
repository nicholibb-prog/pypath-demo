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
        nudge: "read() gives back everything that was written.",
        clue: "The file holds one line of text with a word and a digit, and all of it is printed.",
        partial: "The whole line, word included.",
        full: "Answer:\nbus 3\n\nThe file holds one line of text with a word and a digit, and all of it is printed.",
      }),
      predict: {
        code: "with open(\"data.txt\", \"w\") as f:\n    f.write(\"bus 3\\n\")\nwith open(\"data.txt\") as f:\n    print(f.read())",
        choices: [
          { id: "a", text: "bus 3", correct: true },
          { id: "b", text: "3", whyWrong: "read() returns the full text. You would need split() to get the 3 on its own." },
          { id: "c", text: "Error", whyWrong: "The file is written first, so it exists and can be read." },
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
        nudge: "split() cuts text into pieces. What are the pieces made of?",
        clue: "The pieces are still text, also when they look like a number.",
        partial: "parts[1] is '3' with quotes, so it needs int() before you can add it.",
        full: "Answer:\nstr: you must int() before adding.\n\nThe pieces are still text, also when they look like a number.",
      }),
      choices: [
        { id: "a", text: "str: you must int() before adding.", correct: true },
        { id: "b", text: "int, because it looks like a number.", misconceptionId: "input.str", whyWrong: "split only cuts. It never turns digits into numbers. int() does that." },
        { id: "c", text: "None", whyWrong: "split gives a list of texts. parts[1] is the second one, '3'." },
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
        nudge: "The name of the error says what went wrong.",
        clue: "It is about a file that was not found.",
        partial: "Catch the one that starts with File.",
        full: "Answer:\nFileNotFoundError\n\nIt is about a file that was not found.",
      }),
      choices: [
        { id: "a", text: "FileNotFoundError", correct: true },
        { id: "b", text: "bare except", misconceptionId: "except.bare", whyWrong: "A bare except would also hide mistakes in your adding. Name the error you expect." },
        { id: "c", text: "KeyError", whyWrong: "KeyError is for a missing key in a dict. A missing file has its own error." },
      ],
    },
  ],
  learn: {
    bigIdea: "An expense tracker is a file of lines, a running total, and an optional missing-file path.",
    plainEnglish:
      "Each line looks like bus 3 or lunch 12: a word, a space, an integer. Open expenses.txt with with, loop the lines, split, convert the amount with int, add. Print the integer total. If the project asks you to survive a missing file, except FileNotFoundError and print 0. There is no bank API; the sandbox file is the whole world.",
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
        nudge: "What does int(parts[1]) give for each line?",
        clue: "The loop adds the number from each line to total.",
        partial: "3 from the bus, then 12 from the lunch.",
        full: "Answer:\n15\n\nThe loop adds the number from each line to total.",
      }),
      predict: {
        code: "total = 0\nfor line in [\"bus 3\", \"lunch 12\"]:\n    parts = line.split()\n    total = total + int(parts[1])\nprint(total)",
        choices: [
          { id: "a", text: "15", correct: true },
          { id: "b", text: "312", misconceptionId: "str.concat.num", whyWrong: "That would be text joined to text. int() makes them numbers, so + adds." },
          { id: "c", text: "buslunch", whyWrong: "parts[0] is the word and is never used. Only the numbers are added." },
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
          nudge: "total is the number 0 and parts[1] is text. Can + work with both?",
          clue: "Python does not guess whether you want to add or to join, so it stops.",
          partial: "The program ends with a TypeError on that line.",
          full: "Answer:\nTypeError: int plus str.\n\nPython does not guess whether you want to add or to join, so it stops.",
        }),
        choices: [
          { id: "a", text: "TypeError: int plus str.", correct: true },
          { id: "b", text: "It concatenates to '03'.", misconceptionId: "str.concat.num", whyWrong: "Joining needs text on both sides. 0 is a number, so Python stops." },
          { id: "c", text: "Python int()s automatically.", misconceptionId: "input.str", whyWrong: "Python never converts text to a number by itself. You have to write int()." },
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
        nudge: "The file is opened but never closed. Which word closes it for you?",
        clue: "Open it in a with line and move the loop inside, one step to the right.",
        partial: "with open(\"expenses.txt\") as f:",
        full: "Answer:\ntotal = 0\nwith open(\"expenses.txt\") as f:\n    for line in f:\n        parts = line.split()\n        total = total + int(parts[1])\nprint(total)\n\nOpen it in a with line and move the loop inside, one step to the right.",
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
        nudge: "Start a total, open the file, go through its lines, print once at the end.",
        clue: "line.split() gives the label and the number as text. Use int() on the second piece.",
        partial: "parts = line.split()\ntotal = total + int(parts[1])",
        full: "Answer:\ntotal = 0\nwith open(\"expenses.txt\") as f:\n    for line in f:\n        parts = line.split()\n        total = total + int(parts[1])\nprint(total)\n\nline.split() gives the label and the number as text. Use int() on the second piece.",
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
        nudge: "Keep your tracker and wrap the file part in try.",
        clue: "Everything that reads the file goes under try. Under except, set total to 0. Print after both.",
        partial: "except FileNotFoundError:\n    total = 0",
        full: "Answer:\ntotal = 0\ntry:\n    with open(\"expenses.txt\") as f:\n        for line in f:\n            parts = line.split()\n            total = total + int(parts[1])\nexcept FileNotFoundError:\n    total = 0\nprint(total)\n\nEverything that reads the file goes under try. Under except, set total to 0. Print after both.",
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
      nudge: "Write two lines in one with block, then use the tracker loop to read them.",
      clue: "Each line needs a label, a space, a number and \\n at the end.",
      partial: "f.write(\"bus 3\\n\")",
      full: "Answer:\nwith open(\"expenses.txt\", \"w\") as f:\n    f.write(\"bus 3\\n\")\n    f.write(\"tea 4\\n\")\ntotal = 0\nwith open(\"expenses.txt\") as f:\n    for line in f:\n        total = total + int(line.split()[1])\nprint(total)\n\nEach line needs a label, a space, a number and \\n at the end.",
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
          nudge: "Take the number from each text and add them up.",
          clue: "split() cuts at the space and [1] is the second piece, which int() turns into a number.",
          partial: "The sum is 4 + 5.",
          full: "Answer:\n9\n\nsplit() cuts at the space and [1] is the second piece, which int() turns into a number.",
        }),
        predict: {
          code: "total = 0\nfor line in [\"tea 4\", \"jam 5\"]:\n    total = total + int(line.split()[1])\nprint(total)",
          choices: [
            { id: "a", text: "9", correct: true },
            { id: "b", text: "45", misconceptionId: "str.concat.num", whyWrong: "int() makes both numbers, so + adds them. Without int() Python would stop with an error." },
            { id: "c", text: "tea jam", whyWrong: "The words are piece [0]. The code uses piece [1], the number." },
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
          nudge: "You expect one certain error. Say which.",
          clue: "Catch the missing file by name, and let every other error show itself.",
          partial: "Write except and then the full name of the missing-file error.",
          full: "Answer:\nexcept FileNotFoundError\n\nCatch the missing file by name, and let every other error show itself.",
        }),
        choices: [
          { id: "a", text: "except FileNotFoundError", correct: true },
          { id: "b", text: "except:", misconceptionId: "except.bare", whyWrong: "This would also hide a line with no number in it, and you would trust a wrong total." },
          { id: "c", text: "ignore errors by not using try", whyWrong: "Without try the program stops when the file is missing. It has to be caught." },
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
                nudge: "The same loop works for one line as for a hundred.",
                clue: "Start at 0, add the number from each line, print once after the loop.",
                partial: "total = total + int(line.split()[1])",
                full: "Answer:\ntotal = 0\nwith open(\"expenses.txt\") as f:\n    for line in f:\n        total = total + int(line.split()[1])\nprint(total)\n\nStart at 0, add the number from each line, print once after the loop.",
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
        nudge: "Which line has to come before the file is opened, and which one after it is closed?",
        clue: "total = 0 is first. Inside the loop, split the line and then add the number. The print is at the left edge.",
        partial: "parts = line.split()",
        full: "Answer:\ntotal = 0\nwith open(\"expenses.txt\") as f:\n    for line in f:\n        parts = line.split()\n        total = total + int(parts[1])\nprint(total)\n\ntotal = 0 is first. Inside the loop, split the line and then add the number. The print is at the left edge.",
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
        nudge: "Count, do not add up. When should the count go up by 1?",
        clue: "Every line ends with a hidden new line, so use strip() before you compare it with \"walk\".",
        partial: "if line.strip() == \"walk\":",
        full: "Answer:\nn = 0\nwith open(\"habits.txt\") as f:\n    for line in f:\n        if line.strip() == \"walk\":\n            n = n + 1\nprint(n)\n\nEvery line ends with a hidden new line, so use strip() before you compare it with \"walk\".",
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
