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
        nudge: "print shows a value and gives back None. return hands the value to the caller.",
        clue: "If the function prints, the caller receives None. If it returns, the caller receives the value. Not this: 2 then 2; only 2.",
        partial: "The matching choice for “Checkpoint leftover” is:\n2 then None",
        full: "Checkpoint leftover\nIf the function prints, the caller receives None. If it returns, the caller receives the value.\n\nAnswer:\n2 then None",
      }),
      predict: {
        code: "def f(n):\n    print(n)\nx = f(2)\nprint(x)",
        choices: [
          { id: "a", text: "2 then None", correct: true },
          { id: "b", text: "2 then 2", misconceptionId: "func.print.return" },
          { id: "c", text: "only 2", misconceptionId: "func.print.return" },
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
        nudge: "Stay on this task only: Why split?.",
        clue: "Apply the lesson idea to “Why split?”. Not this: Python only allows 10 lines in a file.; print inside every helper is required..",
        partial: "The matching choice for “Why split?” is:\neach verb can be tested and reused.",
        full: "Why split?\nStay on this task only: Why split?.\n\nAnswer:\neach verb can be tested and reused.",
      }),
      choices: [
        { id: "a", text: "each verb can be tested and reused.", correct: true },
        { id: "b", text: "Python only allows 10 lines in a file.", misconceptionId: "func.print.return" },
        { id: "c", text: "print inside every helper is required.", misconceptionId: "func.print.return" },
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
        nudge: "Stay on this task only: return in a loop.",
        clue: "Apply the lesson idea to “return in a loop”. Not this: only skips one item, like continue.; prints the item..",
        partial: "The matching choice for “return in a loop” is:\nleaves the whole function immediately.",
        full: "return in a loop\nStay on this task only: return in a loop.\n\nAnswer:\nleaves the whole function immediately.",
      }),
      choices: [
        { id: "a", text: "leaves the whole function immediately.", correct: true },
        { id: "b", text: "only skips one item, like continue.", misconceptionId: "return.breaks.loop" },
        { id: "c", text: "prints the item.", misconceptionId: "func.print.return" },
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
        nudge: "Stay on this task only: Two helpers.",
        clue: "Apply the lesson idea to “Two helpers”. Not this: 12; None.",
        partial: "The matching choice for “Two helpers” is:\n4",
        full: "Two helpers\nStay on this task only: Two helpers.\n\nAnswer:\n4",
      }),
      predict: {
        code: "def scale(cups):\n    return cups * 2\ndef bowls(n):\n    return n // 3\nprint(bowls(scale(6)))",
        choices: [
          { id: "a", text: "4", correct: true },
          { id: "b", text: "12", misconceptionId: "func.print.return" },
          { id: "c", text: "None", misconceptionId: "func.print.return" },
        ],
      },
    },
  ],
  learn: {
    bigIdea: "A program is a set of verbs. Each verb is a function that returns; the script calls them in order.",
    plainEnglish:
      "Yesterday's checkpoint already asked you to split load/count/report. Today we practice on purpose: a recipe scaler that used to be one pile of lines becomes scale, bowls, and maybe label. scale returns the new cup count. bowls returns how many portions fit. The main script prints. If you return inside a loop, you leave the function — use continue to skip one item.",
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
        nudge: "Stay on this task only: Predict before you run.",
        clue: "Apply the lesson idea to “Predict before you run”. Not this: 3; None.",
        partial: "The matching choice for “Predict before you run” is:\nx3",
        full: "Predict before you run\nStay on this task only: Predict before you run.\n\nAnswer:\nx3",
      }),
      predict: {
        code: "def label(n):\n    return \"x\" + str(n)\nprint(label(3))",
        choices: [
          { id: "a", text: "x3", correct: true },
          { id: "b", text: "3", misconceptionId: "func.print.return" },
          { id: "c", text: "None", misconceptionId: "func.print.return" },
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
          nudge: "Stay on this task only: First pinch of salt.",
          clue: "Apply the lesson idea to “First pinch of salt”. Not this: return on the first negative to skip it.; print instead of collecting..",
          partial: "The matching choice for “First pinch of salt” is:\ncontinue on negatives; return after the loop.",
          full: "First pinch of salt\nStay on this task only: First pinch of salt.\n\nAnswer:\ncontinue on negatives; return after the loop.",
        }),
        choices: [
          { id: "a", text: "continue on negatives; return after the loop.", correct: true },
          { id: "b", text: "return on the first negative to skip it.", misconceptionId: "return.breaks.loop" },
          { id: "c", text: "print instead of collecting.", misconceptionId: "func.print.return" },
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
        nudge: "Stay on this task only: Two verbs plus a print.",
        clue: "Apply the lesson idea to “Two verbs plus a print”. Define double, define label that returns 'n=' plus the number as text, print label(double(3)).",
        partial: "A line from this solution:\nprint(label(double(3)))",
        full: "Two verbs plus a print\nStay on this task only: Two verbs plus a print.\n\nAnswer:\ndef double(n):\n    return n * 2\ndef label(n):\n    return \"n=\" + str(n)\nprint(label(double(3)))",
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
        nudge: "print shows a value and gives back None. return hands the value to the caller.",
        clue: "If the function prints, the caller receives None. If it returns, the caller receives the value. scale and bowls should return. Print only the final bowls count for 5 cups times 2, size 4 (should be 2).",
        partial: "A line from this solution:\nreturn cups * factor",
        full: "Helpers that shouted\nIf the function prints, the caller receives None. If it returns, the caller receives the value.\n\nAnswer:\ndef scale(cups, factor):\n    return cups * factor\n\ndef bowls(scaled, size):\n    return scaled // size\n\nprint(bowls(scale(5, 2), 4))",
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
        nudge: "Stay on this task only: From scratch: three functions.",
        clue: "Apply the lesson idea to “From scratch: three functions”. Write grams(cups) returning cups * 120, shots(grams) returning grams // 30, and label(n) returning 'shots=' + str(n). Print…",
        partial: "A line from this solution:\nprint(label(shots(grams(2))))",
        full: "From scratch: three functions\nStay on this task only: From scratch: three functions.\n\nAnswer:\ndef grams(cups):\n    return cups * 120\n\ndef shots(grams):\n    return grams // 30\n\ndef label(n):\n    return \"shots=\" + str(n)\n\nprint(label(shots(grams(2))))",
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
        nudge: "Stay on this task only: Transfer: trail legs.",
        clue: "Apply the lesson idea to “Transfer: trail legs”. Hiking version: miles(hours) returns hours * 3. days(miles) returns miles // 10. Print days(miles(7)).",
        partial: "A line from this solution:\nprint(days(miles(7)))",
        full: "Transfer: trail legs\nStay on this task only: Transfer: trail legs.\n\nAnswer:\ndef miles(hours):\n    return hours * 3\n\ndef days(miles):\n    return miles // 10\n\nprint(days(miles(7)))",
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
      nudge: "Stay on this task only: Your two-step recipe.",
      clue: "Apply the lesson idea to “Your two-step recipe”. Write two functions that return numbers, chain them, print a final integer of your choice (tests look for a newline).",
      partial: "A line from this solution:\nprint(plus(double(3)))",
      full: "Your two-step recipe\nStay on this task only: Your two-step recipe.\n\nAnswer:\ndef double(n):\n    return n * 2\n\ndef plus(n):\n    return n + 1\n\nprint(plus(double(3)))",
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
          nudge: "Stay on this task only: Predict.",
          clue: "Apply the lesson idea to “Predict”. Not this: 4 then 5; 0.",
          partial: "The matching choice for “Predict” is:\n4",
          full: "Predict\nStay on this task only: Predict.\n\nAnswer:\n4",
        }),
        predict: {
          code: "def first_pos(xs):\n    for n in xs:\n        if n > 0:\n            return n\n    return 0\nprint(first_pos([-1, 4, 5]))",
          choices: [
            { id: "a", text: "4", correct: true },
            { id: "b", text: "4 then 5", misconceptionId: "return.breaks.loop" },
            { id: "c", text: "0", misconceptionId: "func.print.return" },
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
          nudge: "Stay on this task only: Name the verb.",
          clue: "Apply the lesson idea to “Name the verb”. Not this: do_stuff; print.",
          partial: "The matching choice for “Name the verb” is:\ngrams or to_grams — a verb/noun for that job.",
          full: "Name the verb\nStay on this task only: Name the verb.\n\nAnswer:\ngrams or to_grams — a verb/noun for that job.",
        }),
        choices: [
          { id: "a", text: "grams or to_grams — a verb/noun for that job.", correct: true },
          { id: "b", text: "do_stuff", misconceptionId: "func.print.return" },
          { id: "c", text: "print", misconceptionId: "func.print.return" },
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
          nudge: "Stay on this task only: Chain two.",
          clue: "Apply the lesson idea to “Chain two”. def add1(n) return n+1; def add2(n) return n+2; print add2(add1(1)) which is 4.",
          partial: "A line from this solution:\nprint(add2(add1(1)))",
          full: "Chain two\nStay on this task only: Chain two.\n\nAnswer:\ndef add1(n):\n    return n + 1\n\ndef add2(n):\n    return n + 2\n\nprint(add2(add1(1)))",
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
        nudge: "Stay on this task only: Skip spoiled grams.",
        clue: "Apply the lesson idea to “Skip spoiled grams”. Print every nonnegative spice amount, each on its own line. Use continue, not return, for negatives.",
        partial: "A line from this solution:\ncontinue",
        full: "Skip spoiled grams\nStay on this task only: Skip spoiled grams.\n\nAnswer:\ndef show(xs):\n    for n in xs:\n        if n < 0:\n            continue\n        print(n)\nshow([3, -1, 4])",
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
