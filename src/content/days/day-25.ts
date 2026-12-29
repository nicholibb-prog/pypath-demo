import type { DayContent } from "../../interfaces/content";
import { ladder } from "../ladder";

export const day25: DayContent = {
  id: 25,
  week: 4,
  kind: "lesson",
  title: "Local JSON and CSV text",
  subtitle: "A fake ticket API that is just a string",
  skills: ["json.loads", "json.dumps", "csv-split"],
  conceptIds: ["json.loads", "csv.parse"],
  estimatedMinutes: { core: 44, levelUp: 12 },
  warmup: [
    {
      id: "d25-w1",
      kind: "predict",
      conceptIds: ["list.comp"],
      title: "Yesterday",
      prompt: "What does this for loop print? Read every line, then pick the matching output.",
      estimatedMinutes: 1,
      hintLadder: ladder({
        nudge: "A comprehension builds a new list: [expr for item in items if test].",
        clue: "Keep the if test next to the item you want to keep. Not this: [1, 2]; 2.",
        partial: "The matching choice for “Yesterday” is:\n[2]",
        full: "Yesterday\nKeep the if test next to the item you want to keep.\n\nAnswer:\n[2]",
      }),
      predict: {
        code: "print([n for n in [1, 2] if n > 1])",
        choices: [
          { id: "a", text: "[2]", correct: true },
          { id: "b", text: "[1, 2]", misconceptionId: "loop.body.print" },
          { id: "c", text: "2", misconceptionId: "loop.body.print" },
        ],
      },
    },
    {
      id: "d25-w2",
      kind: "mcq",
      conceptIds: ["json.str.vs.obj"],
      title: "Is the string a dict yet?",
      prompt: "raw = '{\"city\": \"lisbon\"}'. What is raw[0]?",
      estimatedMinutes: 1,
      hintLadder: ladder({
        nudge: "A JSON file starts as text. json.loads turns that text into a dict or list.",
        clue: "Until you call json.loads, you still have a string. Not this: the dict's first pair; lisbon.",
        partial: "The matching choice for “Is the string a dict yet?” is:\nthe character '{'",
        full: "Is the string a dict yet?\nUntil you call json.loads, you still have a string.\n\nAnswer:\nthe character '{'",
      }),
      choices: [
        { id: "a", text: "the character '{'", correct: true },
        { id: "b", text: "the dict's first pair", misconceptionId: "json.str.vs.obj" },
        { id: "c", text: "lisbon", misconceptionId: "json.str.vs.obj" },
      ],
    },
    {
      id: "d25-w3",
      kind: "mcq",
      conceptIds: ["json.loads"],
      title: "No live API",
      prompt: "How does this lesson talk to a 'ticket API'?",
      estimatedMinutes: 1,
      hintLadder: ladder({
        nudge: "Stay on this task only: No live API.",
        clue: "Apply the lesson idea to “No live API”. Not this: requests.get to the internet.; Python auto-downloads flights..",
        partial: "The matching choice for “No live API” is:\nA local JSON string you parse with json.loads.",
        full: "No live API\nStay on this task only: No live API.\n\nAnswer:\nA local JSON string you parse with json.loads.",
      }),
      choices: [
        { id: "a", text: "A local JSON string you parse with json.loads.", correct: true },
        { id: "b", text: "requests.get to the internet.", misconceptionId: "json.str.vs.obj" },
        { id: "c", text: "Python auto-downloads flights.", misconceptionId: "json.str.vs.obj" },
      ],
    },
    {
      id: "d25-w4",
      kind: "predict",
      conceptIds: ["csv.parse"],
      title: "One CSV row",
      prompt: "What is 'lisbon,22'.split(',')?",
      estimatedMinutes: 1,
      hintLadder: ladder({
        nudge: "Stay on this task only: One CSV row.",
        clue: "Apply the lesson idea to “One CSV row”. Not this: lisbon,22; ['lisbon,22'].",
        partial: "The matching choice for “One CSV row” is:\n['lisbon', '22']",
        full: "One CSV row\nStay on this task only: One CSV row.\n\nAnswer:\n['lisbon', '22']",
      }),
      predict: {
        code: "print(\"lisbon,22\".split(\",\"))",
        choices: [
          { id: "a", text: "['lisbon', '22']", correct: true },
          { id: "b", text: "lisbon,22", misconceptionId: "str.concat.num" },
          { id: "c", text: "['lisbon,22']", misconceptionId: "str.concat.num" },
        ],
      },
    },
  ],
  learn: {
    bigIdea: "JSON is text until you load it. A simulated API is just a string in your program or a local file.",
    plainEnglish:
      "Travel apps speak JSON: a bunch of characters that look like a dict. import json then data = json.loads(text) builds the real dict. data['city'] works after that, not before. json.dumps(data) walks the other way, useful when you save. CSV is even plainer: each line is cells split by commas. We will not call the internet; the 'API response' lives in a triple-quoted string or a .json file in the sandbox.",
    analogy: {
      setup: "A sealed envelope with a packing list written in a foreign layout. loads is opening and translating. dumps is writing a new envelope.",
      mapping: "The envelope is the string. The translated packing list is the dict. CSV is a spreadsheet printed as commas.",
    },
    whyItMatters: "Capstone save/load will be JSON text in a file, not a website.",
    workedExample: {
      id: "d25-ex",
      title: "Parse a fake ticket payload",
      code: "import json\nraw = '{\"city\": \"lisbon\", \"c\": 22}'\ndata = json.loads(raw)\nprint(data[\"city\"])\nprint(data[\"c\"])",
      subgoals: [
        { lineStart: 1, lineEnd: 2, label: "text that looks like a dict" },
        { lineStart: 3, lineEnd: 3, label: "loads builds the object" },
        { lineStart: 4, lineEnd: 5, label: "key lookup like yesterday's dicts" },
      ],
      whyItMatters: "Before loads, there is no 'city' key — only characters.",
      precomputedOutput: "lisbon\n22",
      precomputedTrace: [
        { line: 2, locals: { raw: "'{\"city\": \"lisbon\", \"c\": 22}'" }, stdout: "" },
        { line: 3, locals: { raw: "'{\"city\": \"lisbon\", \"c\": 22}'", data: "{'city': 'lisbon', 'c': 22}" }, stdout: "" },
        { line: 4, locals: { data: "{'city': 'lisbon', 'c': 22}" }, stdout: "lisbon\n" },
        { line: 5, locals: { data: "{'city': 'lisbon', 'c': 22}" }, stdout: "lisbon\n22\n" },
      ],
    },
  },
  see: {
    predict: {
      id: "d25-pred",
      kind: "predict",
      conceptIds: ["json.str.vs.obj"],
      title: "Predict before you run",
      prompt: "What does this index or slice print? Read every line, then pick the matching output.",
      estimatedMinutes: 2,
      hintLadder: ladder({
        nudge: "A JSON file starts as text. json.loads turns that text into a dict or list.",
        clue: "Until you call json.loads, you still have a string. Not this: 1; n.",
        partial: "The matching choice for “Predict before you run” is:\n{",
        full: "Predict before you run\nUntil you call json.loads, you still have a string.\n\nAnswer:\n{",
      }),
      predict: {
        code: "raw = '{\"n\": 1}'\nprint(raw[0])",
        choices: [
          { id: "a", text: "{", correct: true },
          { id: "b", text: "1", misconceptionId: "json.str.vs.obj" },
          { id: "c", text: "n", misconceptionId: "json.str.vs.obj" },
        ],
      },
    },
    investigate: [
      {
        id: "d25-inv",
        kind: "mcq",
        conceptIds: ["json.loads"],
        title: "dumps",
        prompt: "json.dumps({'a': 1}) returns…",
        estimatedMinutes: 2,
        hintLadder: ladder({
          nudge: "Stay on this task only: dumps.",
          clue: "Apply the lesson idea to “dumps”. Not this: a dict; None.",
          partial: "The matching choice for “dumps” is:\na str of JSON text.",
          full: "dumps\nStay on this task only: dumps.\n\nAnswer:\na str of JSON text.",
        }),
        choices: [
          { id: "a", text: "a str of JSON text.", correct: true },
          { id: "b", text: "a dict", misconceptionId: "json.str.vs.obj" },
          { id: "c", text: "None", misconceptionId: "func.print.return" },
        ],
      },
    ],
  },
  try: [
    {
      id: "d25-parsons",
      kind: "parsons",
      conceptIds: ["json.loads"],
      title: "Load then look up",
      prompt: "Parse the local JSON and print the city.",
      estimatedMinutes: 5,
      hintLadder: ladder({
        nudge: "Stay on this task only: Load then look up.",
        clue: "Apply the lesson idea to “Load then look up”. Parse the local JSON and print the city.",
        partial: "A line from this solution:\nprint(data[\"city\"])",
        full: "Load then look up\nStay on this task only: Load then look up.\n\nAnswer:\nimport json\nraw = '{\"city\": \"oslo\"}'\ndata = json.loads(raw)\nprint(data[\"city\"])",
      }),
      parsons: {
        blocks: [
          { id: "p1", text: "import json", indent: 0 },
          { id: "p2", text: "raw = '{\"city\": \"oslo\"}'", indent: 0 },
          { id: "p3", text: "data = json.loads(raw)", indent: 0 },
          { id: "p4", text: "print(data[\"city\"])", indent: 0 },
          { id: "p5", text: "print(raw[\"city\"])", indent: 0, distractor: true, misconceptionId: "json.str.vs.obj" },
          { id: "p6", text: "print(data[0])", indent: 0, distractor: true, misconceptionId: "dict.order.index" },
        ],
        solution: ["p1", "p2", "p3", "p4"],
        alternatives: [["p2", "p1", "p3", "p4"]],
      },
    },
    {
      id: "d25-fix",
      kind: "fix-bug",
      conceptIds: ["json.str.vs.obj"],
      title: "Looked up on the string",
      prompt: "Print nairobi from the payload. Load first.",
      estimatedMinutes: 5,
      starterCode: "import json\nraw = '{\"city\": \"nairobi\"}'\nprint(raw[\"city\"])",
      bugDescription: "json.str.vs.obj: raw is text. json.loads(raw) then ['city'].",
      tests: [{ id: "t1", expectedStdout: "nairobi\n" }],
      referenceSolution: "import json\nraw = '{\"city\": \"nairobi\"}'\ndata = json.loads(raw)\nprint(data[\"city\"])",
      hintLadder: ladder({
        nudge: "A JSON file starts as text. json.loads turns that text into a dict or list.",
        clue: "Until you call json.loads, you still have a string. Print nairobi from the payload. Load first.",
        partial: "A line from this solution:\nprint(data[\"city\"])",
        full: "Looked up on the string\nUntil you call json.loads, you still have a string.\n\nAnswer:\nimport json\nraw = '{\"city\": \"nairobi\"}'\ndata = json.loads(raw)\nprint(data[\"city\"])",
      }),
    },
    {
      id: "d25-blank",
      kind: "blank",
      conceptIds: ["json.loads"],
      title: "From scratch: fake booking",
      prompt:
        "Parse this local JSON string: {\"flight\": \"TP123\", \"seats\": 2}. Print the flight, then the seats.",
      estimatedMinutes: 7,
      fromScratch: true,
      starterCode: "",
      tests: [{ id: "t1", expectedStdout: "TP123\n2\n" }],
      referenceSolution:
        "import json\nraw = '{\"flight\": \"TP123\", \"seats\": 2}'\ndata = json.loads(raw)\nprint(data[\"flight\"])\nprint(data[\"seats\"])",
      hintLadder: ladder({
        nudge: "Stay on this task only: From scratch: fake booking.",
        clue: "Apply the lesson idea to “From scratch: fake booking”. Parse this local JSON string: {\"flight\": \"TP123\", \"seats\": 2}. Print the flight, then the seats.",
        partial: "A line from this solution:\nprint(data[\"flight\"])",
        full: "From scratch: fake booking\nStay on this task only: From scratch: fake booking.\n\nAnswer:\nimport json\nraw = '{\"flight\": \"TP123\", \"seats\": 2}'\ndata = json.loads(raw)\nprint(data[\"flight\"])\nprint(data[\"seats\"])",
      }),
    },
    {
      id: "d25-x",
      kind: "blank",
      conceptIds: ["csv.parse"],
      title: "Transfer: CSV temps",
      prompt:
        "text = 'oslo,8\\nlisbon,22'. Splitlines, split each on comma, print each city then its int temp on the same line (oslo 8 / lisbon 22).",
      estimatedMinutes: 6,
      fromScratch: true,
      isTransfer: true,
      transferOf: "d25-blank",
      tests: [{ id: "t1", expectedStdout: "oslo 8\nlisbon 22\n" }],
      referenceSolution:
        "text = \"oslo,8\\nlisbon,22\"\nfor line in text.splitlines():\n    city, temp = line.split(\",\")\n    print(city, int(temp))",
      hintLadder: ladder({
        nudge: "Stay on this task only: Transfer: CSV temps.",
        clue: "Apply the lesson idea to “Transfer: CSV temps”. text = 'oslo,8\\nlisbon,22'. Splitlines, split each on comma, print each city then its int temp on the same line (oslo 8 / lisbon 22).",
        partial: "A line from this solution:\nprint(city, int(temp))",
        full: "Transfer: CSV temps\nStay on this task only: Transfer: CSV temps.\n\nAnswer:\ntext = \"oslo,8\\nlisbon,22\"\nfor line in text.splitlines():\n    city, temp = line.split(\",\")\n    print(city, int(temp))",
      }),
    },
  ],
  makeItYours: {
    id: "d25-make",
    kind: "blank",
    conceptIds: ["json.dumps"],
    title: "Dump a souvenir",
    prompt: "Make a dict with keys city and item (your choices). json.dumps it and print the text. Tests look for a '{'.",
    estimatedMinutes: 5,
    fromScratch: true,
    contextTag: "travel",
    tests: [{ id: "t1", expectedStdoutContains: ["{"] }],
    referenceSolution:
      "import json\nprint(json.dumps({\"city\": \"oslo\", \"item\": \"wool\"}))",
    hintLadder: ladder({
      nudge: "Stay on this task only: Dump a souvenir.",
      clue: "Apply the lesson idea to “Dump a souvenir”. Make a dict with keys city and item (your choices). json.dumps it and print the text. Tests look for a '{'.",
      partial: "A line from this solution:\nprint(json.dumps({\"city\": \"oslo\", \"item\": \"wool\"}))",
      full: "Dump a souvenir\nStay on this task only: Dump a souvenir.\n\nAnswer:\nimport json\nprint(json.dumps({\"city\": \"oslo\", \"item\": \"wool\"}))",
    }),
    explainBack: {
      prompt: "Why does raw['city'] fail before json.loads?",
      keyIdeas: ["string", "loads", "dict"],
    },
  },
  recap: {
    bullets: [
      "json.loads: text → Python objects.",
      "json.dumps: objects → text.",
      "CSV: splitlines, then split on commas. No live HTTP.",
    ],
    explainBack: {
      prompt: "What is a simulated API in this course?",
      keyIdeas: ["local", "string", "loads"],
    },
    masteryCheck: [
      {
        id: "d25-c1",
        kind: "predict",
        conceptIds: ["json.loads"],
        title: "Predict",
        prompt: "What does this index or slice print? Choose the output that matches a careful trace.",
        estimatedMinutes: 1,
        hintLadder: ladder({
          nudge: "Stay on this task only: Predict.",
          clue: "Apply the lesson idea to “Predict”. Not this: {; n.",
          partial: "The matching choice for “Predict” is:\n4",
          full: "Predict\nStay on this task only: Predict.\n\nAnswer:\n4",
        }),
        predict: {
          code: "import json\nprint(json.loads('{\"n\": 4}')[\"n\"])",
          choices: [
            { id: "a", text: "4", correct: true },
            { id: "b", text: "{", misconceptionId: "json.str.vs.obj" },
            { id: "c", text: "n", misconceptionId: "json.str.vs.obj" },
          ],
        },
      },
      {
        id: "d25-c2",
        kind: "mcq",
        conceptIds: ["json.str.vs.obj"],
        title: "dumps type",
        prompt: "type(json.dumps([1, 2])) is…",
        estimatedMinutes: 1,
        hintLadder: ladder({
          nudge: "A JSON file starts as text. json.loads turns that text into a dict or list.",
          clue: "Until you call json.loads, you still have a string. Not this: list; dict.",
          partial: "The matching choice for “dumps type” is:\nstr",
          full: "dumps type\nUntil you call json.loads, you still have a string.\n\nAnswer:\nstr",
        }),
        choices: [
          { id: "a", text: "str", correct: true },
          { id: "b", text: "list", misconceptionId: "json.str.vs.obj" },
          { id: "c", text: "dict", misconceptionId: "json.str.vs.obj" },
        ],
      },
      {
        id: "d25-c3",
        kind: "blank",
        conceptIds: ["json.loads"],
        title: "Miles field",
        prompt: "Parse {\"miles\": 9} and print miles.",
        estimatedMinutes: 3,
        fromScratch: true,
        tests: [{ id: "t1", expectedStdout: "9\n" }],
        referenceSolution:
          "import json\nprint(json.loads('{\"miles\": 9}')[\"miles\"])",
        hintLadder: ladder({
          nudge: "Stay on this task only: Miles field.",
          clue: "Apply the lesson idea to “Miles field”. Parse {\"miles\": 9} and print miles.",
          partial: "A line from this solution:\nprint(json.loads('{\"miles\": 9}')[\"miles\"])",
          full: "Miles field\nStay on this task only: Miles field.\n\nAnswer:\nimport json\nprint(json.loads('{\"miles\": 9}')[\"miles\"])",
        }),
      },
    ],
  },
  levelUp: [
    {
      id: "d25-lu",
      kind: "blank",
      conceptIds: ["json.loads"],
      title: "List of bookings",
      prompt:
        "Parse '[{\"city\":\"oslo\"},{\"city\":\"lisbon\"}]' and print each city on its own line.",
      estimatedMinutes: 10,
      fromScratch: true,
      tests: [{ id: "t1", expectedStdout: "oslo\nlisbon\n" }],
      referenceSolution:
        "import json\nrows = json.loads('[{\"city\":\"oslo\"},{\"city\":\"lisbon\"}]')\nfor row in rows:\n    print(row[\"city\"])",
      hintLadder: ladder({
        nudge: "Stay on this task only: List of bookings.",
        clue: "Apply the lesson idea to “List of bookings”. Parse '[{\"city\":\"oslo\"},{\"city\":\"lisbon\"}]' and print each city on its own line.",
        partial: "A line from this solution:\nprint(row[\"city\"])",
        full: "List of bookings\nStay on this task only: List of bookings.\n\nAnswer:\nimport json\nrows = json.loads('[{\"city\":\"oslo\"},{\"city\":\"lisbon\"}]')\nfor row in rows:\n    print(row[\"city\"])",
      }),
    },
  ],
  tutor: {
    simpler:
      "JSON is a string. json.loads makes a dict. Then use keys like always. CSV is split on commas.",
    anotherExample: {
      id: "d25-ex2",
      title: "Cafe menu JSON",
      code: "import json\nmenu = json.loads('{\"tea\": 3, \"bun\": 2}')\nprint(menu[\"tea\"])",
      subgoals: [
        { lineStart: 1, lineEnd: 2, label: "local payload" },
        { lineStart: 3, lineEnd: 3, label: "lookup after load" },
      ],
      whyItMatters: "Same loads, snack prices instead of tickets.",
      precomputedOutput: "3",
    },
    reviewYesterday: "Comprehensions built lists of pairs. JSON is how those structures travel as text.",
  },
};
