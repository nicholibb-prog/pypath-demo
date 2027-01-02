import type { DayContent } from "../../interfaces/content";
import { ladder } from "../ladder";

export const day27: DayContent = {
  id: 27,
  week: 4,
  kind: "capstone",
  title: "Capstone PLAN: Trail Journal",
  subtitle: "Name the verbs before you write the hike log",
  skills: ["planning", "decomposition", "capstone"],
  conceptIds: ["capstone.plan", "func.decompose"],
  estimatedMinutes: { core: 40, levelUp: 10 },
  warmup: [
    {
      id: "d27-w1",
      kind: "mcq",
      conceptIds: ["capstone.plan"],
      title: "What is Trail Journal?",
      prompt: "The capstone is a hiking log. What is one trip stored as?",
      estimatedMinutes: 1,
      hintLadder: ladder({
        nudge: "One trip has two facts, a name and a number of miles. Which container has names for its parts?",
        clue: "A dict holds the two facts under their own keys. The log is a list of these dicts.",
        partial: "For example {\"name\": \"oslo\", \"miles\": 4}, in a list with the other trips.",
        full: "Answer:\na dict with name and miles, sitting in a list.\n\nA dict holds the two facts under their own keys. The log is a list of these dicts.",
      }),
      choices: [
        { id: "a", text: "a dict with name and miles, sitting in a list.", correct: true },
        { id: "b", text: "a live weather API.", whyWrong: "The journal works without the internet. It stores what you type in." },
        { id: "c", text: "a class only, no lists allowed until level-up.", whyWrong: "Lists are the heart of this project. A class is an extra you can try later." },
      ],
    },
    {
      id: "d27-w2",
      kind: "mcq",
      conceptIds: ["func.decompose"],
      title: "Why plan functions first?",
      prompt: "Planning add_trip vs total_miles separately helps because…",
      estimatedMinutes: 1,
      hintLadder: ladder({
        nudge: "How would you test one small job without running the whole journal?",
        clue: "A function that returns its answer can be checked with one assert.",
        partial: "assert total_miles([]) == 0 is only possible if the function returns.",
        full: "Answer:\neach verb has a clear return value you can assert later.\n\nA function that returns its answer can be checked with one assert.",
      }),
      choices: [
        { id: "a", text: "each verb has a clear return value you can assert later.", correct: true },
        { id: "b", text: "Python requires a plan.txt file.", whyWrong: "Python needs no plan file. The plan is for you." },
        { id: "c", text: "print inside every helper is the plan.", whyWrong: "Helpers that only print cannot be tested or used by other functions. Let them return." },
      ],
    },
    {
      id: "d27-w3",
      kind: "predict",
      conceptIds: ["nest.dict"],
      title: "A trip lookup",
      prompt: "What does this index or slice print? Read every line, then pick the matching output.",
      estimatedMinutes: 1,
      hintLadder: ladder({
        nudge: "Which key is in the brackets?",
        clue: "miles is the key, and the number beside it is the value.",
        partial: "The distance, not the place.",
        full: "Answer:\n4\n\nmiles is the key, and the number beside it is the value.",
      }),
      predict: {
        code: "trip = {\"name\": \"oslo\", \"miles\": 4}\nprint(trip[\"miles\"])",
        choices: [
          { id: "a", text: "4", correct: true },
          { id: "b", text: "oslo", whyWrong: "oslo belongs to the key name. The lookup asks for miles." },
          { id: "c", text: "KeyError", misconceptionId: "dict.key.missing", whyWrong: "miles is a key in this dict, so the lookup finds it." },
        ],
      },
    },
  ],
  learn: {
    bigIdea: "Planning is naming data and verbs. The Trail Journal is a list of trip dicts plus four functions.",
    plainEnglish:
      "For the next four days you will build Trail Journal: a log of hikes. Each hike is {\"name\": \"oslo\", \"miles\": 4}. The list of those dicts is trips. Plan four verbs: add_trip(trips, name, miles) returns the same list after appending; total_miles(trips) returns an int; longest_name(trips) returns the name with the most miles; save/load uses local JSON in a file, not the internet. Today you print the plan and write stubs. Tomorrow you fill them.",
    analogy: {
      setup: "A trail map with labeled waypoints before anyone walks.",
      mapping: "Waypoints are function names. Distances on the map are return types. Walking is Day 28.",
    },
    whyItMatters: "Unplanned capstones become one 80-line loop you cannot test.",
    workedExample: {
      id: "d27-ex",
      title: "The feature poster",
      code: "print(\"1 add_trip\")\nprint(\"2 total_miles\")\nprint(\"3 longest_name\")\nprint(\"4 save json\")",
      subgoals: [
        { lineStart: 1, lineEnd: 2, label: "mutate and measure verbs" },
        { lineStart: 3, lineEnd: 4, label: "choose a winner; persist as JSON" },
      ],
      whyItMatters: "If you can print the verbs, you can implement them one at a time.",
      precomputedOutput: "1 add_trip\n2 total_miles\n3 longest_name\n4 save json",
    },
  },
  see: {
    predict: {
      id: "d27-pred",
      kind: "predict",
      conceptIds: ["capstone.plan"],
      title: "Predict a stub",
      prompt: "What prints if a stub returns 0 and we print it?",
      estimatedMinutes: 2,
      hintLadder: ladder({
        nudge: "A stub is a function that is not finished yet. What does this one return?",
        clue: "It ignores the list and always returns the same number.",
        partial: "The number in the return line.",
        full: "Answer:\n0\n\nIt ignores the list and always returns the same number.",
      }),
      predict: {
        code: "def total_miles(trips):\n    return 0\nprint(total_miles([]))",
        choices: [
          { id: "a", text: "0", correct: true },
          { id: "b", text: "None", misconceptionId: "func.print.return", whyWrong: "The stub has a return line, so the call gives 0 and not None." },
          { id: "c", text: "[]", whyWrong: "[] is what goes in. The function does not use it and returns 0." },
        ],
      },
    },
    investigate: [
      {
        id: "d27-inv",
        kind: "explain",
        conceptIds: ["capstone.plan"],
        title: "Talk the data model",
        prompt: "In two sentences: what is trips, and what does add_trip return?",
        estimatedMinutes: 4,
        keywordRule: ["list", "dict", "return"],
        hintLadder: ladder({
          nudge: "Say what kind of thing trips is, what each item in it is, and what add_trip hands back.",
          clue: "trips is a list. Each trip in it is a dict with a name and miles. add_trip gives the list back.",
          partial: "Try starting with: trips is a list, and each trip...",
          full: "A good answer: trips is a list, each trip is a dict, and add_trip will return that same list with the new trip in it.",
        }),
        explainBack: {
          prompt: "list of dicts; same list after append",
          keyIdeas: ["list", "dict", "return"],
        },
      },
    ],
  },
  try: [
    {
      id: "d27-parsons",
      kind: "parsons",
      conceptIds: ["capstone.plan"],
      title: "Order the feature poster",
      prompt: "Print the four planned verbs in this exact order.",
      estimatedMinutes: 5,
      hintLadder: ladder({
        nudge: "The numbers in the texts give you the order.",
        clue: "Two lines do not belong. One needs the internet, the other prints a function that does not exist yet.",
        partial: "print(\"1 add_trip\")",
        full: "Answer:\nprint(\"1 add_trip\")\nprint(\"2 total_miles\")\nprint(\"3 longest_name\")\nprint(\"4 save json\")\n\nTwo lines do not belong. One needs the internet, the other prints a function that does not exist yet.",
      }),
      parsons: {
        blocks: [
          { id: "p1", text: "print(\"1 add_trip\")", indent: 0 },
          { id: "p2", text: "print(\"2 total_miles\")", indent: 0 },
          { id: "p3", text: "print(\"3 longest_name\")", indent: 0 },
          { id: "p4", text: "print(\"4 save json\")", indent: 0 },
          { id: "p5", text: "print(requests.get(\"https://trails\"))", indent: 0, distractor: true, misconceptionId: "json.str.vs.obj" },
          { id: "p6", text: "print(total_miles)", indent: 0, distractor: true, misconceptionId: "func.call.paren" },
        ],
        solution: ["p1", "p2", "p3", "p4"],
      },
    },
    {
      id: "d27-blank",
      kind: "blank",
      conceptIds: ["capstone.plan"],
      title: "Print the plan",
      prompt:
        "From scratch, print exactly these four lines:\n1 add_trip\n2 total_miles\n3 longest_name\n4 save json",
      estimatedMinutes: 6,
      fromScratch: true,
      starterCode: "",
      tests: [
        {
          id: "t1",
          expectedStdout: "1 add_trip\n2 total_miles\n3 longest_name\n4 save json\n",
        },
      ],
      referenceSolution:
        "print(\"1 add_trip\")\nprint(\"2 total_miles\")\nprint(\"3 longest_name\")\nprint(\"4 save json\")",
      hintLadder: ladder({
        nudge: "Four prints, one for each line of the plan.",
        clue: "Copy the lines exactly, with the number, one space and the small letters. Each needs quotes.",
        partial: "print(\"2 total_miles\")",
        full: "Answer:\nprint(\"1 add_trip\")\nprint(\"2 total_miles\")\nprint(\"3 longest_name\")\nprint(\"4 save json\")\n\nCopy the lines exactly, with the number, one space and the small letters. Each needs quotes.",
      }),
    },
    {
      id: "d27-stubs",
      kind: "blank",
      conceptIds: ["capstone.plan"],
      title: "Transfer: cafe stubs",
      prompt:
        "Same stub skill, cafe story. Write add_item(order, name, cents) that returns order unchanged for now, total_cents(order) that returns 0, favorite_name(order) that returns \"\". Then print total_cents([]) and favorite_name([]).",
      estimatedMinutes: 8,
      fromScratch: true,
      isTransfer: true,
      transferOf: "d27-blank",
      tests: [{ id: "t1", expectedStdout: "0\n\n" }],
      referenceSolution:
        "def add_item(order, name, cents):\n    return order\n\ndef total_cents(order):\n    return 0\n\ndef favorite_name(order):\n    return \"\"\n\nprint(total_cents([]))\nprint(favorite_name([]))",
      hintLadder: ladder({
        nudge: "A stub only has a def line and a return line. You need three of them.",
        clue: "Return exactly what the task says for each: the order, the number 0, and an empty text.",
        partial: "def total_cents(order):\n    return 0",
        full: "Answer:\ndef add_item(order, name, cents):\n    return order\n\ndef total_cents(order):\n    return 0\n\ndef favorite_name(order):\n    return \"\"\n\nprint(total_cents([]))\nprint(favorite_name([]))\n\nReturn exactly what the task says for each: the order, the number 0, and an empty text.",
      }),
    },
  ],
  makeItYours: {
    id: "d27-make",
    kind: "explain",
    conceptIds: ["capstone.plan"],
    title: "Your trail names",
    prompt:
      "Name two real or invented hikes you might log, and say whether miles should be int or float (hint: int is easier to assert).",
    estimatedMinutes: 6,
    contextTag: "travel",
    keywordRule: ["int", "name", "miles"],
    hintLadder: ladder({
      nudge: "Two names, then one sentence about which kind of number is easier to compare exactly.",
      clue: "Whole numbers are exact, so int is the safe choice for miles.",
      partial: "Try starting with: I would log..., and I would store miles as an int because...",
      full: "A good answer gives each hike a name and says that miles should be int, because whole numbers compare exactly in an assert.",
    }),
    explainBack: {
      prompt: "ints, two names, list of dicts",
      keyIdeas: ["int", "name", "miles"],
    },
  },
  recap: {
    bullets: [
      "trips is a list of {name, miles} dicts.",
      "Plan verbs: add, total, longest, save JSON locally.",
      "Stubs return 0 or \"\" so tomorrow you can fill them.",
    ],
    explainBack: {
      prompt: "Why not call a live hiking API for this capstone?",
      keyIdeas: ["local", "JSON", "sandbox"],
    },
    masteryCheck: [
      {
        id: "d27-c1",
        kind: "mcq",
        conceptIds: ["capstone.plan"],
        title: "Return of add_trip",
        prompt: "add_trip should…",
        estimatedMinutes: 1,
        hintLadder: ladder({
          nudge: "The caller wants to go on working with the list. What should come back?",
          clue: "Two steps: append the new dict, then return trips.",
          partial: "The body has one line with append and one with return.",
          full: "Answer:\nappend a dict and return the list.\n\nTwo steps: append the new dict, then return trips.",
        }),
        choices: [
          { id: "a", text: "append a dict and return the list.", correct: true },
          { id: "b", text: "only print the hike.", misconceptionId: "func.print.return", whyWrong: "If it only prints, the trip is not stored and the caller gets None." },
          { id: "c", text: "return None always.", misconceptionId: "func.print.return", whyWrong: "None would leave the caller without a list to work with." },
        ],
      },
      {
        id: "d27-c2",
        kind: "predict",
        conceptIds: ["bool.truthy"],
        title: "Empty trips",
        prompt: "Does if trips: run when trips is []?",
        estimatedMinutes: 1,
        hintLadder: ladder({
          nudge: "What does an empty list count as in an if?",
          clue: "Empty lists count as False, so else runs.",
          partial: "The else branch prints its word.",
          full: "Answer:\nempty\n\nEmpty lists count as False, so else runs.",
        }),
        predict: {
          code: "trips = []\nif trips:\n    print(\"yes\")\nelse:\n    print(\"empty\")",
          choices: [
            { id: "a", text: "empty", correct: true },
            { id: "b", text: "yes", misconceptionId: "bool.truthy", whyWrong: "Only a list with something in it counts as True. This one is empty." },
            { id: "c", text: "Error", whyWrong: "if accepts a list. No comparison is needed." },
          ],
        },
      },
      {
        id: "d27-c3",
        kind: "blank",
        conceptIds: ["capstone.plan"],
        title: "One-line reminder",
        prompt: "Print the word plan.",
        estimatedMinutes: 2,
        fromScratch: true,
        tests: [{ id: "t1", expectedStdout: "plan\n" }],
        referenceSolution: "print(\"plan\")",
        hintLadder: ladder({
          nudge: "One print with one word in quotes.",
          clue: "Write it in small letters, as in the task.",
          partial: "print(\"plan\")",
          full: "Answer:\nprint(\"plan\")\n\nWrite it in small letters, as in the task.",
        }),
      },
    ],
  },
  levelUp: [
    {
      id: "d27-lu",
      kind: "explain",
      conceptIds: ["capstone.plan"],
      title: "Sketch save/load",
      prompt: "In two sentences, how will json.dumps plus with open save trips, and how will FileNotFoundError behave on load?",
      estimatedMinutes: 8,
      keywordRule: ["dumps", "with", "FileNotFoundError"],
      hintLadder: ladder({
        nudge: "Tell it in order: turn the list into text, write it to a file, and later read it again.",
        clue: "dumps makes the text and with open closes the file. If the file is missing on load, catch that one error.",
        partial: "Try starting with: json.dumps turns trips into text, and with open...",
        full: "A good answer: dumps makes text from the list, with open writes it and closes the file, and FileNotFoundError on load means that you start with an empty list.",
      }),
      explainBack: {
        prompt: "dumps to file; missing file → []",
        keyIdeas: ["dumps", "with", "FileNotFoundError"],
      },
    },
  ],
  tutor: {
    simpler:
      "Write down four function names. Each one does one job. Tomorrow you fill the jobs. Today you only print the map.",
    anotherExample: {
      id: "d27-ex2",
      title: "Same plan, cafe story",
      code: "print(\"1 add_item\")\nprint(\"2 total_cents\")",
      subgoals: [
        { lineStart: 1, lineEnd: 2, label: "verbs first, implementation later" },
      ],
      whyItMatters: "Planning is the same skill whether you log hikes or lattes.",
      precomputedOutput: "1 add_item\n2 total_cents",
    },
    reviewYesterday: "assert taught you to write contracts. Today the contracts are the capstone verbs.",
  },
};
