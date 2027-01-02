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
        nudge: "Which key is inside the brackets?",
        clue: "\"oat\" is the key, so Python returns the number stored beside it, whatever the order.",
        partial: "Look at the pair that starts with \"oat\".",
        full: "Answer:\n4\n\n\"oat\" is the key, so Python returns the number stored beside it, whatever the order.",
      }),
      predict: {
        code: "prices = {\"tea\": 3, \"oat\": 4}\nprint(prices[\"oat\"])",
        choices: [
          { id: "a", text: "4", correct: true },
          { id: "b", text: "3", misconceptionId: "dict.order.index", whyWrong: "3 is the price of tea. The lookup asks for oat." },
          { id: "c", text: "KeyError", misconceptionId: "dict.key.missing", whyWrong: "oat is a key in this dict, so there is no error." },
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
        nudge: "What would you do by hand for each thing in the cart?",
        clue: "Look up its price, add it to the total, go on to the next. A loop does that for a cart of any length.",
        partial: "The same two steps happen for every item, so you write them once inside a loop.",
        full: "Answer:\nThe same lookup-and-add step repeats once per item.\n\nLook up its price, add it to the total, go on to the next. A loop does that for a cart of any length.",
      }),
      choices: [
        { id: "a", text: "The same lookup-and-add step repeats once per item.", correct: true },
        { id: "b", text: "Dicts cannot be read without a for loop.", whyWrong: "One lookup needs no loop at all: prices['tea'] works alone. The loop is there because the cart has many items." },
        { id: "c", text: "range(cart) is required to include the last item.", whyWrong: "range needs a number, not a list. You can loop over the cart directly with for item in cart." },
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
        nudge: "item holds a product name such as 'tea'. What does the dict want between its brackets?",
        clue: "The dict is asked by key, and item holds the key.",
        partial: "The dict comes first, then the key in brackets.",
        full: "Answer:\nprices[item]\n\nThe dict is asked by key, and item holds the key.",
      }),
      choices: [
        { id: "a", text: "prices[item]", correct: true },
        { id: "b", text: "prices[0]", misconceptionId: "dict.order.index", whyWrong: "The dict has product names as keys, not positions, so 0 gives a KeyError." },
        { id: "c", text: "item[prices]", whyWrong: "That is the wrong way round. item is only a word. The prices are in the dict." },
      ],
    },
  ],
  learn: {
    bigIdea: "A small project is just last week's tools in one story: list + dict + loop + total.",
    plainEnglish:
      "You run a corner shop. prices maps each product name to an integer cost. cart lists what someone grabbed, repeats allowed. Walk the cart with for, add prices[item] into total starting at 0, then print the total. That is the whole tracker. A quiz game is the same shape with questions instead of groceries. We will offer that as a level-up.",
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
        nudge: "total starts at 0. Add the price of jam, then the price of tea.",
        clue: "Turn one makes total 5, turn two adds 3. The print is after the loop.",
        partial: "The sum is 5 + 3.",
        full: "Answer:\n8\n\nTurn one makes total 5, turn two adds 3. The print is after the loop.",
      }),
      predict: {
        code: "prices = {\"jam\": 5, \"tea\": 3}\ncart = [\"jam\", \"tea\"]\ntotal = 0\nfor item in cart:\n    total = total + prices[item]\nprint(total)",
        choices: [
          { id: "a", text: "8", correct: true },
          { id: "b", text: "5", whyWrong: "5 is the total after the first item. The loop goes on and adds the tea as well." },
          { id: "c", text: "jamtea", whyWrong: "total starts as the number 0 and prices are numbers, so + adds. No words are joined." },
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
          nudge: "The key kiwi was never stored. Are square brackets forgiving about that?",
          clue: "A lookup with brackets stops the program when the key is not there.",
          partial: "The loop stops at kiwi with a KeyError.",
          full: "Answer:\nraises KeyError.\n\nA lookup with brackets stops the program when the key is not there.",
        }),
        choices: [
          { id: "a", text: "raises KeyError.", correct: true },
          { id: "b", text: "adds None, total unchanged.", misconceptionId: "dict.key.missing", whyWrong: "Brackets never give None. Even if they did, a number plus None is an error, not an unchanged total." },
          { id: "c", text: "adds 0 automatically.", misconceptionId: "dict.key.missing", whyWrong: "Python does not fill in a price. You would write prices.get(item, 0) to count unknown items as 0." },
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
        nudge: "Three things must exist before the loop starts. The total is shown after it.",
        clue: "prices, cart and total can come in any order, as long as all three are above the loop. The final print is at the left edge.",
        partial: "for item in cart:\n    total = total + prices[item]",
        full: "Answer:\nprices = {\"tea\": 3, \"bun\": 2}\ncart = [\"tea\", \"bun\", \"tea\"]\ntotal = 0\nfor item in cart:\n    total = total + prices[item]\nprint(total)\n\nprices, cart and total can come in any order, as long as all three are above the loop. The final print is at the left edge.",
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
        nudge: "Which line repeats that should happen only once?",
        clue: "Take the indent away from print(total), so it is no longer part of the loop.",
        partial: "The last line moves to the left edge, under for and not under total.",
        full: "Answer:\nprices = {\"tea\": 3, \"oat\": 4}\ncart = [\"tea\", \"oat\"]\ntotal = 0\nfor item in cart:\n    total = total + prices[item]\nprint(total)\n\nTake the indent away from print(total), so it is no longer part of the loop.",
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
        nudge: "Set up the prices, the cart and a total of 0. Then loop over the cart.",
        clue: "Each turn adds prices[item] to total. Print total once, after the loop.",
        partial: "for item in cart:\n    total = total + prices[item]",
        full: "Answer:\nprices = {\"mug\": 8, \"tea\": 3, \"oat\": 4}\ncart = [\"mug\", \"tea\", \"tea\"]\ntotal = 0\nfor item in cart:\n    total = total + prices[item]\nprint(total)\n\nEach turn adds prices[item] to total. Print total once, after the loop.",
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
        nudge: "It is the same till with fruit. pear is in the cart three times.",
        clue: "Keep one entry per fruit in the dict and let the loop count the repeats.",
        partial: "cart = [\"pear\", \"fig\", \"pear\", \"pear\"]",
        full: "Answer:\nprices = {\"pear\": 2, \"fig\": 5}\ncart = [\"pear\", \"fig\", \"pear\", \"pear\"]\ntotal = 0\nfor item in cart:\n    total = total + prices[item]\nprint(total)\n\nKeep one entry per fruit in the dict and let the loop count the repeats.",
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
      nudge: "Pick two products and prices, then a cart that uses those same names.",
      clue: "Every name in the cart must be spelled exactly like its key in the dict, or you get a KeyError.",
      partial: "total = 0\nfor item in cart:",
      full: "Answer:\nprices = {\"nori\": 2, \"rice\": 10}\ncart = [\"nori\", \"rice\"]\ntotal = 0\nfor item in cart:\n    total = total + prices[item]\nprint(total)\n\nEvery name in the cart must be spelled exactly like its key in the dict, or you get a KeyError.",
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
          nudge: "How many buns are in the cart, and what does each one cost?",
          clue: "total goes 2, 4, then one more step.",
          partial: "Three turns, and each adds 2.",
          full: "Answer:\n6\n\ntotal goes 2, 4, then one more step.",
        }),
        predict: {
          code: "prices = {\"bun\": 2}\ncart = [\"bun\", \"bun\", \"bun\"]\ntotal = 0\nfor item in cart:\n    total = total + prices[item]\nprint(total)",
          choices: [
            { id: "a", text: "6", correct: true },
            { id: "b", text: "2", whyWrong: "2 is the total after one bun. The loop runs once for every bun in the cart." },
            { id: "c", text: "0", whyWrong: "0 is only the starting value. Each turn of the loop adds a price to it." },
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
          nudge: "Does scan = cart make a second list?",
          clue: "It makes a second name. A change through one name shows through the other.",
          partial: "There is one list with two names, so the tea is in both.",
          full: "Answer:\nYes, same list object.\n\nIt makes a second name. A change through one name shows through the other.",
        }),
        choices: [
          { id: "a", text: "Yes, same list object.", correct: true },
          { id: "b", text: "No, append copies.", misconceptionId: "list.alias", whyWrong: "append changes the list itself. It does not make a copy, and neither does scan = cart." },
          { id: "c", text: "Only if tea is already a key.", whyWrong: "The prices dict plays no part here. append adds any value to the list." },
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
          nudge: "One product and a cart with one thing in it. The loop still works.",
          clue: "Start total at 0, loop over the cart, add the price, print after the loop.",
          partial: "prices = {\"jam\": 5}\ncart = [\"jam\"]",
          full: "Answer:\nprices = {\"jam\": 5}\ncart = [\"jam\"]\ntotal = 0\nfor item in cart:\n    total = total + prices[item]\nprint(total)\n\nStart total at 0, loop over the cart, add the price, print after the loop.",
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
