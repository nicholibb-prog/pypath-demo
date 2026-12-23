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
        nudge: "Say what the data is (a list of dicts) and what each function returns.",
        clue: "Apply the lesson idea to “What is Trail Journal?”. Not this: a live weather API.; a class only — no lists allowed until level-up..",
        partial: "The matching choice for “What is Trail Journal?” is:\na dict with name and miles, sitting in a list.",
        full: "What is Trail Journal?\nSay what the data is (a list of dicts) and what each function returns.\n\nAnswer:\na dict with name and miles, sitting in a list.",
      }),
      choices: [
        { id: "a", text: "a dict with name and miles, sitting in a list.", correct: true },
        { id: "b", text: "a live weather API.", misconceptionId: "json.str.vs.obj" },
        { id: "c", text: "a class only — no lists allowed until level-up.", misconceptionId: "list.alias" },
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
        nudge: "Stay on this task only: Why plan functions first?.",
        clue: "Apply the lesson idea to “Why plan functions first?”. Not this: Python requires a plan.txt file.; print inside every helper is the plan..",
        partial: "The matching choice for “Why plan functions first?” is:\neach verb has a clear return value you can assert later.",
        full: "Why plan functions first?\nStay on this task only: Why plan functions first?.\n\nAnswer:\neach verb has a clear return value you can assert later.",
      }),
      choices: [
        { id: "a", text: "each verb has a clear return value you can assert later.", correct: true },
        { id: "b", text: "Python requires a plan.txt file.", misconceptionId: "file.close" },
        { id: "c", text: "print inside every helper is the plan.", misconceptionId: "func.print.return" },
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
        nudge: "Stay on this task only: A trip lookup.",
        clue: "Apply the lesson idea to “A trip lookup”. Not this: oslo; KeyError.",
        partial: "The matching choice for “A trip lookup” is:\n4",
        full: "A trip lookup\nStay on this task only: A trip lookup.\n\nAnswer:\n4",
      }),
      predict: {
        code: "trip = {\"name\": \"oslo\", \"miles\": 4}\nprint(trip[\"miles\"])",
        choices: [
          { id: "a", text: "4", correct: true },
          { id: "b", text: "oslo", misconceptionId: "dict.key.missing" },
          { id: "c", text: "KeyError", misconceptionId: "dict.key.missing" },
        ],
      },
    },
  ],
  learn: {
    bigIdea: "Planning is naming data and verbs. The Trail Journal is a list of trip dicts plus four functions.",
    plainEnglish:
      "For the next four days you will build Trail Journal: a log of hikes. Each hike is {\"name\": \"oslo\", \"miles\": 4}. The list of those dicts is trips. Plan four verbs: add_trip(trips, name, miles) returns the same list after appending; total_miles(trips) returns an int; longest_name(trips) returns the name with the most miles; save/load uses local JSON in a file — not the internet. Today you print the plan and write stubs. Tomorrow you fill them.",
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
        nudge: "Say what the data is (a list of dicts) and what each function returns.",
        clue: "Apply the lesson idea to “Predict a stub”. Not this: None; [].",
        partial: "The matching choice for “Predict a stub” is:\n0",
        full: "Predict a stub\nSay what the data is (a list of dicts) and what each function returns.\n\nAnswer:\n0",
      }),
      predict: {
        code: "def total_miles(trips):\n    return 0\nprint(total_miles([]))",
        choices: [
          { id: "a", text: "0", correct: true },
          { id: "b", text: "None", misconceptionId: "func.print.return" },
          { id: "c", text: "[]", misconceptionId: "func.print.return" },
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
          nudge: "Say what the data is (a list of dicts) and what each function returns.",
          clue: "Apply the lesson idea to “Talk the data model”. In two sentences: what is trips, and what does add_trip return?",
          partial: "Mention list, dict, return when you explain “Talk the data model”.",
          full: "In two sentences: what is trips, and what does add_trip return? A clear answer mentions list, dict, return.",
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
        nudge: "Say what the data is (a list of dicts) and what each function returns.",
        clue: "Apply the lesson idea to “Order the feature poster”. Print the four planned verbs in this exact order.",
        partial: "A line from this solution:\nprint(\"1 add_trip\")",
        full: "Order the feature poster\nSay what the data is (a list of dicts) and what each function returns.\n\nAnswer:\nprint(\"1 add_trip\")\nprint(\"2 total_miles\")\nprint(\"3 longest_name\")\nprint(\"4 save json\")",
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
        nudge: "Say what the data is (a list of dicts) and what each function returns.",
        clue: "Apply the lesson idea to “Print the plan”. From scratch, print exactly these four lines: 1 add_trip 2 total_miles 3 longest_name 4 save json",
        partial: "A line from this solution:\nprint(\"1 add_trip\")",
        full: "Print the plan\nSay what the data is (a list of dicts) and what each function returns.\n\nAnswer:\nprint(\"1 add_trip\")\nprint(\"2 total_miles\")\nprint(\"3 longest_name\")\nprint(\"4 save json\")",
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
        nudge: "Say what the data is (a list of dicts) and what each function returns.",
        clue: "Apply the lesson idea to “Transfer: cafe stubs”. Same stub skill, cafe story. Write add_item(order, name, cents) that returns order unchanged for now, total_cents(order) that returns 0…",
        partial: "A line from this solution:\nprint(total_cents([]))",
        full: "Transfer: cafe stubs\nSay what the data is (a list of dicts) and what each function returns.\n\nAnswer:\ndef add_item(order, name, cents):\n    return order\n\ndef total_cents(order):\n    return 0\n\ndef favorite_name(order):\n    return \"\"\n\nprint(total_cents([]))\nprint(favorite_name([]))",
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
      nudge: "Say what the data is (a list of dicts) and what each function returns.",
      clue: "Apply the lesson idea to “Your trail names”. Name two real or invented hikes you might log, and say whether miles should be int or float (hint: int is easier to assert).",
      partial: "Mention int, name, miles when you explain “Your trail names”.",
      full: "Name two real or invented hikes you might log, and say whether miles should be int or float (hint: int is easier to assert). A clear answer mentions int, name, miles.",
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
          nudge: "Say what the data is (a list of dicts) and what each function returns.",
          clue: "Apply the lesson idea to “Return of add_trip”. Not this: only print the hike.; return None always..",
          partial: "The matching choice for “Return of add_trip” is:\nappend a dict and return the list.",
          full: "Return of add_trip\nSay what the data is (a list of dicts) and what each function returns.\n\nAnswer:\nappend a dict and return the list.",
        }),
        choices: [
          { id: "a", text: "append a dict and return the list.", correct: true },
          { id: "b", text: "only print the hike.", misconceptionId: "func.print.return" },
          { id: "c", text: "return None always.", misconceptionId: "func.print.return" },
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
          nudge: "0, empty text, and empty containers are false. Other numbers and non-empty text are true.",
          clue: "Ask whether this value is empty or zero before you call it true. Not this: yes; Error.",
          partial: "The matching choice for “Empty trips” is:\nempty",
          full: "Empty trips\nAsk whether this value is empty or zero before you call it true.\n\nAnswer:\nempty",
        }),
        predict: {
          code: "trips = []\nif trips:\n    print(\"yes\")\nelse:\n    print(\"empty\")",
          choices: [
            { id: "a", text: "empty", correct: true },
            { id: "b", text: "yes", misconceptionId: "bool.truthy" },
            { id: "c", text: "Error", misconceptionId: "func.print.return" },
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
          nudge: "Say what the data is (a list of dicts) and what each function returns.",
          clue: "Apply the lesson idea to “One-line reminder”. Print the word plan.",
          partial: "A line from this solution:\nprint(\"plan\")",
          full: "One-line reminder\nSay what the data is (a list of dicts) and what each function returns.\n\nAnswer:\nprint(\"plan\")",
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
        nudge: "Say what the data is (a list of dicts) and what each function returns.",
        clue: "Apply the lesson idea to “Sketch save/load”. In two sentences, how will json.dumps plus with open save trips, and how will FileNotFoundError behave on load?",
        partial: "Mention dumps, with, FileNotFoundError when you explain “Sketch save/load”.",
        full: "In two sentences, how will json.dumps plus with open save trips, and how will FileNotFoundError behave on load? A clear answer mentions dumps, with, FileNotFoundError.",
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
