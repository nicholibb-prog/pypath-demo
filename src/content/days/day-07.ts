import type { DayContent } from "../../interfaces/content";
import { ladder } from "../ladder";

export const day07: DayContent = {
  id: 7,
  week: 1,
  kind: "checkpoint",
  checkpoint: "d7",
  title: "Checkpoint: week 1 tools",
  subtitle: "Convert, compute, branch, then prove it",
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
        nudge: "Two print calls. Where does each one finish?",
        clue: "Every print ends its own line, so the second word starts on a new one. The quotes are not shown.",
        partial: "Hello is on line one, PyPath on line two.",
        full: "Answer:\nHello\nPyPath\n\nEvery print ends its own line, so the second word starts on a new one. The quotes are not shown.",
      }),
      predict: {
        code: "print(\"Hello\")\nprint(\"PyPath\")",
        choices: [
          { id: "a", text: "Hello\nPyPath", correct: true },
          { id: "b", text: "Hello PyPath", misconceptionId: "print.newline", whyWrong: "That would be one print with both words. Two prints give two lines." },
          { id: "c", text: "\"Hello\"\n\"PyPath\"", misconceptionId: "quote.visible", whyWrong: "The quotes tell Python where the text starts and ends. They are never printed." },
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
        nudge: "One slash and two slashes do different jobs. Work out 7 split into 2s for each.",
        clue: "/ keeps the half and gives a decimal. // counts whole 2s in 7 and drops the rest.",
        partial: "The first line has a decimal point, the second is the whole number 3.",
        full: "Answer:\n3.5\n3\n\n/ keeps the half and gives a decimal. // counts whole 2s in 7 and drops the rest.",
      }),
      predict: {
        code: "print(7 / 2)\nprint(7 // 2)",
        choices: [
          { id: "a", text: "3.5\n3", correct: true },
          { id: "b", text: "3\n3", misconceptionId: "int.div", whyWrong: "7 / 2 with one slash keeps the half, so the first line is 3.5. Only // drops it." },
          { id: "c", text: "3.5\n3.5", misconceptionId: "int.div", whyWrong: "The second line uses //, which gives whole groups only. Three 2s fit in 7, so it prints 3." },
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
        nudge: "Put 4 in place of n and answer the if question.",
        clue: "4 >= 10 is False, so Python skips the if branch and runs else.",
        partial: "Only the print under else runs.",
        full: "Answer:\nsmall\n\n4 >= 10 is False, so Python skips the if branch and runs else.",
      }),
      predict: {
        code: "n = 4\nif n >= 10:\n    print(\"big\")\nelse:\n    print(\"small\")",
        choices: [
          { id: "a", text: "small", correct: true },
          { id: "b", text: "big", whyWrong: "big needs n to be 10 or more. n is 4, so the question is False and else runs." },
          { id: "c", text: "big\nsmall", whyWrong: "if and else are two paths and only one is taken. Here it is the else path." },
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
        nudge: "Take away as many whole 3s from 10 as you can. What is left?",
        clue: "3 goes into 10 three times, which makes 9. % gives what remains after that.",
        partial: "10 - 9 leaves 1.",
        full: "Answer:\n1\n\n3 goes into 10 three times, which makes 9. % gives what remains after that.",
      }),
      choices: [
        { id: "a", text: "1", correct: true },
        { id: "b", text: "0.3, because % means percent.", misconceptionId: "modulo.sign", whyWrong: "In Python % has nothing to do with percent. It gives the remainder after dividing, here 1." },
        { id: "c", text: "30", whyWrong: "30 is 10 * 3. % divides and keeps only the remainder." },
      ],
    },
  ],
  learn: {
    bigIdea: "A checkpoint is the same Python, just without a worked example holding your hand.",
    plainEnglish:
      "Pass bar, 45 minutes: (a) from a blank editor, read two inputs, convert them to ints, compute, and branch, hidden tests included; (b) five short predicts covering strings, arithmetic, and conditionals; (c) fix two seeded bugs, one syntax and one logic; (d) write why input() needs int(), using words like string/text and int/convert. You get a few attempts. Treat distractors as last week's traps, not new ideas. Review-style transfer sits in the try list with a new story, same skills.",
    analogy: {
      setup: "A bakery pop-up: same muffins, a short line, a clipboard of four tickets.",
      mapping: "The tickets are (a) the program, (b) the predicts, (c) the two repairs, (d) the explanation. The clipboard is the tests.",
    },
    whyItMatters: "Week 2 starts loops. You want input, arithmetic, and if to feel ordinary before range shows up.",
    workedExample: {
      id: "d7-ex",
      title: "The shape of part (a), then close this and write your own",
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
        nudge: "Look at the quotes. Are a and b numbers or text?",
        clue: "+ joins two pieces of text end to end, with nothing in between.",
        partial: "\"3\" joined to \"4\" is the text 34.",
        full: "Answer:\n34\n\n+ joins two pieces of text end to end, with nothing in between.",
      }),
      predict: {
        code: "a = \"3\"\nb = \"4\"\nprint(a + b)",
        choices: [
          { id: "a", text: "34", correct: true },
          { id: "b", text: "7", misconceptionId: "input.str", whyWrong: "+ only adds when both sides are numbers. These are text, so Python joins them. int() would give 7." },
          { id: "c", text: "3 4", misconceptionId: "print.sep.concat", whyWrong: "+ adds no space. You get a space from a comma in print, as in print(a, b)." },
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
          nudge: "Read the if line slowly. Which sign is it using?",
          clue: "A single = stores. if needs a question, so Python refuses the line before anything runs.",
          partial: "Nothing prints. Python reports a SyntaxError on the if line.",
          full: "Answer:\nSyntaxError: if cannot assign with =.\n\nA single = stores. if needs a question, so Python refuses the line before anything runs.",
        }),
        predict: {
          code: "n = 5\nif n = 5:\n    print(\"match\")",
          choices: [
            { id: "a", text: "SyntaxError: if cannot assign with =.", correct: true },
            { id: "b", text: "match, because = means equals here.", misconceptionId: "assign.eq", whyWrong: "= does not mean equals here. It stores a value, and Python does not allow that inside if." },
            { id: "c", text: "nothing, n is not 5", whyWrong: "n is 5, and == would have found that. The program never gets that far because the if line is not valid Python." },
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
        nudge: "Work in the order of the task: read two numbers, multiply, print, then decide.",
        clue: "Each input() needs int() around it. \"At least 20\" includes 20, so the question uses >=.",
        partial: "product = a * b\nprint(product)\nif product >= 20:",
        full: "Answer:\na = int(input())\nb = int(input())\nproduct = a * b\nprint(product)\nif product >= 20:\n    print(\"big\")\nelse:\n    print(\"small\")\n\nEach input() needs int() around it. \"At least 20\" includes 20, so the question uses >=.",
      }),
    },
    {
      id: "d7-fix-syn",
      kind: "fix-bug",
      conceptIds: ["quote.mix"],
      title: "(c) Syntax bug: missing quotes",
      prompt:
        "Pass bar (c), syntax: this should print Ready. It has a SyntaxError. Fix it. You have a few attempts.",
      estimatedMinutes: 4,
      starterCode: "print(Ready)",
      bugDescription: "quote.mix: Ready is an undefined name; quotes mark the string.",
      tests: [{ id: "t1", expectedStdout: "Ready\n" }],
      referenceSolution: "print(\"Ready\")",
      hintLadder: ladder({
        nudge: "Python thinks Ready is a variable. How do you show that it is text?",
        clue: "Put matching quotes around the word, inside the brackets.",
        partial: "print(\"Ready\")",
        full: "Answer:\nprint(\"Ready\")\n\nPut matching quotes around the word, inside the brackets.",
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
        nudge: "Try the score 10 in the question. Does score > 10 say yes?",
        clue: "\"At least 10\" means 10 counts. Swap the sign for the one that includes the number itself.",
        partial: "if score >= 10:",
        full: "Answer:\nscore = int(input())\nif score >= 10:\n    print(\"pass\")\nelse:\n    print(\"retry\")\n\n\"At least 10\" means 10 counts. Swap the sign for the one that includes the number itself.",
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
        nudge: "Same steps as the two-number program: read, read, multiply, print, decide.",
        clue: "Both answers need int(). \"Greater than 5\" does not include 5, so use > here, not >=.",
        partial: "total = nights * guests\nprint(total)\nif total > 5:",
        full: "Answer:\nnights = int(input())\nguests = int(input())\ntotal = nights * guests\nprint(total)\nif total > 5:\n    print(\"busy\")\nelse:\n    print(\"quiet\")\n\nBoth answers need int(). \"Greater than 5\" does not include 5, so use > here, not >=.",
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
      nudge: "Read two numbers, print something you work out from them, then ask one question about it.",
      clue: "Any sum works, such as a + b. After it, use if and else to print yes or no.",
      partial: "a = int(input())\nb = int(input())\nprint(a + b)",
      full: "Answer:\na = int(input())\nb = int(input())\nprint(a + b)\nif a + b >= 5:\n    print(\"yes\")\nelse:\n    print(\"no\")\n\nAny sum works, such as a + b. After it, use if and else to print yes or no.",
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
          nudge: "What type does input() give you when somebody types 5?",
          clue: "Think about what goes wrong with the text \"5\". \"5\" + 1 stops with a TypeError, and \"5\" == 5 is False.",
          partial: "Start with: input() always gives a string, even when the person types digits. Then say what int() does to it, and why you need that before + or >.",
          full: "input() always hands back text, which Python calls a string, even when somebody types 5. You can't add 1 to the text \"5\" or compare it with a number. int() will convert it to a whole number, and then the maths works.",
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
          nudge: "Python splits the line at or. What stands alone on the right side?",
          clue: "The right side is only the number 2. Any number except 0 counts as True, so the whole question is always True.",
          partial: "Python reads (n == 1) or 2. To ask about both, write n == 1 or n == 2.",
          full: "Answer:\nit is (n == 1) or 2, and 2 is truthy.\n\nThe right side is only the number 2. Any number except 0 counts as True, so the whole question is always True.",
        }),
        choices: [
          { id: "a", text: "it is (n == 1) or 2, and 2 is truthy.", correct: true },
          { id: "b", text: "it correctly means n is 1 or 2.", misconceptionId: "and.or.chain", whyWrong: "It reads that way in English, but Python does not carry n == over to the 2. You must write n == 2 in full." },
          { id: "c", text: "or is illegal in Python 3.", whyWrong: "or is normal Python. The trouble is that the right side is not a question about n." },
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
          nudge: "input() gives text. What has to happen before you can add 2?",
          clue: "Wrap input() in int(), store it, then print the number plus 2.",
          partial: "n = int(input())",
          full: "Answer:\nn = int(input())\nprint(n + 2)\n\nWrap input() in int(), store it, then print the number plus 2.",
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
        nudge: "Think about the steps both programs share, from the first line to the last.",
        clue: "Both read something with input(), print a line, and use if to choose what comes next.",
        partial: "Try starting with: Both programs read with input(), then...",
        full: "A good answer says that both programs take input, print a result, and use if to pick one of two endings. Only the words and the sum change.",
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
