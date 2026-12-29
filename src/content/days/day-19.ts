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
        nudge: "ceil means ceiling. Which whole number is above 1.2?",
        clue: "It goes up to the next whole number, even from just above 1.",
        partial: "Up from 1.2 to the whole number over it.",
        full: "Answer:\n2\n\nIt goes up to the next whole number, even from just above 1.",
      }),
      predict: {
        code: "import math\nprint(math.ceil(1.2))",
        choices: [
          { id: "a", text: "2", correct: true },
          { id: "b", text: "1", whyWrong: "That is what floor does. ceil goes up." },
          { id: "c", text: "1.2", whyWrong: "ceil returns a whole number, so the .2 is gone." },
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
        nudge: "What still has to happen when the program breaks half way through the block?",
        clue: "Leaving the with block closes the file, however you leave it.",
        partial: "You never have to remember f.close().",
        full: "Answer:\nwith closes the file even if an error happens.\n\nLeaving the with block closes the file, however you leave it.",
      }),
      choices: [
        { id: "a", text: "with closes the file even if an error happens.", correct: true },
        { id: "b", text: "open() already closes when you print.", misconceptionId: "file.close", whyWrong: "print only shows things. It never closes a file." },
        { id: "c", text: "with is only for writing, not reading.", whyWrong: "with works for reading and for writing in the same way." },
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
        nudge: "Which error does Python raise for a file that is not there?",
        clue: "Name that one error, so every other problem still shows up.",
        partial: "The error whose name says that the file was not found.",
        full: "Answer:\nexcept FileNotFoundError:\n\nName that one error, so every other problem still shows up.",
      }),
      choices: [
        { id: "a", text: "except FileNotFoundError:", correct: true },
        { id: "b", text: "except:", misconceptionId: "except.bare", whyWrong: "A bare except hides every error, also your own typing mistakes. Name the one you expect." },
        { id: "c", text: "nothing: missing files return None", whyWrong: "open() never gives None. A missing file stops the program with an error." },
      ],
    },
      ],
  learn: {
    bigIdea: "Files are extra memory on disk. with open reads or writes; try/except FileNotFoundError handles a missing path.",
    plainEnglish:
      "Your journal lives in notes.txt inside the sandbox. with open('notes.txt', 'w') as f: f.write('today: walk\\n') creates or overwrites. with open('notes.txt') as f: print(f.read()) shows it back. If you guess the wrong filename, Python raises FileNotFoundError. Catch that specific type and print a friendly line. A bare except: hides bugs you still wanted to see.",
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
        nudge: "open fails on the first line of try. Is that error being caught?",
        clue: "The except names exactly this error, so Python jumps there and goes on.",
        partial: "Only the line under except prints anything.",
        full: "Answer:\nmissing\n\nThe except names exactly this error, so Python jumps there and goes on.",
      }),
      predict: {
        code: "try:\n    open(\"nope.txt\").read()\nexcept FileNotFoundError:\n    print(\"missing\")",
        choices: [
          { id: "a", text: "missing", correct: true },
          { id: "b", text: "crash with a long traceback", whyWrong: "It would crash without the try. Here except FileNotFoundError catches the error." },
          { id: "c", text: "empty string", whyWrong: "There is no file to read, so there is no text either. The print under except runs instead." },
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
          nudge: "Think of all the errors a bare except would catch, not only the one you expect.",
          clue: "It catches everything, even a typing mistake of yours or a press of Stop.",
          partial: "You would see your friendly message and never learn about the real bug.",
          full: "Answer:\nIt also catches interrupts and bugs you wanted to see.\n\nIt catches everything, even a typing mistake of yours or a press of Stop.",
        }),
        choices: [
          { id: "a", text: "It also catches interrupts and bugs you wanted to see.", correct: true },
          { id: "b", text: "It is the recommended sandbox style.", misconceptionId: "except.bare", whyWrong: "It is the habit to avoid. Naming the error is the recommended way." },
          { id: "c", text: "It only catches FileNotFoundError anyway.", misconceptionId: "except.bare", whyWrong: "It catches every error there is. That is exactly the problem." },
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
        nudge: "The program works, but except: catches far too much. Which error do you expect here?",
        clue: "Write the name of the error between except and the colon. Nothing else changes.",
        partial: "except FileNotFoundError:",
        full: "Answer:\ntry:\n    with open(\"journal.txt\") as f:\n        print(f.read())\nexcept FileNotFoundError:\n    print(\"missing\")\n\nWrite the name of the error between except and the colon. Nothing else changes.",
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
        nudge: "Two with blocks: the first writes, the second reads.",
        clue: "The first open needs \"w\". The second needs no mode, because reading is the default.",
        partial: "with open(\"notes.txt\", \"w\") as f:\n    f.write(\"walk\\n\")",
        full: "Answer:\nwith open(\"notes.txt\", \"w\") as f:\n    f.write(\"walk\\n\")\nwith open(\"notes.txt\") as f:\n    print(f.read(), end=\"\")\n\nThe first open needs \"w\". The second needs no mode, because reading is the default.",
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
        nudge: "Put the reading under try and the friendly word under except.",
        clue: "It is the journal exercise with a new file name and a new message.",
        partial: "except FileNotFoundError:\n    print(\"no-playlist\")",
        full: "Answer:\ntry:\n    with open(\"songs.txt\") as f:\n        print(f.read())\nexcept FileNotFoundError:\n    print(\"no-playlist\")\n\nIt is the journal exercise with a new file name and a new message.",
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
      nudge: "Write your line in one with block, then read it in a second one.",
      clue: "\"w\" makes the file. End your line with \\n so that the file ends with a new line.",
      partial: "with open(\"today.txt\", \"w\") as f:",
      full: "Answer:\nwith open(\"today.txt\", \"w\") as f:\n    f.write(\"tea and rain\\n\")\nwith open(\"today.txt\") as f:\n    print(f.read())\n\n\"w\" makes the file. End your line with \\n so that the file ends with a new line.",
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
          nudge: "The first block fills the file. What does the second one print?",
          clue: "read() gives back the text that was written, not the name of the file.",
          partial: "The two letters from the write line.",
          full: "Answer:\nhi\n\nread() gives back the text that was written, not the name of the file.",
        }),
        predict: {
          code: "with open(\"t.txt\", \"w\") as f:\n    f.write(\"hi\\n\")\nwith open(\"t.txt\") as f:\n    print(f.read())",
          choices: [
            { id: "a", text: "hi", correct: true },
            { id: "b", text: "t.txt", whyWrong: "t.txt is only the name of the file. f.read() gives what is inside it." },
            { id: "c", text: "nothing", whyWrong: "The first block closed the file, so the text is safely stored before the second block reads it." },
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
          nudge: "What does print do to the thing it shows?",
          clue: "print only shows. Closing is a separate step, done by with or by close().",
          partial: "The file stays open after a print.",
          full: "Answer:\nFalse: use with or f.close().\n\nprint only shows. Closing is a separate step, done by with or by close().",
        }),
        choices: [
          { id: "a", text: "False: use with or f.close().", correct: true },
          { id: "b", text: "True: print is enough.", misconceptionId: "file.close", whyWrong: "print only shows the object. The file stays open until with ends or you call f.close()." },
          { id: "c", text: "Only in write mode.", whyWrong: "The mode makes no difference. print never closes a file." },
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
                nudge: "The file is never there, but you still need both parts, try and except.",
                clue: "Open and read inside try. The word gone belongs under except.",
                partial: "except FileNotFoundError:\n    print(\"gone\")",
                full: "Answer:\ntry:\n    with open(\"ghost.txt\") as f:\n        print(f.read())\nexcept FileNotFoundError:\n    print(\"gone\")\n\nOpen and read inside try. The word gone belongs under except.",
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
            nudge: "There is no such file. Which line does Python go to next?",
            clue: "The error is caught by name, so the print under except runs.",
            partial: "The word in the last line.",
            full: "Answer:\nempty\n\nThe error is caught by name, so the print under except runs.",
          }),
          predict: {
            code: "try:\n    with open(\"nope.txt\") as f:\n        print(f.read())\nexcept FileNotFoundError:\n    print(\"empty\")",
            choices: [
              { id: "a", text: "empty", correct: true },
              { id: "b", text: "crash", whyWrong: "The error is caught by except FileNotFoundError, so the program ends normally." },
              { id: "c", text: "None", whyWrong: "None is not printed anywhere. The only print that runs shows the word empty." },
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
        nudge: "try, then open, then read. What goes after the block that may fail?",
        clue: "The with line sits inside try, and the print inside with. except is back at the left edge and names the error.",
        partial: "except FileNotFoundError:",
        full: "Answer:\ntry:\n    with open(\"notes.txt\") as f:\n        print(f.read())\nexcept FileNotFoundError:\n    print(\"missing\")\n\nThe with line sits inside try, and the print inside with. except is back at the left edge and names the error.",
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
        nudge: "Three with blocks: write, append, read.",
        clue: "\"w\" starts a new file, \"a\" adds at the end and keeps what is there. Then open it again to read.",
        partial: "with open(\"log.txt\", \"a\") as f:",
        full: "Answer:\nwith open(\"log.txt\", \"w\") as f:\n    f.write(\"one\\n\")\nwith open(\"log.txt\", \"a\") as f:\n    f.write(\"two\\n\")\nwith open(\"log.txt\") as f:\n    print(f.read(), end=\"\")\n\n\"w\" starts a new file, \"a\" adds at the end and keeps what is there. Then open it again to read.",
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
    reviewYesterday: "Modules were toolboxes you import. Files are pages you open, then must close; with does that.",
  },
};
