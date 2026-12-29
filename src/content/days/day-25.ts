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
        nudge: "Which of the two numbers is greater than 1?",
        clue: "1 is not greater than 1, so only one number gets through. The result is still a list.",
        partial: "A list with one number in it.",
        full: "Answer:\n[2]\n\n1 is not greater than 1, so only one number gets through. The result is still a list.",
      }),
      predict: {
        code: "print([n for n in [1, 2] if n > 1])",
        choices: [
          { id: "a", text: "[2]", correct: true },
          { id: "b", text: "[1, 2]", whyWrong: "1 does not pass the question n > 1, so it is left out." },
          { id: "c", text: "2", whyWrong: "The value is right, but square brackets always make a list, also for one item." },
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
        nudge: "Look at the quotes on the outside. What is raw at this moment?",
        clue: "It is one long piece of text. Index 0 gives its first character.",
        partial: "The very first character between the outer quotes.",
        full: "Answer:\nthe character '{'\n\nIt is one long piece of text. Index 0 gives its first character.",
      }),
      choices: [
        { id: "a", text: "the character '{'", correct: true },
        { id: "b", text: "the dict's first pair", misconceptionId: "json.str.vs.obj", whyWrong: "There is no dict yet. raw is text until json.loads(raw) reads it." },
        { id: "c", text: "lisbon", misconceptionId: "json.str.vs.obj", whyWrong: "That is the value inside. You reach it with json.loads(raw)[\"city\"]." },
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
        nudge: "Where does the data in today's examples come from?",
        clue: "It is a string in your own program. json.loads turns it into a dict.",
        partial: "Everything stays on your computer. The \"API\" is only a piece of text.",
        full: "Answer:\nA local JSON string you parse with json.loads.\n\nIt is a string in your own program. json.loads turns it into a dict.",
      }),
      choices: [
        { id: "a", text: "A local JSON string you parse with json.loads.", correct: true },
        { id: "b", text: "requests.get to the internet.", whyWrong: "Nothing here goes to the internet, and requests is not part of Python itself." },
        { id: "c", text: "Python auto-downloads flights.", whyWrong: "Python never fetches anything by itself. You type the text into the program." },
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
        nudge: "split cuts at the comma. How many pieces are there, and what kind?",
        clue: "You get a list with two pieces of text. The comma itself is gone.",
        partial: "A list with the city and the number, both in quotes.",
        full: "Answer:\n['lisbon', '22']\n\nYou get a list with two pieces of text. The comma itself is gone.",
      }),
      predict: {
        code: "print(\"lisbon,22\".split(\",\"))",
        choices: [
          { id: "a", text: "['lisbon', '22']", correct: true },
          { id: "b", text: "lisbon,22", whyWrong: "split does not leave the text whole. It returns a list of pieces." },
          { id: "c", text: "['lisbon,22']", whyWrong: "The text is cut at the comma, so the list has two items and not one." },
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
      whyItMatters: "Before loads, there is no 'city' key, only characters.",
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
        nudge: "raw is text. What is its first character?",
        clue: "Index 0 of a text is its first character, also when the text looks like a dict.",
        partial: "The character right after the opening quote.",
        full: "Answer:\n{\n\nIndex 0 of a text is its first character, here the opening brace.",
      }),
      predict: {
        code: "raw = '{\"n\": 1}'\nprint(raw[0])",
        choices: [
          { id: "a", text: "{", correct: true },
          { id: "b", text: "1", misconceptionId: "json.str.vs.obj", whyWrong: "1 is a value inside the JSON. You need json.loads before you can ask for it." },
          { id: "c", text: "n", misconceptionId: "json.str.vs.obj", whyWrong: "n is a key inside the JSON. raw[0] only looks at the first character of the text." },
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
          nudge: "dumps ends in s. Think of s for string.",
          clue: "dumps turns Python data into text. loads goes the other way.",
          partial: "You get text that you can save in a file.",
          full: "Answer:\na str of JSON text.\n\ndumps turns Python data into text. loads goes the other way.",
        }),
        choices: [
          { id: "a", text: "a str of JSON text.", correct: true },
          { id: "b", text: "a dict", misconceptionId: "json.str.vs.obj", whyWrong: "The dict is what goes in. What comes out is text that looks like it." },
          { id: "c", text: "None", whyWrong: "dumps returns its text. It does not write or print anything." },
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
        nudge: "The text and the import first, then load, then look up.",
        clue: "loads needs both the module and the raw text to exist. The lookup goes on data, not on raw.",
        partial: "data = json.loads(raw)",
        full: "Answer:\nimport json\nraw = '{\"city\": \"oslo\"}'\ndata = json.loads(raw)\nprint(data[\"city\"])\n\nloads needs both the module and the raw text to exist. The lookup goes on data, not on raw.",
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
        nudge: "raw[\"city\"] asks a piece of text for a key. What is missing in between?",
        clue: "Turn raw into a dict with json.loads, store that, and look up the city there.",
        partial: "data = json.loads(raw)",
        full: "Answer:\nimport json\nraw = '{\"city\": \"nairobi\"}'\ndata = json.loads(raw)\nprint(data[\"city\"])\n\nTurn raw into a dict with json.loads, store that, and look up the city there.",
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
        nudge: "Import json, store the text, load it, then print two values.",
        clue: "Put single quotes around the whole text, because JSON uses double quotes inside.",
        partial: "raw = '{\"flight\": \"TP123\", \"seats\": 2}'",
        full: "Answer:\nimport json\nraw = '{\"flight\": \"TP123\", \"seats\": 2}'\ndata = json.loads(raw)\nprint(data[\"flight\"])\nprint(data[\"seats\"])\n\nPut single quotes around the whole text, because JSON uses double quotes inside.",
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
        nudge: "Two cuts: first into lines, then each line at its comma.",
        clue: "A line gives you two pieces, so you can store them in two names at once. int() turns the second into a number.",
        partial: "city, temp = line.split(\",\")",
        full: "Answer:\ntext = \"oslo,8\\nlisbon,22\"\nfor line in text.splitlines():\n    city, temp = line.split(\",\")\n    print(city, int(temp))\n\nA line gives you two pieces, so you can store them in two names at once. int() turns the second into a number.",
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
      nudge: "Make the dict, turn it into text with one call, print the text.",
      clue: "Import json first. dumps takes the dict and returns the text.",
      partial: "json.dumps({\"city\": \"oslo\", \"item\": \"wool\"})",
      full: "Answer:\nimport json\nprint(json.dumps({\"city\": \"oslo\", \"item\": \"wool\"}))\n\nImport json first. dumps takes the dict and returns the text.",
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
          nudge: "loads runs first and gives a dict. What is asked of it?",
          clue: "The dict has one key, n. The lookup gives its value.",
          partial: "The number beside \"n\".",
          full: "Answer:\n4\n\nThe dict has one key, n. The lookup gives its value.",
        }),
        predict: {
          code: "import json\nprint(json.loads('{\"n\": 4}')[\"n\"])",
          choices: [
            { id: "a", text: "4", correct: true },
            { id: "b", text: "{", misconceptionId: "json.str.vs.obj", whyWrong: "This would be the first character of the text. After loads it is a dict, not text." },
            { id: "c", text: "n", whyWrong: "n is the key you ask with. You get the value that belongs to it." },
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
          nudge: "It does not matter what goes in. dumps always gives back the same type.",
          clue: "The result is JSON text, also for a list.",
          partial: "The type for text.",
          full: "Answer:\nstr\n\nThe result is JSON text, also for a list.",
        }),
        choices: [
          { id: "a", text: "str", correct: true },
          { id: "b", text: "list", misconceptionId: "json.str.vs.obj", whyWrong: "The list went in. What comes out is the text '[1, 2]'." },
          { id: "c", text: "dict", misconceptionId: "json.str.vs.obj", whyWrong: "No dict is involved here, and dumps never returns one." },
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
          nudge: "Load the text, then look up one key.",
          clue: "You can do it in one line: the lookup goes straight after the brackets of loads.",
          partial: "json.loads('{\"miles\": 9}')",
          full: "Answer:\nimport json\nprint(json.loads('{\"miles\": 9}')[\"miles\"])\n\nYou can do it in one line: the lookup goes straight after the brackets of loads.",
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
        nudge: "The text starts with a square bracket, so loads gives you a list.",
        clue: "Loop over the list. Each item is a dict with a city.",
        partial: "for row in rows:\n    print(row[\"city\"])",
        full: "Answer:\nimport json\nrows = json.loads('[{\"city\":\"oslo\"},{\"city\":\"lisbon\"}]')\nfor row in rows:\n    print(row[\"city\"])\n\nLoop over the list. Each item is a dict with a city.",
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
