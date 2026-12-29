import type { DayContent } from "../../interfaces/content";
import { ladder } from "../ladder";

export const day19: DayContent = {
  id: 19,
  week: 3,
  kind: "lesson",
  title: "Files in the sandbox, and exceptions",
  subtitle: "Journal pages that might not exist yet",
  skills: ["with-open", "read-write", "FileNotFoundError"],
  conceptIds: ["file.read", "file.write", "except.handle"],
  estimatedMinutes: { core: 38, levelUp: 20 },
  warmup: [
    {
      id: "d19-w1",
      kind: "predict",
      conceptIds: ["mod.math"],
      title: "Yesterday",
      prompt: "What does this code print? Read every line, then pick the matching output.",
      estimatedMinutes: 1,
      hintLadder: ladder({
        nudge: "Stay on this task only: Yesterday.",
        clue: "Apply the lesson idea to “Yesterday”. Not this: 1; 1.2.",
        partial: "The matching choice for “Yesterday” is:\n2",
        full: "Yesterday\nStay on this task only: Yesterday.\n\nAnswer:\n2",
      }),
      predict: {
        code: "import math\nprint(math.ceil(1.2))",
        choices: [
          { id: "a", text: "2", correct: true },
          { id: "b", text: "1", misconceptionId: "int.div" },
          { id: "c", text: "1.2", misconceptionId: "int.div" },
        ],
      },
    },
    {
      id: "d19-w2",
      kind: "mcq",
      conceptIds: ["file.close"],
      title: "Why with?",
      prompt: "Why prefer with open(path) as f: over f = open(path)?",
      estimatedMinutes: 1,
      hintLadder: ladder({
        nudge: "with open(...) closes the file for you, even when something inside fails.",
        clue: "Open the file with with so it closes when the block ends. Not this: open() already closes when you print.; with is only for writing, not reading..",
        partial: "The matching choice for “Why with?” is:\nwith closes the file even if an error happens.",
        full: "Why with?\nOpen the file with with so it closes when the block ends.\n\nAnswer:\nwith closes the file even if an error happens.",
      }),
      choices: [
        { id: "a", text: "with closes the file even if an error happens.", correct: true },
        { id: "b", text: "open() already closes when you print.", misconceptionId: "file.close" },
        { id: "c", text: "with is only for writing, not reading.", misconceptionId: "file.close" },
      ],
    },
    {
      id: "d19-w3",
      kind: "mcq",
      conceptIds: ["except.bare"],
      title: "Which except?",
      prompt: "The file might be missing. What should you catch?",
      estimatedMinutes: 1,
      hintLadder: ladder({
        nudge: "Name the error you expect, such as FileNotFoundError. A bare except hides other bugs.",
        clue: "Catch the specific error the prompt names. Not this: except:; nothing — missing files return None.",
        partial: "The matching choice for “Which except?” is:\nexcept FileNotFoundError:",
        full: "Which except?\nCatch the specific error the prompt names.\n\nAnswer:\nexcept FileNotFoundError:",
      }),
      choices: [
        { id: "a", text: "except FileNotFoundError:", correct: true },
        { id: "b", text: "except:", misconceptionId: "except.bare" },
        { id: "c", text: "nothing — missing files return None", misconceptionId: "dict.key.missing" },
      ],
    },
      ],
  learn: {
    bigIdea: "Files are extra memory on disk. with open reads or writes; try/except FileNotFoundError handles a missing path.",
    plainEnglish:
      "Your journal lives in notes.txt inside the sandbox. with open('notes.txt', 'w') as f: f.write('today: walk\\n') creates or overwrites. with open('notes.txt') as f: print(f.read()) shows it back. If you guess the wrong filename, Python raises FileNotFoundError — catch that specific type and print a friendly line. A bare except: hides bugs you still wanted to see.",
    analogy: {
      setup: "A paper notebook in a locker. with is borrowing the notebook and putting it back. FileNotFoundError is an empty locker.",
      mapping: "The locker is the sandbox path. write is ink. read is looking at the page. except is what you do when the locker is empty.",
    },
    whyItMatters: "Tomorrow's project saves a habit or expense file. Week 4 capstone will too.",
    workedExample: {
      id: "d19-ex",
      title: "Write a journal line, then read it",
      code: "with open(\"notes.txt\", \"w\") as f:\n    f.write(\"today: walk\\n\")\nwith open(\"notes.txt\") as f:\n    print(f.read())",
      subgoals: [
        { lineStart: 1, lineEnd: 2, label: "open for write; ink one line" },
        { lineStart: 3, lineEnd: 4, label: "open for read; show the page" },
      ],
      whyItMatters: "Two with blocks: one to write, one to read. Each closes its handle.",
      precomputedOutput: "today: walk\n",
      precomputedTrace: [
        { line: 1, locals: {}, stdout: "" },
        { line: 2, locals: {}, stdout: "" },
        { line: 4, locals: {}, stdout: "today: walk\n" },
      ],
    },
  },
  see: {
    predict: {
      id: "d19-pred",
      kind: "predict",
      conceptIds: ["except.handle"],
      title: "Predict before you run",
      prompt: "nope.txt does not exist. What prints?",
      estimatedMinutes: 2,
      hintLadder: ladder({
        nudge: "Stay on this task only: Predict before you run.",
        clue: "Apply the lesson idea to “Predict before you run”. Not this: crash with a long traceback; empty string.",
        partial: "The matching choice for “Predict before you run” is:\nmissing",
        full: "Predict before you run\nStay on this task only: Predict before you run.\n\nAnswer:\nmissing",
      }),
      predict: {
        code: "try:\n    open(\"nope.txt\").read()\nexcept FileNotFoundError:\n    print(\"missing\")",
        choices: [
          { id: "a", text: "missing", correct: true },
          { id: "b", text: "crash with a long traceback", misconceptionId: "except.bare" },
          { id: "c", text: "empty string", misconceptionId: "print.sep.concat" },
        ],
      },
    },
    investigate: [
      {
        id: "d19-inv",
        kind: "mcq",
        conceptIds: ["except.bare"],
        title: "Bare except is a net",
        prompt: "Why is except: a poor default?",
        estimatedMinutes: 2,
        hintLadder: ladder({
          nudge: "Name the error you expect, such as FileNotFoundError. A bare except hides other bugs.",
          clue: "Catch the specific error the prompt names. Not this: It is the recommended sandbox style.; It only catches FileNotFoundError anyway..",
          partial: "The matching choice for “Bare except is a net” is:\nIt also catches interrupts and bugs you wanted to see.",
          full: "Bare except is a net\nCatch the specific error the prompt names.\n\nAnswer:\nIt also catches interrupts and bugs you wanted to see.",
        }),
        choices: [
          { id: "a", text: "It also catches interrupts and bugs you wanted to see.", correct: true },
          { id: "b", text: "It is the recommended sandbox style.", misconceptionId: "except.bare" },
          { id: "c", text: "It only catches FileNotFoundError anyway.", misconceptionId: "except.bare" },
        ],
      },
    ],
  },
  try: [
        {
      id: "d19-fix",
      kind: "fix-bug",
      conceptIds: ["except.bare"],
      title: "Too wide a net",
      prompt: "If the file is missing, print missing. Catch FileNotFoundError, not a bare except. Read journal.txt when it exists (tests provide it).",
      estimatedMinutes: 5,
      starterCode:
        "try:\n    with open(\"journal.txt\") as f:\n        print(f.read())\nexcept:\n    print(\"missing\")",
      bugDescription: "except.bare: name FileNotFoundError so other bugs still surface.",
      tests: [
        { id: "t1", files: { "journal.txt": "rain\n" }, expectedStdout: "rain\n" },
        { id: "t2", expectedStdout: "missing\n" },
      ],
      codeRules: [
        {
          mustMatch: "except[^:\\n]*FileNotFoundError",
          message: "The output is right, but the net is still too wide. Name the error: except FileNotFoundError:",
        },
      ],
      referenceSolution:
        "try:\n    with open(\"journal.txt\") as f:\n        print(f.read())\nexcept FileNotFoundError:\n    print(\"missing\")",
      hintLadder: ladder({
        nudge: "Name the error you expect, such as FileNotFoundError. A bare except hides other bugs.",
        clue: "Catch the specific error the prompt names. If the file is missing, print missing. Catch FileNotFoundError, not a bare except. Read journal.txt when it exists (tests provide it).",
        partial: "A line from this solution:\nexcept FileNotFoundError:",
        full: "Too wide a net\nCatch the specific error the prompt names.\n\nAnswer:\ntry:\n    with open(\"journal.txt\") as f:\n        print(f.read())\nexcept FileNotFoundError:\n    print(\"missing\")",
      }),
    },
    {
      id: "d19-blank",
      kind: "blank",
      conceptIds: ["file.write"],
      title: "From scratch: write then read",
      prompt: "Write the text walk\\n into notes.txt using with open in write mode. Then read it back and print the contents.",
      estimatedMinutes: 7,
      fromScratch: true,
      starterCode: "",
      tests: [{ id: "t1", expectedStdout: "walk\n" }],
      referenceSolution:
        "with open(\"notes.txt\", \"w\") as f:\n    f.write(\"walk\\n\")\nwith open(\"notes.txt\") as f:\n    print(f.read(), end=\"\")",
      hintLadder: ladder({
        nudge: "Stay on this task only: From scratch: write then read.",
        clue: "Apply the lesson idea to “From scratch: write then read”. Write the text walk\\n into notes.txt using with open in write mode. Then read it back and print the contents.",
        partial: "A line from this solution:\nprint(f.read(), end=\"\")",
        full: "From scratch: write then read\nStay on this task only: From scratch: write then read.\n\nAnswer:\nwith open(\"notes.txt\", \"w\") as f:\n    f.write(\"walk\\n\")\nwith open(\"notes.txt\") as f:\n    print(f.read(), end=\"\")",
      }),
    },
    {
      id: "d19-x",
      kind: "blank",
      conceptIds: ["except.handle"],
      title: "Transfer: missing playlist",
      prompt: "Try to open songs.txt and print its text. If FileNotFoundError, print no-playlist. Tests: one with a file, one without.",
      estimatedMinutes: 6,
      fromScratch: true,
      isTransfer: true,
      transferOf: "d19-fix",
      tests: [
        { id: "t1", files: { "songs.txt": "night bus\n" }, expectedStdout: "night bus\n" },
        { id: "t2", expectedStdout: "no-playlist\n" },
      ],
      referenceSolution:
        "try:\n    with open(\"songs.txt\") as f:\n        print(f.read())\nexcept FileNotFoundError:\n    print(\"no-playlist\")",
      hintLadder: ladder({
        nudge: "Stay on this task only: Transfer: missing playlist.",
        clue: "Apply the lesson idea to “Transfer: missing playlist”. Try to open songs.txt and print its text. If FileNotFoundError, print no-playlist. Tests: one with a file, one without.",
        partial: "A line from this solution:\nprint(f.read())",
        full: "Transfer: missing playlist\nStay on this task only: Transfer: missing playlist.\n\nAnswer:\ntry:\n    with open(\"songs.txt\") as f:\n        print(f.read())\nexcept FileNotFoundError:\n    print(\"no-playlist\")",
      }),
    },
  ],
  makeItYours: {
    id: "d19-make",
    kind: "blank",
    conceptIds: ["file.write"],
    title: "One line about today",
    prompt: "Write a single line of your own into today.txt, then read and print it. Tests only require a newline in the output.",
    estimatedMinutes: 5,
    fromScratch: true,
    contextTag: "journal",
    tests: [{ id: "t1", expectedStdoutContains: ["\n"] }],
    referenceSolution:
      "with open(\"today.txt\", \"w\") as f:\n    f.write(\"tea and rain\\n\")\nwith open(\"today.txt\") as f:\n    print(f.read())",
    hintLadder: ladder({
      nudge: "Stay on this task only: One line about today.",
      clue: "Apply the lesson idea to “One line about today”. Write a single line of your own into today.txt, then read and print it. Tests only require a newline in the output.",
      partial: "A line from this solution:\nprint(f.read())",
      full: "One line about today\nStay on this task only: One line about today.\n\nAnswer:\nwith open(\"today.txt\", \"w\") as f:\n    f.write(\"tea and rain\\n\")\nwith open(\"today.txt\") as f:\n    print(f.read())",
    }),
    explainBack: {
      prompt: "Why catch FileNotFoundError instead of except:?",
      keyIdeas: ["specific", "bugs", "interrupt"],
    },
  },
  recap: {
    bullets: [
      "with open(...) as f: closes the file for you.",
      "Write mode 'w' replaces the file; default open is read.",
      "except FileNotFoundError: is the missing-page handler.",
    ],
    explainBack: {
      prompt: "What goes wrong if you never close a file and why with helps?",
      keyIdeas: ["handle", "cleanup", "with"],
    },
    masteryCheck: [
      {
        id: "d19-c1",
        kind: "predict",
        conceptIds: ["file.read"],
        title: "Predict",
        prompt: "After writing hi\\n and reading, output?",
        estimatedMinutes: 1,
        hintLadder: ladder({
          nudge: "Stay on this task only: Predict.",
          clue: "Apply the lesson idea to “Predict”. Not this: t.txt; nothing.",
          partial: "The matching choice for “Predict” is:\nhi",
          full: "Predict\nStay on this task only: Predict.\n\nAnswer:\nhi",
        }),
        predict: {
          code: "with open(\"t.txt\", \"w\") as f:\n    f.write(\"hi\\n\")\nwith open(\"t.txt\") as f:\n    print(f.read())",
          choices: [
            { id: "a", text: "hi", correct: true },
            { id: "b", text: "t.txt", misconceptionId: "file.close" },
            { id: "c", text: "nothing", misconceptionId: "except.bare" },
          ],
        },
      },
      {
        id: "d19-c2",
        kind: "mcq",
        conceptIds: ["file.close"],
        title: "print does not close",
        prompt: "True or false: printing a file object closes it.",
        estimatedMinutes: 1,
        hintLadder: ladder({
          nudge: "with open(...) closes the file for you, even when something inside fails.",
          clue: "Open the file with with so it closes when the block ends. Not this: True — print is enough.; Only in write mode..",
          partial: "The matching choice for “print does not close” is:\nFalse — use with or f.close().",
          full: "print does not close\nOpen the file with with so it closes when the block ends.\n\nAnswer:\nFalse — use with or f.close().",
        }),
        choices: [
          { id: "a", text: "False — use with or f.close().", correct: true },
          { id: "b", text: "True — print is enough.", misconceptionId: "file.close" },
          { id: "c", text: "Only in write mode.", misconceptionId: "file.close" },
        ],
      },
            {
              id: "d19-c3",
              kind: "blank",
              conceptIds: ["except.handle"],
              title: "Friendly miss",
              prompt: "Try to read ghost.txt. On FileNotFoundError print gone.",
              estimatedMinutes: 3,
              fromScratch: true,
              tests: [{ id: "t1", expectedStdout: "gone\n" }],
              referenceSolution:
                "try:\n    with open(\"ghost.txt\") as f:\n        print(f.read())\nexcept FileNotFoundError:\n    print(\"gone\")",
              hintLadder: ladder({
                nudge: "Stay on this task only: Friendly miss.",
                clue: "Apply the lesson idea to “Friendly miss”. Try to read ghost.txt. On FileNotFoundError print gone.",
                partial: "A line from this solution:\nprint(f.read())",
                full: "Friendly miss\nStay on this task only: Friendly miss.\n\nAnswer:\ntry:\n    with open(\"ghost.txt\") as f:\n        print(f.read())\nexcept FileNotFoundError:\n    print(\"gone\")",
              }),
            },
    ],
  },
  levelUp: [
    {
          id: "d19-w4",
          kind: "predict",
          conceptIds: ["except.handle"],
          title: "Missing page",
          prompt: "If notes.txt is absent, what prints?",
          estimatedMinutes: 1,
          hintLadder: ladder({
            nudge: "Stay on this task only: Missing page.",
            clue: "Apply the lesson idea to “Missing page”. Not this: crash; None.",
            partial: "The matching choice for “Missing page” is:\nempty",
            full: "Missing page\nStay on this task only: Missing page.\n\nAnswer:\nempty",
          }),
          predict: {
            code: "try:\n    with open(\"nope.txt\") as f:\n        print(f.read())\nexcept FileNotFoundError:\n    print(\"empty\")",
            choices: [
              { id: "a", text: "empty", correct: true },
              { id: "b", text: "crash", misconceptionId: "except.bare" },
              { id: "c", text: "None", misconceptionId: "func.print.return" },
            ],
          },
        },
{
      id: "d19-parsons",
      kind: "parsons",
      conceptIds: ["file.read"],
      title: "Read or say missing",
      prompt: "Try to read notes.txt with with-open; on FileNotFoundError print missing.",
      estimatedMinutes: 6,
      hintLadder: ladder({
        nudge: "Stay on this task only: Read or say missing.",
        clue: "Apply the lesson idea to “Read or say missing”. Try to read notes.txt with with-open; on FileNotFoundError print missing.",
        partial: "A line from this solution:\nprint(f.read())",
        full: "Read or say missing\nStay on this task only: Read or say missing.\n\nAnswer:\ntry:\n    with open(\"notes.txt\") as f:\n        print(f.read())\nexcept FileNotFoundError:\n    print(\"missing\")",
      }),
      parsons: {
        blocks: [
          { id: "p1", text: "try:", indent: 0 },
          { id: "p2", text: "with open(\"notes.txt\") as f:", indent: 1 },
          { id: "p3", text: "print(f.read())", indent: 2 },
          { id: "p4", text: "except FileNotFoundError:", indent: 0 },
          { id: "p5", text: "print(\"missing\")", indent: 1 },
          { id: "p6", text: "except:", indent: 0, distractor: true, misconceptionId: "except.bare" },
          { id: "p7", text: "f = open(\"notes.txt\")", indent: 1, distractor: true, misconceptionId: "file.close" },
        ],
        solution: ["p1", "p2", "p3", "p4", "p5"],
      },
    },
    {
      id: "d19-lu",
      kind: "blank",
      conceptIds: ["file.write"],
      title: "Append a second thought",
      prompt: "Write 'one\\n' with 'w', then append 'two\\n' with 'a', then print the whole file.",
      estimatedMinutes: 10,
      fromScratch: true,
      tests: [{ id: "t1", expectedStdout: "one\ntwo\n" }],
      referenceSolution:
        "with open(\"log.txt\", \"w\") as f:\n    f.write(\"one\\n\")\nwith open(\"log.txt\", \"a\") as f:\n    f.write(\"two\\n\")\nwith open(\"log.txt\") as f:\n    print(f.read(), end=\"\")",
      hintLadder: ladder({
        nudge: "Stay on this task only: Append a second thought.",
        clue: "Apply the lesson idea to “Append a second thought”. Write 'one\\n' with 'w', then append 'two\\n' with 'a', then print the whole file.",
        partial: "A line from this solution:\nprint(f.read(), end=\"\")",
        full: "Append a second thought\nStay on this task only: Append a second thought.\n\nAnswer:\nwith open(\"log.txt\", \"w\") as f:\n    f.write(\"one\\n\")\nwith open(\"log.txt\", \"a\") as f:\n    f.write(\"two\\n\")\nwith open(\"log.txt\") as f:\n    print(f.read(), end=\"\")",
      }),
    },
  ],
  tutor: {
    simpler:
      "with open('name.txt') as f: then f.read() or f.write(...). If it might be missing, try and except FileNotFoundError.",
    anotherExample: {
      id: "d19-ex2",
      title: "Expense scrap",
      code: "with open(\"exp.txt\", \"w\") as f:\n    f.write(\"bus 3\\n\")\nwith open(\"exp.txt\") as f:\n    print(f.read())",
      subgoals: [
        { lineStart: 1, lineEnd: 2, label: "save a scrap" },
        { lineStart: 3, lineEnd: 4, label: "read it back" },
      ],
      whyItMatters: "Same with-open, money instead of journal mood.",
      precomputedOutput: "bus 3\n",
    },
    reviewYesterday: "Modules were toolboxes you import. Files are pages you open, then must close — with does that.",
  },
};
