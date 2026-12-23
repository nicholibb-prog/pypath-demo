import type { DayContent } from "../../interfaces/content";
import { ladder } from "../ladder";

export const day07: DayContent = {
  id: 7,
  week: 1,
  kind: "checkpoint",
  checkpoint: "d7",
  title: "Checkpoint: week 1 tools",
  subtitle: "Convert, compute, branch — then prove it",
  skills: ["checkpoint", "input", "arithmetic", "conditionals", "debugging"],
  conceptIds: ["checkpoint.d7", "input.str", "if.else", "int.div"],
  estimatedMinutes: { core: 45, levelUp: 10 },
  warmup: [
    {
      id: "d7-p1",
      kind: "predict",
      conceptIds: ["print.basic"],
      title: "Predict 1: strings",
      prompt: "Pass bar (b): what prints?",
      estimatedMinutes: 1,
      hintLadder: ladder({
        nudge: "Stay on this task only: Predict 1: strings.",
        clue: "Apply the lesson idea to “Predict 1: strings”. Not this: Hello PyPath; \"Hello\" \"PyPath\".",
        partial: "The matching choice for “Predict 1: strings” is:\nHello\nPyPath",
        full: "Predict 1: strings\nStay on this task only: Predict 1: strings.\n\nAnswer:\nHello\nPyPath",
      }),
      predict: {
        code: "print(\"Hello\")\nprint(\"PyPath\")",
        choices: [
          { id: "a", text: "Hello\nPyPath", correct: true },
          { id: "b", text: "Hello PyPath", misconceptionId: "print.sep.concat" },
          { id: "c", text: "\"Hello\"\n\"PyPath\"", misconceptionId: "quote.mix" },
        ],
      },
    },
    {
      id: "d7-p2",
      kind: "predict",
      conceptIds: ["int.div"],
      title: "Predict 2: arithmetic",
      prompt: "Pass bar (b): output of both prints?",
      estimatedMinutes: 1,
      hintLadder: ladder({
        nudge: "/ always makes a float. // counts how many whole groups fit.",
        clue: "Use // when you want whole groups, and / when a decimal is right. Not this: 3 3; 3.5 3.5.",
        partial: "The matching choice for “Predict 2: arithmetic” is:\n3.5\n3",
        full: "Predict 2: arithmetic\nUse // when you want whole groups, and / when a decimal is right.\n\nAnswer:\n3.5\n3",
      }),
      predict: {
        code: "print(7 / 2)\nprint(7 // 2)",
        choices: [
          { id: "a", text: "3.5\n3", correct: true },
          { id: "b", text: "3\n3", misconceptionId: "int.div" },
          { id: "c", text: "3.5\n3.5", misconceptionId: "int.div" },
        ],
      },
    },
    {
      id: "d7-p3",
      kind: "predict",
      conceptIds: ["if.else"],
      title: "Predict 3: conditionals",
      prompt: "Pass bar (b): what prints?",
      estimatedMinutes: 1,
      hintLadder: ladder({
        nudge: "if chooses one indented path. == compares; = stores.",
        clue: "Apply the lesson idea to “Predict 3: conditionals”. Not this: big; big small.",
        partial: "The matching choice for “Predict 3: conditionals” is:\nsmall",
        full: "Predict 3: conditionals\nif chooses one indented path. == compares; = stores.\n\nAnswer:\nsmall",
      }),
      predict: {
        code: "n = 4\nif n >= 10:\n    print(\"big\")\nelse:\n    print(\"small\")",
        choices: [
          { id: "a", text: "small", correct: true },
          { id: "b", text: "big", misconceptionId: "assign.eq" },
          { id: "c", text: "big\nsmall", misconceptionId: "assign.eq" },
        ],
      },
    },
    {
      id: "d7-w4",
      kind: "mcq",
      conceptIds: ["modulo.sign"],
      title: "Leftover still leftover",
      prompt: "What is 10 % 3?",
      estimatedMinutes: 1,
      hintLadder: ladder({
        nudge: "% is the leftover after whole groups, not percent.",
        clue: "Divide into whole groups, then % is what is left over. Not this: 0.3, because % means percent.; 30.",
        partial: "The matching choice for “Leftover still leftover” is:\n1",
        full: "Leftover still leftover\nDivide into whole groups, then % is what is left over.\n\nAnswer:\n1",
      }),
      choices: [
        { id: "a", text: "1", correct: true },
        { id: "b", text: "0.3, because % means percent.", misconceptionId: "modulo.sign" },
        { id: "c", text: "30", misconceptionId: "modulo.sign" },
      ],
    },
  ],
  learn: {
    bigIdea: "A checkpoint is the same Python, just without a worked example holding your hand.",
    plainEnglish:
      "Pass bar, 45 minutes: (a) from a blank editor, read two inputs, convert them to ints, compute, and branch — hidden tests included; (b) five short predicts covering strings, arithmetic, and conditionals; (c) fix two seeded bugs, one syntax and one logic; (d) write why input() needs int(), using words like string/text and int/convert. You get a few attempts. Treat distractors as last week's traps, not new ideas. Review-style transfer sits in the try list with a new story, same skills.",
    analogy: {
      setup: "A bakery pop-up: same muffins, a short line, a clipboard of four tickets.",
      mapping: "The tickets are (a) the program, (b) the predicts, (c) the two repairs, (d) the explanation. The clipboard is the tests.",
    },
    whyItMatters: "Week 2 starts loops. You want input, arithmetic, and if to feel ordinary before range shows up.",
    workedExample: {
      id: "d7-ex",
      title: "The shape of part (a) — then close this and write your own",
      code: "n = int(\"4\")\nm = int(\"9\")\ntotal = n + m\nprint(total)\nif total >= 10:\n    print(\"big\")\nelse:\n    print(\"small\")",
      subgoals: [
        { lineStart: 1, lineEnd: 2, label: "two converted numbers" },
        { lineStart: 3, lineEnd: 4, label: "compute and show" },
        { lineStart: 5, lineEnd: 8, label: "branch on the result" },
      ],
      whyItMatters: "Your job in (a) is this shape with input() instead of quoted digits. This example is a map, not a file to copy forever.",
      precomputedOutput: "13\nbig",
    },
  },
  see: {
    predict: {
      id: "d7-p4",
      kind: "predict",
      conceptIds: ["input.str"],
      title: "Predict 4: strings from the keyboard",
      prompt: "Pass bar (b): if a and b came from input() without int(), what prints?",
      estimatedMinutes: 2,
      hintLadder: ladder({
        nudge: "input() always hands you text. int() is what turns that text into a number.",
        clue: "Keep the text as text until you actually need a number, then wrap it in int(). Not this: 7; 3 4.",
        partial: "The matching choice for “Predict 4: strings from the keyboard” is:\n34",
        full: "Predict 4: strings from the keyboard\nKeep the text as text until you actually need a number, then wrap it in int().\n\nAnswer:\n34",
      }),
      predict: {
        code: "a = \"3\"\nb = \"4\"\nprint(a + b)",
        choices: [
          { id: "a", text: "34", correct: true },
          { id: "b", text: "7", misconceptionId: "input.str" },
          { id: "c", text: "3 4", misconceptionId: "input.str" },
        ],
      },
    },
    investigate: [
      {
        id: "d7-p5",
        kind: "predict",
        conceptIds: ["assign.eq"],
        title: "Predict 5: conditionals, = vs ==",
        prompt: "Pass bar (b): this snippet is supposed to print match. What actually happens?",
        estimatedMinutes: 2,
        hintLadder: ladder({
          nudge: "One = stores a value. Two == asks whether two values match.",
          clue: "Apply the lesson idea to “Predict 5: conditionals, = vs ==”. Not this: match, because = means equals here.; nothing, n is not 5.",
          partial: "The matching choice for “Predict 5: conditionals, = vs ==” is:\nSyntaxError — if cannot assign with =.",
          full: "Predict 5: conditionals, = vs ==\nOne = stores a value. Two == asks whether two values match.\n\nAnswer:\nSyntaxError — if cannot assign with =.",
        }),
        predict: {
          code: "n = 5\nif n = 5:\n    print(\"match\")",
          choices: [
            { id: "a", text: "SyntaxError — if cannot assign with =.", correct: true },
            { id: "b", text: "match, because = means equals here.", misconceptionId: "assign.eq" },
            { id: "c", text: "nothing, n is not 5", misconceptionId: "assign.eq" },
          ],
        },
      },
    ],
  },
  try: [
    {
      id: "d7-prog",
      kind: "blank",
      conceptIds: ["checkpoint.d7"],
      title: "(a) Two inputs, convert, compute, branch",
      prompt:
        "Pass bar (a): from a blank editor, no prompt text. Read two integers. Print their product. Then if that product is at least 20 print big, else print small. Tests include the boundary 4 and 5 (product 20 → big).",
      estimatedMinutes: 10,
      fromScratch: true,
      starterCode: "",
      tests: [
        { id: "t1", stdin: "3\n7\n", expectedStdout: "21\nbig\n" },
        { id: "t2", stdin: "2\n3\n", expectedStdout: "6\nsmall\n", hide: true },
        { id: "t3", stdin: "4\n5\n", expectedStdout: "20\nbig\n", hide: true },
      ],
      referenceSolution:
        "a = int(input())\nb = int(input())\nproduct = a * b\nprint(product)\nif product >= 20:\n    print(\"big\")\nelse:\n    print(\"small\")",
      hintLadder: ladder({
        nudge: "Convert input with int() before math, compare with ==, and indent only the branch body.",
        clue: "Apply the lesson idea to “(a) Two inputs, convert, compute, branch”. Pass bar (a): from a blank editor, no prompt text. Read two integers. Print their product. Then if that product is at least 20 print big…",
        partial: "A line from this solution:\nprint(product)",
        full: "(a) Two inputs, convert, compute, branch\nConvert input with int() before math, compare with ==, and indent only the branch body.\n\nAnswer:\na = int(input())\nb = int(input())\nproduct = a * b\nprint(product)\nif product >= 20:\n    print(\"big\")\nelse:\n    print(\"small\")",
      }),
    },
    {
      id: "d7-fix-syn",
      kind: "fix-bug",
      conceptIds: ["quote.mix"],
      title: "(c) Syntax bug: missing quotes",
      prompt:
        "Pass bar (c), syntax: this should print Ready. It has a SyntaxError. Fix it — you have a few attempts.",
      estimatedMinutes: 4,
      starterCode: "print(Ready)",
      bugDescription: "quote.mix: Ready is an undefined name; quotes mark the string.",
      tests: [{ id: "t1", expectedStdout: "Ready\n" }],
      referenceSolution: "print(\"Ready\")",
      hintLadder: ladder({
        nudge: "A string starts and ends with the same quote mark.",
        clue: "Apply the lesson idea to “(c) Syntax bug: missing quotes”. Pass bar (c), syntax: this should print Ready. It has a SyntaxError. Fix it — you have a few attempts.",
        partial: "A line from this solution:\nprint(\"Ready\")",
        full: "(c) Syntax bug: missing quotes\nA string starts and ends with the same quote mark.\n\nAnswer:\nprint(\"Ready\")",
      }),
    },
    {
      id: "d7-fix-log",
      kind: "fix-bug",
      conceptIds: ["if.else"],
      title: "(c) Logic bug: the pass mark is wrong",
      prompt:
        "Pass bar (c), logic: read one integer (no prompt). Print pass if the score is at least 10, otherwise retry. 10 currently fails because the comparison is too strict. Tests type 10, 9, and 11.",
      estimatedMinutes: 5,
      starterCode:
        "score = int(input())\nif score > 10:\n    print(\"pass\")\nelse:\n    print(\"retry\")",
      bugDescription: "Logic: > 10 misses the pass bar of 10. Use >= 10.",
      tests: [
        { id: "t1", stdin: "10\n", expectedStdout: "pass\n" },
        { id: "t2", stdin: "9\n", expectedStdout: "retry\n", hide: true },
        { id: "t3", stdin: "11\n", expectedStdout: "pass\n", hide: true },
      ],
      referenceSolution:
        "score = int(input())\nif score >= 10:\n    print(\"pass\")\nelse:\n    print(\"retry\")",
      hintLadder: ladder({
        nudge: "if chooses one indented path. == compares; = stores.",
        clue: "Apply the lesson idea to “(c) Logic bug: the pass mark is wrong”. Pass bar (c), logic: read one integer (no prompt). Print pass if the score is at least 10, otherwise retry. 10 currently fails because the…",
        partial: "A line from this solution:\nif score >= 10:",
        full: "(c) Logic bug: the pass mark is wrong\nif chooses one indented path. == compares; = stores.\n\nAnswer:\nscore = int(input())\nif score >= 10:\n    print(\"pass\")\nelse:\n    print(\"retry\")",
      }),
    },
    {
      id: "d7-x",
      kind: "blank",
      conceptIds: ["checkpoint.d7"],
      title: "Review transfer: hostel nights",
      prompt:
        "Same skills, travel story. Read nights then guests as ints. Print nights * guests (bed-nights). If that total is greater than 5 print busy, else print quiet. Tests: 2 and 4; 1 and 2.",
      estimatedMinutes: 6,
      fromScratch: true,
      isTransfer: true,
      transferOf: "d7-prog",
      contextTag: "travel",
      tests: [
        { id: "t1", stdin: "2\n4\n", expectedStdout: "8\nbusy\n" },
        { id: "t2", stdin: "1\n2\n", expectedStdout: "2\nquiet\n", hide: true },
      ],
      referenceSolution:
        "nights = int(input())\nguests = int(input())\ntotal = nights * guests\nprint(total)\nif total > 5:\n    print(\"busy\")\nelse:\n    print(\"quiet\")",
      hintLadder: ladder({
        nudge: "Convert input with int() before math, compare with ==, and indent only the branch body.",
        clue: "Apply the lesson idea to “Review transfer: hostel nights”. Same skills, travel story. Read nights then guests as ints. Print nights * guests (bed-nights). If that total is greater than 5 print busy…",
        partial: "A line from this solution:\nprint(total)",
        full: "Review transfer: hostel nights\nConvert input with int() before math, compare with ==, and indent only the branch body.\n\nAnswer:\nnights = int(input())\nguests = int(input())\ntotal = nights * guests\nprint(total)\nif total > 5:\n    print(\"busy\")\nelse:\n    print(\"quiet\")",
      }),
    },
  ],
  makeItYours: {
    id: "d7-make",
    kind: "blank",
    conceptIds: ["checkpoint.d7"],
    title: "Your own two-number gate",
    prompt:
      "Read two integers (no prompts). Print a number you compute, then print yes or no based on an if/else of your choosing. Tests type 6 then 3 so input() can finish.",
    estimatedMinutes: 5,
    fromScratch: true,
    contextTag: "personal",
    tests: [{ id: "t1", stdin: "6\n3\n", expectedStdoutContains: ["\n"] }],
    referenceSolution:
      "a = int(input())\nb = int(input())\nprint(a + b)\nif a + b >= 5:\n    print(\"yes\")\nelse:\n    print(\"no\")",
    hintLadder: ladder({
      nudge: "Convert input with int() before math, compare with ==, and indent only the branch body.",
      clue: "Apply the lesson idea to “Your own two-number gate”. Read two integers (no prompts). Print a number you compute, then print yes or no based on an if/else of your choosing. Tests type 6 then 3…",
      partial: "A line from this solution:\nprint(a + b)",
      full: "Your own two-number gate\nConvert input with int() before math, compare with ==, and indent only the branch body.\n\nAnswer:\na = int(input())\nb = int(input())\nprint(a + b)\nif a + b >= 5:\n    print(\"yes\")\nelse:\n    print(\"no\")",
    }),
    explainBack: {
      prompt: "Name the four pass-bar tickets in your own words.",
      keyIdeas: ["program", "predict", "bugs", "explain"],
    },
  },
  recap: {
    bullets: [
      "input() is text; int() converts before math.",
      "/ floats; // groups; % leftover.",
      "if uses == and an indented body; else is the other path.",
      "Quotes mark strings; a missing pair is a syntax error.",
    ],
    explainBack: {
      prompt: "What four things did the pass bar ask you to show today?",
      keyIdeas: ["convert", "compute", "branch", "explain"],
    },
    masteryCheck: [
      {
        id: "d7-explain",
        kind: "explain",
        conceptIds: ["input.str"],
        title: "(d) Why int() after input()",
        prompt:
          "Pass bar (d): in two or three sentences, explain why input() needs int() before you add or compare as a number. A tutor should hear that the keyboard gives text, and that int() converts it.",
        estimatedMinutes: 3,
        hintLadder: ladder({
          nudge: "input() always hands you text. int() is what turns that text into a number.",
          clue: "Keep the text as text until you actually need a number, then wrap it in int(). Pass bar (d): in two or three sentences, explain why input() needs int() before you add or compare as a number. A tutor should hear that…",
          partial: "Mention string, text, int, convert when you explain “(d) Why int() after input()”.",
          full: "Pass bar (d): in two or three sentences, explain why input() needs int() before you add or compare as a number. A tutor should hear that the keyboard gives text, and that int() converts it. A clear answer mentions string, text, int, convert.",
        }),
        keywordRule: ["string", "text", "int", "convert"],
        explainBack: {
          prompt: "input() returns text. int() builds a number you can compute with.",
          keyIdeas: ["string", "text", "int", "convert"],
        },
      },
      {
        id: "d7-c2",
        kind: "mcq",
        conceptIds: ["and.or.chain"],
        title: "Week 1 trap, still live",
        prompt: "if n == 1 or 2: is wrong because…",
        estimatedMinutes: 1,
        hintLadder: ladder({
          nudge: "and stops when it sees a false value. or stops when it sees a true value.",
          clue: "Apply the lesson idea to “Week 1 trap, still live”. Not this: it correctly means n is 1 or 2.; or is illegal in Python 3..",
          partial: "The matching choice for “Week 1 trap, still live” is:\nit is (n == 1) or 2, and 2 is truthy.",
          full: "Week 1 trap, still live\nand stops when it sees a false value. or stops when it sees a true value.\n\nAnswer:\nit is (n == 1) or 2, and 2 is truthy.",
        }),
        choices: [
          { id: "a", text: "it is (n == 1) or 2, and 2 is truthy.", correct: true },
          { id: "b", text: "it correctly means n is 1 or 2.", misconceptionId: "and.or.chain" },
          { id: "c", text: "or is illegal in Python 3.", misconceptionId: "and.or.chain" },
        ],
      },
      {
        id: "d7-c3",
        kind: "blank",
        conceptIds: ["convert.int"],
        title: "Tiny convert check",
        prompt: "Read one integer (no prompt) and print it plus 2. Tests type 8.",
        estimatedMinutes: 2,
        fromScratch: true,
        tests: [{ id: "t1", stdin: "8\n", expectedStdout: "10\n" }],
        referenceSolution: "n = int(input())\nprint(n + 2)",
        hintLadder: ladder({
          nudge: "Stay on this task only: Tiny convert check.",
          clue: "Apply the lesson idea to “Tiny convert check”. Read one integer (no prompt) and print it plus 2. Tests type 8.",
          partial: "A line from this solution:\nprint(n + 2)",
          full: "Tiny convert check\nStay on this task only: Tiny convert check.\n\nAnswer:\nn = int(input())\nprint(n + 2)",
        }),
      },
    ],
  },
  levelUp: [
    {
      id: "d7-lu",
      kind: "explain",
      conceptIds: ["checkpoint.d7"],
      title: "Teach yesterday's adventure",
      prompt:
        "In two sentences, tell a friend how a Mad Libs line and an if/else fork are the same program shape as today's part (a).",
      estimatedMinutes: 8,
      keywordRule: ["input", "if", "print"],
      hintLadder: ladder({
        nudge: "Convert input with int() before math, compare with ==, and indent only the branch body.",
        clue: "Apply the lesson idea to “Teach yesterday's adventure”. In two sentences, tell a friend how a Mad Libs line and an if/else fork are the same program shape as today's part (a).",
        partial: "Mention input, if, print when you explain “Teach yesterday's adventure”.",
        full: "In two sentences, tell a friend how a Mad Libs line and an if/else fork are the same program shape as today's part (a). A clear answer mentions input, if, print.",
      }),
      explainBack: {
        prompt: "input, names, one question, two prints.",
        keyIdeas: ["input", "if", "print"],
      },
    },
  ],
  tutor: {
    simpler:
      "Four tickets: write the two-input program, answer five predicts, fix quotes and the >= bug, then explain that input() is text.",
    anotherExample: {
      id: "d7-ex2",
      title: "Bakery version of (a)",
      code: "boxes = int(\"4\")\nextra = int(\"3\")\ntotal = boxes * 5 + extra\nprint(total)\nif total >= 20:\n    print(\"big\")\nelse:\n    print(\"small\")",
      subgoals: [
        { lineStart: 1, lineEnd: 3, label: "convert and compute muffins" },
        { lineStart: 4, lineEnd: 7, label: "print then branch" },
      ],
      whyItMatters: "Same checkpoint skill, bakery instead of a generic product.",
      precomputedOutput: "23\nbig",
    },
    reviewYesterday: "The adventure was the dress rehearsal: input, names, if/else. Today those pieces sit on a clipboard.",
  },
};
