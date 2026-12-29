import type { DayContent } from "../../interfaces/content";
import { ladder } from "../ladder";

export const day13: DayContent = {
  id: 13,
  week: 2,
  kind: "project",
  title: "Project: corner-shop tracker",
  subtitle: "Loop a cart through a price book",
  skills: ["project", "loops-plus-dicts", "running-total"],
  conceptIds: ["project.shop", "dict.lookup", "loop.for"],
  estimatedMinutes: { core: 45, levelUp: 15 },
  warmup: [
    {
      id: "d13-w1",
      kind: "predict",
      conceptIds: ["dict.lookup"],
      title: "Price of tea",
      prompt: "What does this index or slice print? Read every line, then pick the matching output.",
      estimatedMinutes: 1,
      hintLadder: ladder({
        nudge: "A dict answers by key. The key you write must be one that was stored.",
        clue: "Use the key that was stored, spelling and type included. Not this: 3; KeyError.",
        partial: "The matching choice for “Price of tea” is:\n4",
        full: "Price of tea\nUse the key that was stored, spelling and type included.\n\nAnswer:\n4",
      }),
      predict: {
        code: "prices = {\"tea\": 3, \"oat\": 4}\nprint(prices[\"oat\"])",
        choices: [
          { id: "a", text: "4", correct: true },
          { id: "b", text: "3", misconceptionId: "dict.key.missing" },
          { id: "c", text: "KeyError", misconceptionId: "dict.key.missing" },
        ],
      },
    },
    {
      id: "d13-w2",
      kind: "mcq",
      conceptIds: ["loop.for"],
      title: "Why a loop here?",
      prompt: "A cart is ['tea', 'tea', 'oat']. Why loop instead of adding by hand?",
      estimatedMinutes: 1,
      hintLadder: ladder({
        nudge: "A for loop visits each value once. Indented lines repeat; lines under the loop run after it.",
        clue: "Apply the lesson idea to “Why a loop here?”. Not this: Dicts cannot be read without a for loop.; range(cart) is required to include the last item..",
        partial: "The matching choice for “Why a loop here?” is:\nThe same lookup-and-add step repeats once per item.",
        full: "Why a loop here?\nA for loop visits each value once. Indented lines repeat; lines under the loop run after it.\n\nAnswer:\nThe same lookup-and-add step repeats once per item.",
      }),
      choices: [
        { id: "a", text: "The same lookup-and-add step repeats once per item.", correct: true },
        { id: "b", text: "Dicts cannot be read without a for loop.", misconceptionId: "dict.order.index" },
        { id: "c", text: "range(cart) is required to include the last item.", misconceptionId: "range.inclusive" },
      ],
    },
    {
      id: "d13-w3",
      kind: "mcq",
      conceptIds: ["dict.order.index"],
      title: "Not slot zero",
      prompt: "Inside the loop, how do you get the price of item?",
      estimatedMinutes: 1,
      hintLadder: ladder({
        nudge: "A dict is not a list. You look up a key; you do not count a position.",
        clue: "Apply the lesson idea to “Not slot zero”. Not this: prices[0]; item[prices].",
        partial: "The matching choice for “Not slot zero” is:\nprices[item]",
        full: "Not slot zero\nA dict is not a list. You look up a key; you do not count a position.\n\nAnswer:\nprices[item]",
      }),
      choices: [
        { id: "a", text: "prices[item]", correct: true },
        { id: "b", text: "prices[0]", misconceptionId: "dict.order.index" },
        { id: "c", text: "item[prices]", misconceptionId: "dict.order.index" },
      ],
    },
  ],
  learn: {
    bigIdea: "A small project is just last week's tools in one story: list + dict + loop + total.",
    plainEnglish:
      "You run a corner shop. prices maps each product name to an integer cost. cart lists what someone grabbed, repeats allowed. Walk the cart with for, add prices[item] into total starting at 0, then print the total. That is the whole tracker. A quiz game is the same shape with questions instead of groceries — we will offer that as a level-up.",
    analogy: {
      setup: "A paper till: left column is the price book, right column is the basket, you add as you scan.",
      mapping: "Price book is the dict. Basket is the list. Scanning is the for loop. The running ink total is total.",
    },
    whyItMatters: "Tomorrow's checkpoint will ask you to write a loop+list+dict program under a little pressure.",
    workedExample: {
      id: "d13-ex",
      title: "Two teas and oats",
      code: "prices = {\"tea\": 3, \"oat\": 4}\ncart = [\"tea\", \"tea\", \"oat\"]\ntotal = 0\nfor item in cart:\n    total = total + prices[item]\nprint(total)",
      subgoals: [
        { lineStart: 1, lineEnd: 2, label: "price book and basket" },
        { lineStart: 3, lineEnd: 5, label: "scan each item into total" },
        { lineStart: 6, lineEnd: 6, label: "show the till total" },
      ],
      whyItMatters: "3 + 3 + 4 is 10. Repeats in the cart are two separate scans.",
      precomputedOutput: "10",
      precomputedTrace: [
        { line: 1, locals: { prices: "{'tea': 3, 'oat': 4}" }, stdout: "" },
        {
          line: 2,
          locals: { prices: "{'tea': 3, 'oat': 4}", cart: "['tea', 'tea', 'oat']" },
          stdout: "",
        },
        {
          line: 3,
          locals: { prices: "{'tea': 3, 'oat': 4}", cart: "['tea', 'tea', 'oat']", total: "0" },
          stdout: "",
        },
        {
          line: 4,
          locals: {
            prices: "{'tea': 3, 'oat': 4}",
            cart: "['tea', 'tea', 'oat']",
            total: "0",
            item: "'tea'",
          },
          stdout: "",
        },
        {
          line: 5,
          locals: {
            prices: "{'tea': 3, 'oat': 4}",
            cart: "['tea', 'tea', 'oat']",
            total: "3",
            item: "'tea'",
          },
          stdout: "",
        },
        {
          line: 5,
          locals: {
            prices: "{'tea': 3, 'oat': 4}",
            cart: "['tea', 'tea', 'oat']",
            total: "10",
            item: "'oat'",
          },
          stdout: "",
        },
        {
          line: 6,
          locals: {
            prices: "{'tea': 3, 'oat': 4}",
            cart: "['tea', 'tea', 'oat']",
            total: "10",
            item: "'oat'",
          },
          stdout: "10\n",
        },
      ],
    },
  },
  see: {
    predict: {
      id: "d13-pred",
      kind: "predict",
      conceptIds: ["project.shop"],
      title: "Predict before you run",
      prompt: "What total prints?",
      estimatedMinutes: 2,
      hintLadder: ladder({
        nudge: "Stay on this task only: Predict before you run.",
        clue: "Apply the lesson idea to “Predict before you run”. Not this: 5; jamtea.",
        partial: "The matching choice for “Predict before you run” is:\n8",
        full: "Predict before you run\nStay on this task only: Predict before you run.\n\nAnswer:\n8",
      }),
      predict: {
        code: "prices = {\"jam\": 5, \"tea\": 3}\ncart = [\"jam\", \"tea\"]\ntotal = 0\nfor item in cart:\n    total = total + prices[item]\nprint(total)",
        choices: [
          { id: "a", text: "8", correct: true },
          { id: "b", text: "5", misconceptionId: "dict.key.missing" },
          { id: "c", text: "jamtea", misconceptionId: "print.sep.concat" },
        ],
      },
    },
    investigate: [
      {
        id: "d13-inv",
        kind: "mcq",
        conceptIds: ["dict.key.missing"],
        title: "Unknown SKU",
        prompt: "If cart contains 'kiwi' and prices has no kiwi key, the lookup prices[item]…",
        estimatedMinutes: 2,
        hintLadder: ladder({
          nudge: "A missing key raises KeyError. Check membership, or catch KeyError, before you read it.",
          clue: "That key was never stored, so a bare lookup crashes. Not this: adds None, total unchanged.; adds 0 automatically..",
          partial: "The matching choice for “Unknown SKU” is:\nraises KeyError.",
          full: "Unknown SKU\nThat key was never stored, so a bare lookup crashes.\n\nAnswer:\nraises KeyError.",
        }),
        choices: [
          { id: "a", text: "raises KeyError.", correct: true },
          { id: "b", text: "adds None, total unchanged.", misconceptionId: "dict.key.missing" },
          { id: "c", text: "adds 0 automatically.", misconceptionId: "dict.key.missing" },
        ],
      },
    ],
  },
  try: [
    {
      id: "d13-parsons",
      kind: "parsons",
      conceptIds: ["project.shop"],
      title: "Assemble the till",
      prompt: "Build the running-total tracker for this cart.",
      estimatedMinutes: 6,
      hintLadder: ladder({
        nudge: "Stay on this task only: Assemble the till.",
        clue: "Apply the lesson idea to “Assemble the till”. Build the running-total tracker for this cart.",
        partial: "A line from this solution:\nprint(total)",
        full: "Assemble the till\nStay on this task only: Assemble the till.\n\nAnswer:\nprices = {\"tea\": 3, \"bun\": 2}\ncart = [\"tea\", \"bun\", \"tea\"]\ntotal = 0\nfor item in cart:\n    total = total + prices[item]\nprint(total)",
      }),
      parsons: {
        blocks: [
          { id: "p1", text: "prices = {\"tea\": 3, \"bun\": 2}", indent: 0 },
          { id: "p2", text: "cart = [\"tea\", \"bun\", \"tea\"]", indent: 0 },
          { id: "p3", text: "total = 0", indent: 0 },
          { id: "p4", text: "for item in cart:", indent: 0 },
          { id: "p5", text: "total = total + prices[item]", indent: 1 },
          { id: "p6", text: "print(total)", indent: 0 },
          { id: "p7", text: "total = total + prices[0]", indent: 1, distractor: true, misconceptionId: "dict.order.index" },
          { id: "p8", text: "print(total)", indent: 1, distractor: true, misconceptionId: "loop.body.print" },
        ],
        solution: ["p1", "p2", "p3", "p4", "p5", "p6"],
        alternatives: [["p1", "p3", "p2", "p4", "p5", "p6"], ["p2", "p1", "p3", "p4", "p5", "p6"], ["p2", "p3", "p1", "p4", "p5", "p6"], ["p3", "p1", "p2", "p4", "p5", "p6"], ["p3", "p2", "p1", "p4", "p5", "p6"]],
      },
    },
    {
      id: "d13-fix",
      kind: "fix-bug",
      conceptIds: ["loop.body.print"],
      title: "The till prints too often",
      prompt: "Print the total once after scanning. It currently prints inside the loop.",
      estimatedMinutes: 5,
      starterCode:
        "prices = {\"tea\": 3, \"oat\": 4}\ncart = [\"tea\", \"oat\"]\ntotal = 0\nfor item in cart:\n    total = total + prices[item]\n    print(total)",
      bugDescription: "loop.body.print: the final print must align with for, not sit inside the body.",
      tests: [{ id: "t1", expectedStdout: "7\n" }],
      referenceSolution:
        "prices = {\"tea\": 3, \"oat\": 4}\ncart = [\"tea\", \"oat\"]\ntotal = 0\nfor item in cart:\n    total = total + prices[item]\nprint(total)",
      hintLadder: ladder({
        nudge: "Every indented line under the loop repeats. A print lined up with for runs once.",
        clue: "Apply the lesson idea to “The till prints too often”. Print the total once after scanning. It currently prints inside the loop.",
        partial: "A line from this solution:\nprint(total)",
        full: "The till prints too often\nEvery indented line under the loop repeats. A print lined up with for runs once.\n\nAnswer:\nprices = {\"tea\": 3, \"oat\": 4}\ncart = [\"tea\", \"oat\"]\ntotal = 0\nfor item in cart:\n    total = total + prices[item]\nprint(total)",
      }),
    },
    {
      id: "d13-blank",
      kind: "blank",
      conceptIds: ["project.shop"],
      title: "Build the tracker",
      prompt:
        "prices: mug=8, tea=3, oat=4. cart: mug, tea, tea. Loop to total. Print only the integer total (14).",
      estimatedMinutes: 10,
      fromScratch: true,
      starterCode: "",
      tests: [{ id: "t1", expectedStdout: "14\n" }],
      referenceSolution:
        "prices = {\"mug\": 8, \"tea\": 3, \"oat\": 4}\ncart = [\"mug\", \"tea\", \"tea\"]\ntotal = 0\nfor item in cart:\n    total = total + prices[item]\nprint(total)",
      hintLadder: ladder({
        nudge: "Stay on this task only: Build the tracker.",
        clue: "Apply the lesson idea to “Build the tracker”. prices: mug=8, tea=3, oat=4. cart: mug, tea, tea. Loop to total. Print only the integer total (14).",
        partial: "A line from this solution:\nprint(total)",
        full: "Build the tracker\nStay on this task only: Build the tracker.\n\nAnswer:\nprices = {\"mug\": 8, \"tea\": 3, \"oat\": 4}\ncart = [\"mug\", \"tea\", \"tea\"]\ntotal = 0\nfor item in cart:\n    total = total + prices[item]\nprint(total)",
      }),
    },
    {
      id: "d13-x",
      kind: "blank",
      conceptIds: ["project.shop"],
      title: "Transfer: market fruit",
      prompt: "prices pear=2, fig=5. cart: pear, fig, pear, pear. Print the total.",
      estimatedMinutes: 6,
      fromScratch: true,
      isTransfer: true,
      transferOf: "d13-blank",
      tests: [{ id: "t1", expectedStdout: "11\n" }],
      referenceSolution:
        "prices = {\"pear\": 2, \"fig\": 5}\ncart = [\"pear\", \"fig\", \"pear\", \"pear\"]\ntotal = 0\nfor item in cart:\n    total = total + prices[item]\nprint(total)",
      hintLadder: ladder({
        nudge: "Stay on this task only: Transfer: market fruit.",
        clue: "Apply the lesson idea to “Transfer: market fruit”. prices pear=2, fig=5. cart: pear, fig, pear, pear. Print the total.",
        partial: "A line from this solution:\nprint(total)",
        full: "Transfer: market fruit\nStay on this task only: Transfer: market fruit.\n\nAnswer:\nprices = {\"pear\": 2, \"fig\": 5}\ncart = [\"pear\", \"fig\", \"pear\", \"pear\"]\ntotal = 0\nfor item in cart:\n    total = total + prices[item]\nprint(total)",
      }),
    },
  ],
  makeItYours: {
    id: "d13-make",
    kind: "blank",
    conceptIds: ["project.shop"],
    title: "Stock your own shop",
    prompt:
      "Invent two products with integer prices and a cart of at least two items. Print the total as a number. (Tests only check that a digit appears.)",
    estimatedMinutes: 8,
    fromScratch: true,
    contextTag: "budgeting",
    tests: [{ id: "t1", expectedStdoutContains: ["\n"] }],
    referenceSolution:
      "prices = {\"nori\": 2, \"rice\": 10}\ncart = [\"nori\", \"rice\"]\ntotal = 0\nfor item in cart:\n    total = total + prices[item]\nprint(total)",
    hintLadder: ladder({
      nudge: "Stay on this task only: Stock your own shop.",
      clue: "Apply the lesson idea to “Stock your own shop”. Invent two products with integer prices and a cart of at least two items. Print the total as a number. (Tests only check that a digit…",
      partial: "A line from this solution:\nprint(total)",
      full: "Stock your own shop\nStay on this task only: Stock your own shop.\n\nAnswer:\nprices = {\"nori\": 2, \"rice\": 10}\ncart = [\"nori\", \"rice\"]\ntotal = 0\nfor item in cart:\n    total = total + prices[item]\nprint(total)",
    }),
    explainBack: {
      prompt: "Where does the running total live, and when do you print it?",
      keyIdeas: ["before loop", "add", "after"],
    },
  },
  recap: {
    bullets: [
      "Price book = dict, cart = list, scan = for.",
      "Start total at 0; add inside; print after.",
      "A missing product key is a KeyError, not a silent 0.",
    ],
    explainBack: {
      prompt: "Walk through totaling ['tea', 'tea'] with tea costing 3.",
      keyIdeas: ["0", "3", "6"],
    },
    masteryCheck: [
      {
        id: "d13-c1",
        kind: "predict",
        conceptIds: ["project.shop"],
        title: "Predict",
        prompt: "What total does this snippet print?",
        estimatedMinutes: 1,
        hintLadder: ladder({
          nudge: "Stay on this task only: Predict.",
          clue: "Apply the lesson idea to “Predict”. Not this: 2; 0.",
          partial: "The matching choice for “Predict” is:\n6",
          full: "Predict\nStay on this task only: Predict.\n\nAnswer:\n6",
        }),
        predict: {
          code: "prices = {\"bun\": 2}\ncart = [\"bun\", \"bun\", \"bun\"]\ntotal = 0\nfor item in cart:\n    total = total + prices[item]\nprint(total)",
          choices: [
            { id: "a", text: "6", correct: true },
            { id: "b", text: "2", misconceptionId: "func.print.return" },
            { id: "c", text: "0", misconceptionId: "func.print.return" },
          ],
        },
      },
      {
        id: "d13-c2",
        kind: "mcq",
        conceptIds: ["list.alias"],
        title: "Aliasing the cart",
        prompt: "scan = cart; scan.append('tea') — does cart gain tea?",
        estimatedMinutes: 1,
        hintLadder: ladder({
          nudge: "b = a is a second name for the same list. Use .copy() when the copy must stay independent.",
          clue: "Assignment shares the list. .copy() makes an independent list. Not this: No, append copies.; Only if tea is already a key..",
          partial: "The matching choice for “Aliasing the cart” is:\nYes, same list object.",
          full: "Aliasing the cart\nAssignment shares the list. .copy() makes an independent list.\n\nAnswer:\nYes, same list object.",
        }),
        choices: [
          { id: "a", text: "Yes, same list object.", correct: true },
          { id: "b", text: "No, append copies.", misconceptionId: "list.alias" },
          { id: "c", text: "Only if tea is already a key.", misconceptionId: "list.alias" },
        ],
      },
      {
        id: "d13-c3",
        kind: "blank",
        conceptIds: ["project.shop"],
        title: "One-item till",
        prompt: "prices jam=5. cart = ['jam']. Print the total.",
        estimatedMinutes: 3,
        fromScratch: true,
        tests: [{ id: "t1", expectedStdout: "5\n" }],
        referenceSolution:
          "prices = {\"jam\": 5}\ncart = [\"jam\"]\ntotal = 0\nfor item in cart:\n    total = total + prices[item]\nprint(total)",
        hintLadder: ladder({
          nudge: "Stay on this task only: One-item till.",
          clue: "Apply the lesson idea to “One-item till”. prices jam=5. cart = ['jam']. Print the total.",
          partial: "A line from this solution:\nprint(total)",
          full: "One-item till\nStay on this task only: One-item till.\n\nAnswer:\nprices = {\"jam\": 5}\ncart = [\"jam\"]\ntotal = 0\nfor item in cart:\n    total = total + prices[item]\nprint(total)",
        }),
      },
    ],
  },
  levelUp: [
    {
      id: "d13-lu",
      kind: "blank",
      conceptIds: ["project.quiz"],
      title: "Optional: two-question quiz",
      prompt:
        "Ask two questions with input(). First correct answer is Tokyo (capital of Japan). Second is 4 (2+2). Print the integer score 0, 1, or 2 as the only output after the questions (do not echo prompts).",
      estimatedMinutes: 12,
      fromScratch: true,
      tests: [
        { id: "t1", stdin: "Tokyo\n4\n", expectedStdout: "2\n" },
        { id: "t2", stdin: "Osaka\n4\n", expectedStdout: "1\n" },
        { id: "t3", stdin: "Tokyo\n5\n", expectedStdout: "1\n" },
      ],
      referenceSolution:
        "score = 0\na = input()\nif a == \"Tokyo\":\n    score = score + 1\nb = input()\nif b == \"4\":\n    score = score + 1\nprint(score)",
      hintLadder: ladder({
        nudge: "input() always returns text. Compare the second answer to the string '4'.",
        clue: "Start score at 0. Add 1 for each match. Print once at the end.",
        partial: "score = 0\na = input()\nif a == \"Tokyo\":\n    score = score + 1",
        full: "score = 0\na = input()\nif a == \"Tokyo\":\n    score = score + 1\nb = input()\nif b == \"4\":\n    score = score + 1\nprint(score)",
      }),
    },
  ],
  tutor: {
    simpler:
      "Write the prices, write the cart, set total to 0, loop, add, print. That is the shop.",
    anotherExample: {
      id: "d13-ex2",
      title: "Sports concession",
      code: "prices = {\"water\": 2, \"pretzel\": 5}\ncart = [\"pretzel\", \"water\"]\ntotal = 0\nfor item in cart:\n    total = total + prices[item]\nprint(total)",
      subgoals: [
        { lineStart: 1, lineEnd: 2, label: "stadium prices and order" },
        { lineStart: 3, lineEnd: 6, label: "scan and print 7" },
      ],
      whyItMatters: "Same till, ballpark snacks instead of groceries.",
      precomputedOutput: "7",
    },
    reviewYesterday: "Dicts look up by key. Today those lookups live inside a loop that is your whole mini-app.",
  },
};
