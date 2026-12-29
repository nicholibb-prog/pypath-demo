import type { DayContent } from "../../interfaces/content";
import { ladder } from "../ladder";

export const day22: DayContent = {
  id: 22,
  week: 4,
  kind: "lesson",
  title: "Decompose into functions",
  subtitle: "One verb per function, kitchen scale edition",
  skills: ["decomposition", "helpers", "main-script"],
  conceptIds: ["func.decompose", "func.return"],
  estimatedMinutes: { core: 43, levelUp: 12 },
  warmup: [
    {
      id: "d22-w1",
      kind: "predict",
      conceptIds: ["func.print.return"],
      title: "Checkpoint leftover",
      prompt: "What is x?",
      estimatedMinutes: 1,
      hintLadder: ladder({
        nudge: "f prints, but does it return anything?",
        clue: "The call shows 2 while it runs. With no return line, x gets the empty answer.",
        partial: "First the print inside f, then the value of x.",
        full: "Answer:\n2 then None\n\nThe call shows 2 while it runs. With no return line, x gets the empty answer.",
      }),
      predict: {
        code: "def f(n):\n    print(n)\nx = f(2)\nprint(x)",
        choices: [
          { id: "a", text: "2 then None", correct: true },
          { id: "b", text: "2 then 2", misconceptionId: "func.print.return", whyWrong: "f shows 2 but returns nothing, so x is None. Only return would put 2 in x." },
          { id: "c", text: "only 2", misconceptionId: "func.print.return", whyWrong: "The last line also prints. x holds None, so None appears on a line of its own." },
        ],
      },
    },
    {
      id: "d22-w2",
      kind: "mcq",
      conceptIds: ["func.decompose"],
      title: "Why split?",
      prompt: "A 40-line recipe script should become functions because…",
      estimatedMinutes: 1,
      hintLadder: ladder({
        nudge: "What gets easier when each job has its own name?",
        clue: "You can try one small job by itself, and call it again somewhere else.",
        partial: "Think of testing one step without running the whole recipe.",
        full: "Answer:\neach verb can be tested and reused.\n\nYou can try one small job by itself, and call it again somewhere else.",
      }),
      choices: [
        { id: "a", text: "each verb can be tested and reused.", correct: true },
        { id: "b", text: "Python only allows 10 lines in a file.", whyWrong: "Python has no limit on the number of lines. Functions are there to help people." },
        { id: "c", text: "print inside every helper is required.", whyWrong: "Helpers are more useful when they return a value. Then you decide where to print it." },
      ],
    },
    {
      id: "d22-w3",
      kind: "mcq",
      conceptIds: ["return.breaks.loop"],
      title: "return in a loop",
      prompt: "If return sits inside for, it…",
      estimatedMinutes: 1,
      hintLadder: ladder({
        nudge: "return ends something. Is it the turn, the loop or the function?",
        clue: "As soon as return runs, the function is over, and so is the loop inside it.",
        partial: "Nothing after it runs, not even the next turn of the loop.",
        full: "Answer:\nleaves the whole function immediately.\n\nAs soon as return runs, the function is over, and so is the loop inside it.",
      }),
      choices: [
        { id: "a", text: "leaves the whole function immediately.", correct: true },
        { id: "b", text: "only skips one item, like continue.", misconceptionId: "return.breaks.loop", whyWrong: "continue skips to the next item. return ends the whole function." },
        { id: "c", text: "prints the item.", misconceptionId: "func.print.return", whyWrong: "return hands a value back to the caller. It shows nothing on the screen." },
      ],
    },
    {
      id: "d22-w4",
      kind: "predict",
      conceptIds: ["func.decompose"],
      title: "Two helpers",
      prompt: "What does this code print? Read every line, then pick the matching output.",
      estimatedMinutes: 1,
      hintLadder: ladder({
        nudge: "Work from the inside out: scale(6) first.",
        clue: "scale(6) gives 12. bowls gets that 12 and counts whole groups of 3.",
        partial: "The last step is 12 // 3.",
        full: "Answer:\n4\n\nscale(6) gives 12. bowls gets that 12 and counts whole groups of 3.",
      }),
      predict: {
        code: "def scale(cups):\n    return cups * 2\ndef bowls(n):\n    return n // 3\nprint(bowls(scale(6)))",
        choices: [
          { id: "a", text: "4", correct: true },
          { id: "b", text: "12", whyWrong: "12 is what scale returns. It is passed to bowls, which divides it by 3." },
          { id: "c", text: "None", misconceptionId: "func.print.return", whyWrong: "Both functions have a return line, so there is a number to print." },
        ],
      },
    },
  ],
  learn: {
    bigIdea: "A program is a set of verbs. Each verb is a function that returns; the script calls them in order.",
    plainEnglish:
      "Yesterday's checkpoint already asked you to split load/count/report. Today we practice on purpose: a recipe scaler that used to be one pile of lines becomes scale, bowls, and maybe label. scale returns the new cup count. bowls returns how many portions fit. The main script prints. If you return inside a loop, you leave the function. Use continue to skip one item.",
    analogy: {
      setup: "A test kitchen with stations: weigh, portion, ticket. Nobody at weigh shouts the final ticket.",
      mapping: "Stations are functions. The ticket printer is the main script. Return is the dish passed to the next station.",
    },
    whyItMatters: "The capstone will be unreadable if it is one 80-line block.",
    workedExample: {
      id: "d22-ex",
      title: "Scale then portion",
      code: "def scale(cups, factor):\n    return cups * factor\n\ndef bowls(scaled, size):\n    return scaled // size\n\ncooks = scale(4, 2)\nprint(bowls(cooks, 3))",
      subgoals: [
        { lineStart: 1, lineEnd: 2, label: "scale returns a number" },
        { lineStart: 4, lineEnd: 5, label: "bowls returns whole portions" },
        { lineStart: 7, lineEnd: 8, label: "main script prints 2" },
      ],
      whyItMatters: "4 * 2 is 8 cups; 8 // 3 is 2 bowls.",
      precomputedOutput: "2",
      precomputedTrace: [
        { line: 7, locals: { cooks: "8" }, stdout: "" },
        { line: 8, locals: { cooks: "8" }, stdout: "2\n" },
      ],
    },
  },
  see: {
    predict: {
      id: "d22-pred",
      kind: "predict",
      conceptIds: ["func.decompose"],
      title: "Predict before you run",
      prompt: "What does this code print? Choose the output that matches a careful trace.",
      estimatedMinutes: 2,
      hintLadder: ladder({
        nudge: "What does str(n) turn 3 into, and what is put in front?",
        clue: "The function joins the letter x and the text 3, and returns the result.",
        partial: "The letter and the digit, with nothing between them.",
        full: "Answer:\nx3\n\nThe function joins the letter x and the text 3, and returns the result.",
      }),
      predict: {
        code: "def label(n):\n    return \"x\" + str(n)\nprint(label(3))",
        choices: [
          { id: "a", text: "x3", correct: true },
          { id: "b", text: "3", whyWrong: "The return line puts \"x\" in front of the number, so you see both." },
          { id: "c", text: "None", misconceptionId: "func.print.return", whyWrong: "There is a return line, so print gets the text and not None." },
        ],
      },
    },
    investigate: [
      {
        id: "d22-inv",
        kind: "mcq",
        conceptIds: ["return.breaks.loop"],
        title: "First pinch of salt",
        prompt: "You want every positive spice gram, skipping negatives. Inside the loop you should…",
        estimatedMinutes: 2,
        hintLadder: ladder({
          nudge: "One word skips an item, another ends the whole function. Which do you need for a negative?",
          clue: "Skip with continue. return waits until the loop has seen every item.",
          partial: "Keep the return line out of the loop.",
          full: "Answer:\ncontinue on negatives; return after the loop.\n\nSkip with continue. return waits until the loop has seen every item.",
        }),
        choices: [
          { id: "a", text: "continue on negatives; return after the loop.", correct: true },
          { id: "b", text: "return on the first negative to skip it.", misconceptionId: "return.breaks.loop", whyWrong: "return would end the function at the first negative. All later spices would be lost." },
          { id: "c", text: "print instead of collecting.", misconceptionId: "func.print.return", whyWrong: "print only shows the numbers. The caller needs them handed back as a list." },
        ],
      },
    ],
  },
  try: [
    {
      id: "d22-parsons",
      kind: "parsons",
      conceptIds: ["func.decompose"],
      title: "Two verbs plus a print",
      prompt: "Define double, define label that returns 'n=' plus the number as text, print label(double(3)).",
      estimatedMinutes: 6,
      hintLadder: ladder({
        nudge: "Two functions, each with its return line, then the print that uses both.",
        clue: "Both functions must be defined before the last line calls them. Which of the two comes first does not matter.",
        partial: "return \"n=\" + str(n)",
        full: "Answer:\ndef double(n):\n    return n * 2\ndef label(n):\n    return \"n=\" + str(n)\nprint(label(double(3)))\n\nBoth functions must be defined before the last line calls them. Which of the two comes first does not matter.",
      }),
      parsons: {
        blocks: [
          { id: "p1", text: "def double(n):", indent: 0 },
          { id: "p2", text: "return n * 2", indent: 1 },
          { id: "p3", text: "def label(n):", indent: 0 },
          { id: "p4", text: "return \"n=\" + str(n)", indent: 1 },
          { id: "p5", text: "print(label(double(3)))", indent: 0 },
          { id: "p6", text: "return print(n * 2)", indent: 1, distractor: true, misconceptionId: "func.print.return" },
          { id: "p7", text: "print(double)", indent: 0, distractor: true, misconceptionId: "func.call.paren" },
        ],
        solution: ["p1", "p2", "p3", "p4", "p5"],
        alternatives: [["p3", "p4", "p1", "p2", "p5"]],
      },
    },
    {
      id: "d22-fix",
      kind: "fix-bug",
      conceptIds: ["func.print.return"],
      title: "Helpers that shouted",
      prompt: "scale and bowls should return. Print only the final bowls count for 5 cups times 2, size 4 (should be 2).",
      estimatedMinutes: 5,
      starterCode:
        "def scale(cups, factor):\n    print(cups * factor)\n\ndef bowls(scaled, size):\n    print(scaled // size)\n\nprint(bowls(scale(5, 2), 4))",
      bugDescription: "func.print.return: helpers print and return None, so bowls gets None. Return both numbers.",
      tests: [{ id: "t1", expectedStdout: "2\n" }],
      referenceSolution:
        "def scale(cups, factor):\n    return cups * factor\n\ndef bowls(scaled, size):\n    return scaled // size\n\nprint(bowls(scale(5, 2), 4))",
      hintLadder: ladder({
        nudge: "bowls needs the number from scale. What does scale hand back at the moment?",
        clue: "Change both prints inside the functions into return. The last line stays as it is.",
        partial: "return cups * factor",
        full: "Answer:\ndef scale(cups, factor):\n    return cups * factor\n\ndef bowls(scaled, size):\n    return scaled // size\n\nprint(bowls(scale(5, 2), 4))\n\nChange both prints inside the functions into return. The last line stays as it is.",
      }),
    },
    {
      id: "d22-blank",
      kind: "blank",
      conceptIds: ["func.decompose"],
      title: "From scratch: three functions",
      prompt:
        "Write grams(cups) returning cups * 120, shots(grams) returning grams // 30, and label(n) returning 'shots=' + str(n). Print label(shots(grams(2))).",
      estimatedMinutes: 8,
      fromScratch: true,
      starterCode: "",
      tests: [{ id: "t1", expectedStdout: "shots=8\n" }],
      referenceSolution:
        "def grams(cups):\n    return cups * 120\n\ndef shots(grams):\n    return grams // 30\n\ndef label(n):\n    return \"shots=\" + str(n)\n\nprint(label(shots(grams(2))))",
      hintLadder: ladder({
        nudge: "Three small functions, then one print with the calls inside each other.",
        clue: "The innermost call runs first: grams(2), then shots, then label.",
        partial: "return \"shots=\" + str(n)",
        full: "Answer:\ndef grams(cups):\n    return cups * 120\n\ndef shots(grams):\n    return grams // 30\n\ndef label(n):\n    return \"shots=\" + str(n)\n\nprint(label(shots(grams(2))))\n\nThe innermost call runs first: grams(2), then shots, then label.",
      }),
    },
    {
      id: "d22-x",
      kind: "blank",
      conceptIds: ["func.decompose"],
      title: "Transfer: trail legs",
      prompt: "Hiking version: miles(hours) returns hours * 3. days(miles) returns miles // 10. Print days(miles(7)).",
      estimatedMinutes: 5,
      fromScratch: true,
      isTransfer: true,
      transferOf: "d22-blank",
      tests: [{ id: "t1", expectedStdout: "2\n" }],
      referenceSolution:
        "def miles(hours):\n    return hours * 3\n\ndef days(miles):\n    return miles // 10\n\nprint(days(miles(7)))",
      hintLadder: ladder({
        nudge: "Two functions that return, then one print.",
        clue: "miles(7) is 21. days gets that number and counts whole tens.",
        partial: "return miles // 10",
        full: "Answer:\ndef miles(hours):\n    return hours * 3\n\ndef days(miles):\n    return miles // 10\n\nprint(days(miles(7)))\n\nmiles(7) is 21. days gets that number and counts whole tens.",
      }),
    },
  ],
  makeItYours: {
    id: "d22-make",
    kind: "blank",
    conceptIds: ["func.decompose"],
    title: "Your two-step recipe",
    prompt: "Write two functions that return numbers, chain them, print a final integer of your choice (tests look for a newline).",
    estimatedMinutes: 5,
    fromScratch: true,
    contextTag: "recipes",
    tests: [{ id: "t1", expectedStdoutContains: ["\n"] }],
    referenceSolution:
      "def double(n):\n    return n * 2\n\ndef plus(n):\n    return n + 1\n\nprint(plus(double(3)))",
    hintLadder: ladder({
      nudge: "Each function takes a number and returns a new one.",
      clue: "Put one call inside the other, and print the result of the outer one.",
      partial: "print(plus(double(3)))",
      full: "Answer:\ndef double(n):\n    return n * 2\n\ndef plus(n):\n    return n + 1\n\nprint(plus(double(3)))\n\nPut one call inside the other, and print the result of the outer one.",
    }),
    explainBack: {
      prompt: "What belongs in a helper versus the main script?",
      keyIdeas: ["return", "print", "verb"],
    },
  },
  recap: {
    bullets: [
      "One job per function; return the result.",
      "Main script calls and prints.",
      "return exits the function; continue skips one loop item.",
    ],
    explainBack: {
      prompt: "Why is a helper that only prints hard to reuse?",
      keyIdeas: ["None", "compose", "return"],
    },
    masteryCheck: [
      {
        id: "d22-c1",
        kind: "predict",
        conceptIds: ["return.breaks.loop"],
        title: "Predict",
        prompt: "What does this for loop print? Choose the output that matches a careful trace.",
        estimatedMinutes: 1,
        hintLadder: ladder({
          nudge: "Go through the list until n > 0 is True for the first time.",
          clue: "-1 does not pass. The next number does, and return ends the function there.",
          partial: "The first number above 0.",
          full: "Answer:\n4\n\n-1 does not pass. The next number does, and return ends the function there.",
        }),
        predict: {
          code: "def first_pos(xs):\n    for n in xs:\n        if n > 0:\n            return n\n    return 0\nprint(first_pos([-1, 4, 5]))",
          choices: [
            { id: "a", text: "4", correct: true },
            { id: "b", text: "4 then 5", misconceptionId: "return.breaks.loop", whyWrong: "return ends the function at the first match, so the 5 is never looked at." },
            { id: "c", text: "0", whyWrong: "return 0 only runs when no number passes. Here one does." },
          ],
        },
      },
      {
        id: "d22-c2",
        kind: "mcq",
        conceptIds: ["func.decompose"],
        title: "Name the verb",
        prompt: "A function that turns cups into grams should probably be named…",
        estimatedMinutes: 1,
        hintLadder: ladder({
          nudge: "Would you know what the function gives you from its name alone?",
          clue: "A good name says what comes out. Here that is grams.",
          partial: "Choose the name that mentions grams.",
          full: "Answer:\ngrams or to_grams, a verb/noun for that job.\n\nA good name says what comes out. Here that is grams.",
        }),
        choices: [
          { id: "a", text: "grams or to_grams, a verb/noun for that job.", correct: true },
          { id: "b", text: "do_stuff", whyWrong: "do_stuff says nothing. In a week you would have to read the code again." },
          { id: "c", text: "print", whyWrong: "print is taken already. Using that name would hide the real print from your program." },
        ],
      },
      {
        id: "d22-c3",
        kind: "blank",
        conceptIds: ["func.decompose"],
        title: "Chain two",
        prompt: "def add1(n) return n+1; def add2(n) return n+2; print add2(add1(1)) which is 4.",
        estimatedMinutes: 3,
        fromScratch: true,
        tests: [{ id: "t1", expectedStdout: "4\n" }],
        referenceSolution:
          "def add1(n):\n    return n + 1\n\ndef add2(n):\n    return n + 2\n\nprint(add2(add1(1)))",
        hintLadder: ladder({
          nudge: "Two one-line functions, then a print with one call inside the other.",
          clue: "add1(1) gives 2, and add2 turns that into 4.",
          partial: "def add1(n):\n    return n + 1",
          full: "Answer:\ndef add1(n):\n    return n + 1\n\ndef add2(n):\n    return n + 2\n\nprint(add2(add1(1)))\n\nadd1(1) gives 2, and add2 turns that into 4.",
        }),
      },
    ],
  },
  levelUp: [
    {
      id: "d22-lu",
      kind: "modify",
      conceptIds: ["return.breaks.loop"],
      title: "Skip spoiled grams",
      prompt: "Print every nonnegative spice amount, each on its own line. Use continue, not return, for negatives.",
      estimatedMinutes: 10,
      starterCode:
        "def show(xs):\n    for n in xs:\n        if n < 0:\n            return\n        print(n)\nshow([3, -1, 4])",
      tests: [{ id: "t1", expectedStdout: "3\n4\n" }],
      referenceSolution:
        "def show(xs):\n    for n in xs:\n        if n < 0:\n            continue\n        print(n)\nshow([3, -1, 4])",
      hintLadder: ladder({
        nudge: "What does return do to the rest of the list when it meets -1?",
        clue: "Swap one word, so the loop skips that item and goes on with the next.",
        partial: "Use continue where return is now.",
        full: "Answer:\ndef show(xs):\n    for n in xs:\n        if n < 0:\n            continue\n        print(n)\nshow([3, -1, 4])\n\nSwap one word, so the loop skips that item and goes on with the next.",
      }),
    },
  ],
  tutor: {
    simpler:
      "Write a tiny function for each step. return the number. Call the next function with that number. Print at the end.",
    anotherExample: {
      id: "d22-ex2",
      title: "Sports possessions",
      code: "def points(goals):\n    return goals * 2\n\ndef caption(n):\n    return \"pts \" + str(n)\n\nprint(caption(points(5)))",
      subgoals: [
        { lineStart: 1, lineEnd: 2, label: "points return" },
        { lineStart: 4, lineEnd: 7, label: "caption then print" },
      ],
      whyItMatters: "Same decomposition, scoreboard instead of batter.",
      precomputedOutput: "pts 10",
    },
    reviewYesterday: "Checkpoint functions loaded files. Today any messy script can be cut into verbs the same way.",
  },
};
