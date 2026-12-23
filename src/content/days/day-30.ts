import type { DayContent } from "../../interfaces/content";
import { ladder } from "../ladder";

export const day30: DayContent = {
  id: 30,
  week: 4,
  kind: "checkpoint",
  checkpoint: "d30",
  title: "Polish + checkpoint: Trail Journal",
  subtitle: "Capstone tests, a short transfer, five review cards",
  skills: ["checkpoint", "capstone", "json", "functions", "files"],
  conceptIds: ["checkpoint.d30", "capstone.polish", "json.loads"],
  // Core aims ~35–40 careful minutes (Maya 30–60). Long combo lives in Level Up.
  estimatedMinutes: { core: 40, levelUp: 22 },
  warmup: [
    {
      id: "d30-w1",
      kind: "mcq",
      conceptIds: ["capstone.polish"],
      title: "Polish means",
      prompt: "Polishing Trail Journal today is mostly…",
      estimatedMinutes: 1,
      hintLadder: ladder({
        nudge: "Reuse the same add-and-total shape. Return numbers; print only what the test asks for.",
        clue: "Apply the lesson idea to “Polish means”. Not this: adding a live maps API.; rewriting everything as one class (required)..",
        partial: "The matching choice for “Polish means” is:\nnames, returns, local JSON save, and empty-case guards.",
        full: "Polish means\nReuse the same add-and-total shape. Return numbers; print only what the test asks for.\n\nAnswer:\nnames, returns, local JSON save, and empty-case guards.",
      }),
      choices: [
        { id: "a", text: "names, returns, local JSON save, and empty-case guards.", correct: true },
        { id: "b", text: "adding a live maps API.", misconceptionId: "json.str.vs.obj" },
        { id: "c", text: "rewriting everything as one class (required).", misconceptionId: "list.alias" },
      ],
    },
    {
      id: "d30-w2",
      kind: "mcq",
      conceptIds: ["file.close"],
      title: "Save still uses with",
      prompt: "When writing journal.json you should…",
      estimatedMinutes: 1,
      hintLadder: ladder({
        nudge: "with open(...) closes the file for you, even when something inside fails.",
        clue: "Open the file with with so it closes when the block ends. Not this: f = open(path, 'w') and print to close it.; skip the file and call the internet..",
        partial: "The matching choice for “Save still uses with” is:\nwith open(path, 'w') as f:",
        full: "Save still uses with\nOpen the file with with so it closes when the block ends.\n\nAnswer:\nwith open(path, 'w') as f:",
      }),
      choices: [
        { id: "a", text: "with open(path, 'w') as f:", correct: true },
        { id: "b", text: "f = open(path, 'w') and print to close it.", misconceptionId: "file.close" },
        { id: "c", text: "skip the file and call the internet.", misconceptionId: "file.close" },
      ],
    },
    {
      id: "d30-w3",
      kind: "predict",
      conceptIds: ["json.dumps"],
      title: "dumps is text",
      prompt: "What type comes back from json.dumps(trips)?",
      estimatedMinutes: 1,
      hintLadder: ladder({
        nudge: "Stay on this task only: dumps is text.",
        clue: "Apply the lesson idea to “dumps is text”. Not this: list; dict.",
        partial: "The matching choice for “dumps is text” is:\nstr",
        full: "dumps is text\nStay on this task only: dumps is text.\n\nAnswer:\nstr",
      }),
      predict: {
        code: "import json\nprint(type(json.dumps([{\"n\": 1}])).__name__)",
        choices: [
          { id: "a", text: "str", correct: true },
          { id: "b", text: "list", misconceptionId: "json.str.vs.obj" },
          { id: "c", text: "dict", misconceptionId: "json.str.vs.obj" },
        ],
      },
    },
  ],
  learn: {
    bigIdea: "A finished Trail Journal is small on purpose: three verbs, a JSON file, honest empty cases.",
    plainEnglish:
      "Today's core gate is focused. Pass the capstone tests: add three hikes, print total miles and the longest name, write journal.json, print saved. Then one short music-transfer blank that reuses add/total shape. Then five quick review cards from earlier weeks. A longer basket-file combo (parse + loop + missing file) is optional Level Up if you still have minutes. Keep miles as ints. Keep except FileNotFoundError tight. No live API.",
    analogy: {
      setup: "Lacing boots, walking the marked loop, then answering five trail-quiz cards. The long side trail is optional.",
      mapping: "Boots are polish. The marked loop is the capstone. The cards are transfer. The side trail is Level Up.",
    },
    whyItMatters: "If the capstone runs, you have a month of Python you can see in one file — without burning the day on a second epic.",
    workedExample: {
      id: "d30-ex",
      title: "The polished main",
      code: "import json\n\ndef add_trip(trips, name, miles):\n    trips.append({\"name\": name, \"miles\": miles})\n    return trips\n\ndef total_miles(trips):\n    n = 0\n    for t in trips:\n        n = n + t[\"miles\"]\n    return n\n\nlog = []\nadd_trip(log, \"oslo\", 4)\nprint(total_miles(log))\nwith open(\"journal.json\", \"w\") as f:\n    f.write(json.dumps(log))\nprint(\"saved\")",
      subgoals: [
        { lineStart: 3, lineEnd: 10, label: "verbs return" },
        { lineStart: 12, lineEnd: 16, label: "use them, then dump locally" },
      ],
      whyItMatters: "This is the shape the tests will request, plus longest_name.",
      precomputedOutput: "4\nsaved",
    },
  },
  see: {
    predict: {
      id: "d30-pred",
      kind: "predict",
      conceptIds: ["capstone.polish"],
      title: "Predict the total",
      prompt: "oslo 4, nbo 9, lis 2 — total miles?",
      estimatedMinutes: 1,
      hintLadder: ladder({
        nudge: "Reuse the same add-and-total shape. Return numbers; print only what the test asks for.",
        clue: "Apply the lesson idea to “Predict the total”. Not this: 13; 9.",
        partial: "The matching choice for “Predict the total” is:\n15",
        full: "Predict the total\nReuse the same add-and-total shape. Return numbers; print only what the test asks for.\n\nAnswer:\n15",
      }),
      predict: {
        code: "print(4 + 9 + 2)",
        choices: [
          { id: "a", text: "15", correct: true },
          { id: "b", text: "13", misconceptionId: "func.print.return" },
          { id: "c", text: "9", misconceptionId: "func.print.return" },
        ],
      },
    },
    investigate: [
      {
        id: "d30-inv",
        kind: "mcq",
        conceptIds: ["except.handle"],
        title: "Load polish",
        prompt: "If journal.json is missing on load…",
        estimatedMinutes: 1,
        hintLadder: ladder({
          nudge: "Stay on this task only: Load polish.",
          clue: "Apply the lesson idea to “Load polish”. Not this: except: return []; return None.",
          partial: "The matching choice for “Load polish” is:\nreturn [] after FileNotFoundError.",
          full: "Load polish\nStay on this task only: Load polish.\n\nAnswer:\nreturn [] after FileNotFoundError.",
        }),
        choices: [
          { id: "a", text: "return [] after FileNotFoundError.", correct: true },
          { id: "b", text: "except: return []", misconceptionId: "except.bare" },
          { id: "c", text: "return None", misconceptionId: "none.eq" },
        ],
      },
    ],
  },
  try: [
    {
      id: "d30-capstone",
      kind: "blank",
      conceptIds: ["checkpoint.d30"],
      title: "Capstone tests",
      prompt:
        "Implement add_trip, total_miles, longest_name. Start with []. Add oslo 4, nbo 9, lis 2. Print total_miles, then longest_name. Then write json.dumps(log) to journal.json using with open, then print saved.",
      estimatedMinutes: 14,
      fromScratch: true,
      tests: [
        {
          id: "t1",
          expectedStdout: "15\nnbo\nsaved\n",
        },
      ],
      referenceSolution: `import json

def add_trip(trips, name, miles):
    trips.append({"name": name, "miles": miles})
    return trips

def total_miles(trips):
    n = 0
    for t in trips:
        n = n + t["miles"]
    return n

def longest_name(trips):
    if not trips:
        return ""
    best = trips[0]
    for t in trips:
        if t["miles"] > best["miles"]:
            best = t
    return best["name"]

log = []
add_trip(log, "oslo", 4)
add_trip(log, "nbo", 9)
add_trip(log, "lis", 2)
print(total_miles(log))
print(longest_name(log))
with open("journal.json", "w") as f:
    f.write(json.dumps(log))
print("saved")
`,
      hintLadder: ladder({
        nudge: "Small functions, a list of dicts, and one local JSON file. Stay inside this task.",
        clue: "Apply the lesson idea to “Capstone tests”. Implement add_trip, total_miles, longest_name. Start with []. Add oslo 4, nbo 9, lis 2. Print total_miles, then longest_name. Then write…",
        partial: "A line from this solution:\nprint(total_miles(log))",
        full: "Capstone tests\nSmall functions, a list of dicts, and one local JSON file. Stay inside this task.\n\nAnswer:\nimport json\n\ndef add_trip(trips, name, miles):\n    trips.append({\"name\": name, \"miles\": miles})\n    return trips\n\ndef total_miles(trips):\n    n = 0\n    for t in trips:\n        n = n + t[\"miles\"]\n    return n\n\ndef longest_name(trips):\n    if not trips:\n        return \"\"\n    best = trips[0]\n    for t in trips:\n        if t[\"miles\"] > best[\"miles\"]:\n            best = t\n    return best[\"name\"]\n\nlog = []\nadd_trip(log, \"oslo\", 4)\nadd_trip(log, \"nbo\", 9)\nadd_trip(log, \"lis\", 2)\nprint(total_miles(log))\nprint(longest_name(log))\nwith open(\"journal.json\", \"w\") as f:\n    f.write(json.dumps(log))\nprint(\"saved\")",
      }),
    },
    {
      id: "d30-x",
      kind: "blank",
      conceptIds: ["capstone.polish"],
      title: "Transfer: music minutes",
      prompt:
        "Same add/total shape, new story. Tracks as list of {title, mins}. Add intro 2 and city 5 with a function. Print total minutes only.",
      estimatedMinutes: 5,
      fromScratch: true,
      isTransfer: true,
      transferOf: "d30-capstone",
      contextTag: "music",
      tests: [{ id: "t1", expectedStdout: "7\n" }],
      referenceSolution:
        "def add_track(album, title, mins):\n    album.append({\"title\": title, \"mins\": mins})\n    return album\n\ndef total_mins(album):\n    n = 0\n    for t in album:\n        n = n + t[\"mins\"]\n    return n\n\nalbum = []\nadd_track(album, \"intro\", 2)\nadd_track(album, \"city\", 5)\nprint(total_mins(album))",
      hintLadder: ladder({
        nudge: "Reuse the same add-and-total shape. Return numbers; print only what the test asks for.",
        clue: "Apply the lesson idea to “Transfer: music minutes”. Same add/total shape, new story. Tracks as list of {title, mins}. Add intro 2 and city 5 with a function. Print total minutes only.",
        partial: "A line from this solution:\nprint(total_mins(album))",
        full: "Transfer: music minutes\nReuse the same add-and-total shape. Return numbers; print only what the test asks for.\n\nAnswer:\ndef add_track(album, title, mins):\n    album.append({\"title\": title, \"mins\": mins})\n    return album\n\ndef total_mins(album):\n    n = 0\n    for t in album:\n        n = n + t[\"mins\"]\n    return n\n\nalbum = []\nadd_track(album, \"intro\", 2)\nadd_track(album, \"city\", 5)\nprint(total_mins(album))",
      }),
    },
  ],
  makeItYours: {
    id: "d30-make",
    kind: "explain",
    conceptIds: ["checkpoint.d30"],
    title: "What you would add next",
    prompt:
      "In one or two sentences, name one extra Trail Journal feature you understand how to build (filter by min miles, CSV export, or a tiny class) and which week-4 tool it would use.",
    estimatedMinutes: 3,
    contextTag: "travel",
    keywordRule: ["filter", "json", "function"],
    hintLadder: ladder({
      nudge: "Small functions, a list of dicts, and one local JSON file. Stay inside this task.",
      clue: "Apply the lesson idea to “What you would add next”. In one or two sentences, name one extra Trail Journal feature you understand how to build (filter by min miles, CSV export, or a tiny…",
      partial: "Mention filter, json, function when you explain “What you would add next”.",
      full: "In one or two sentences, name one extra Trail Journal feature you understand how to build (filter by min miles, CSV export, or a tiny class) and which week-4 tool it would use. A clear answer mentions filter, json, function.",
    }),
    explainBack: {
      prompt: "comprehension or dumps or class",
      keyIdeas: ["filter", "json", "function"],
    },
  },
  recap: {
    bullets: [
      "Capstone: list of dicts, returning functions, local JSON file.",
      "A short transfer reuses the same add/total shape in a new story.",
      "Review cards reuse week 2–4 traps; the long basket combo is optional Level Up.",
    ],
    explainBack: {
      prompt: "List the three prints of the capstone tests in order.",
      keyIdeas: ["15", "nbo", "saved"],
    },
    masteryCheck: [
      {
        id: "d30-q1",
        kind: "mcq",
        conceptIds: ["range.inclusive"],
        title: "Transfer 1: range on a trail",
        prompt: "You want markers 1 through 4 on a path. Which range?",
        estimatedMinutes: 1,
        isTransfer: true,
        transferOf: "d8-blank",
        hintLadder: ladder({
          nudge: "range(start, stop) starts at start and stops before stop.",
          clue: "Count the values that are >= start and < stop. Not this: range(1, 4); range(4).",
          partial: "The matching choice for “Transfer 1: range on a trail” is:\nrange(1, 5)",
          full: "Transfer 1: range on a trail\nCount the values that are >= start and < stop.\n\nAnswer:\nrange(1, 5)",
        }),
        choices: [
          { id: "a", text: "range(1, 5)", correct: true },
          { id: "b", text: "range(1, 4)", misconceptionId: "range.inclusive" },
          { id: "c", text: "range(4)", misconceptionId: "range.inclusive" },
        ],
      },
      {
        id: "d30-q2",
        kind: "mcq",
        conceptIds: ["list.alias"],
        title: "Transfer 2: shared packing list",
        prompt: "bag = kit; bag.append('torch') — does kit gain torch?",
        estimatedMinutes: 1,
        isTransfer: true,
        transferOf: "d11-blank",
        hintLadder: ladder({
          nudge: "b = a is a second name for the same list. Use .copy() when the copy must stay independent.",
          clue: "Assignment shares the list. .copy() makes an independent list. Not this: No — assignment copies.; Only if torch is a dict key..",
          partial: "The matching choice for “Transfer 2: shared packing list” is:\nYes — two names, one list.",
          full: "Transfer 2: shared packing list\nAssignment shares the list. .copy() makes an independent list.\n\nAnswer:\nYes — two names, one list.",
        }),
        choices: [
          { id: "a", text: "Yes — two names, one list.", correct: true },
          { id: "b", text: "No — assignment copies.", misconceptionId: "list.alias" },
          { id: "c", text: "Only if torch is a dict key.", misconceptionId: "list.alias" },
        ],
      },
      {
        id: "d30-q3",
        kind: "mcq",
        conceptIds: ["func.print.return"],
        title: "Transfer 3: cafe helper",
        prompt: "x = print(total_cents(cart)) stores…",
        estimatedMinutes: 1,
        isTransfer: true,
        transferOf: "d15-blank",
        hintLadder: ladder({
          nudge: "print shows a value and gives back None. return hands the value to the caller.",
          clue: "If the function prints, the caller receives None. If it returns, the caller receives the value. Not this: the total integer.; the cart..",
          partial: "The matching choice for “Transfer 3: cafe helper” is:\nNone, after printing.",
          full: "Transfer 3: cafe helper\nIf the function prints, the caller receives None. If it returns, the caller receives the value.\n\nAnswer:\nNone, after printing.",
        }),
        choices: [
          { id: "a", text: "None, after printing.", correct: true },
          { id: "b", text: "the total integer.", misconceptionId: "func.print.return" },
          { id: "c", text: "the cart.", misconceptionId: "func.print.return" },
        ],
      },
      {
        id: "d30-q4",
        kind: "mcq",
        conceptIds: ["json.str.vs.obj"],
        title: "Transfer 4: ticket string",
        prompt: "raw = '{\"city\": \"oslo\"}'. raw[0] is…",
        estimatedMinutes: 1,
        isTransfer: true,
        transferOf: "d25-blank",
        hintLadder: ladder({
          nudge: "A JSON file starts as text. json.loads turns that text into a dict or list.",
          clue: "Until you call json.loads, you still have a string. Not this: the city value.; oslo.",
          partial: "The matching choice for “Transfer 4: ticket string” is:\n'{' until you json.loads.",
          full: "Transfer 4: ticket string\nUntil you call json.loads, you still have a string.\n\nAnswer:\n'{' until you json.loads.",
        }),
        choices: [
          { id: "a", text: "'{' until you json.loads.", correct: true },
          { id: "b", text: "the city value.", misconceptionId: "json.str.vs.obj" },
          { id: "c", text: "oslo", misconceptionId: "str.concat.num" },
        ],
      },
      {
        id: "d30-q5",
        kind: "mcq",
        conceptIds: ["except.bare"],
        title: "Transfer 5: missing memo",
        prompt: "Reading a journal that might not exist: catch…",
        estimatedMinutes: 1,
        isTransfer: true,
        transferOf: "d19-blank",
        hintLadder: ladder({
          nudge: "Name the error you expect, such as FileNotFoundError. A bare except hides other bugs.",
          clue: "Catch the specific error the prompt names. Not this: except:; KeyError.",
          partial: "The matching choice for “Transfer 5: missing memo” is:\nFileNotFoundError",
          full: "Transfer 5: missing memo\nCatch the specific error the prompt names.\n\nAnswer:\nFileNotFoundError",
        }),
        choices: [
          { id: "a", text: "FileNotFoundError", correct: true },
          { id: "b", text: "except:", misconceptionId: "except.bare" },
          { id: "c", text: "KeyError", misconceptionId: "dict.key.missing" },
        ],
      },
    ],
  },
  levelUp: [
    {
      id: "d30-combo",
      kind: "blank",
      conceptIds: ["checkpoint.d30"],
      title: "Level Up: basket combo (~20 min)",
      prompt:
        "Optional long trail. Blank editor: (1) parse_row(line) turns 'tea 3' into {name, cents} with cents as int. (2) Read basket.txt with with-open, collect dicts. (3) total(rows) sums cents. Print the total, then the last row's name. Missing file → print 0 then none.",
      estimatedMinutes: 20,
      fromScratch: true,
      tests: [
        {
          id: "t1",
          files: { "basket.txt": "tea 3\njam 5\n" },
          expectedStdout: "8\njam\n",
        },
        {
          id: "t2",
          expectedStdout: "0\nnone\n",
        },
      ],
      referenceSolution: `def parse_row(line):
    parts = line.split()
    return {"name": parts[0], "cents": int(parts[1])}

def total(rows):
    n = 0
    for row in rows:
        n = n + row["cents"]
    return n

rows = []
try:
    with open("basket.txt") as f:
        for line in f:
            text = line.strip()
            if text:
                rows.append(parse_row(text))
except FileNotFoundError:
    rows = []

print(total(rows))
if rows:
    print(rows[-1]["name"])
else:
    print("none")
`,
      hintLadder: ladder({
        nudge: "Small functions, a list of dicts, and one local JSON file. Stay inside this task.",
        clue: "Apply the lesson idea to “Level Up: basket combo (~20 min)”. Optional long trail. Blank editor: (1) parse_row(line) turns 'tea 3' into {name, cents} with cents as int. (2) Read basket.txt with…",
        partial: "A line from this solution:\nprint(total(rows))",
        full: "Level Up: basket combo (~20 min)\nSmall functions, a list of dicts, and one local JSON file. Stay inside this task.\n\nAnswer:\ndef parse_row(line):\n    parts = line.split()\n    return {\"name\": parts[0], \"cents\": int(parts[1])}\n\ndef total(rows):\n    n = 0\n    for row in rows:\n        n = n + row[\"cents\"]\n    return n\n\nrows = []\ntry:\n    with open(\"basket.txt\") as f:\n        for line in f:\n            text = line.strip()\n            if text:\n                rows.append(parse_row(text))\nexcept FileNotFoundError:\n    rows = []\n\nprint(total(rows))\nif rows:\n    print(rows[-1][\"name\"])\nelse:\n    print(\"none\")",
      }),
    },
    {
      id: "d30-lu",
      kind: "blank",
      conceptIds: ["list.comp"],
      title: "Filter long hikes",
      prompt:
        "trips = [{'name': 'oslo', 'miles': 4}, {'name': 'nbo', 'miles': 9}]. Print a list of names where miles >= 8, using a comprehension.",
      estimatedMinutes: 8,
      fromScratch: true,
      tests: [{ id: "t1", expectedStdout: "['nbo']\n" }],
      referenceSolution:
        "trips = [{\"name\": \"oslo\", \"miles\": 4}, {\"name\": \"nbo\", \"miles\": 9}]\nprint([t[\"name\"] for t in trips if t[\"miles\"] >= 8])",
      hintLadder: ladder({
        nudge: "A comprehension builds a new list: [expr for item in items if test].",
        clue: "Keep the if test next to the item you want to keep. trips = [{'name': 'oslo', 'miles': 4}, {'name': 'nbo', 'miles': 9}]. Print a list of names where miles >= 8, using a comprehension.",
        partial: "A line from this solution:\nprint([t[\"name\"] for t in trips if t[\"miles\"] >= 8])",
        full: "Filter long hikes\nKeep the if test next to the item you want to keep.\n\nAnswer:\ntrips = [{\"name\": \"oslo\", \"miles\": 4}, {\"name\": \"nbo\", \"miles\": 9}]\nprint([t[\"name\"] for t in trips if t[\"miles\"] >= 8])",
      }),
    },
  ],
  tutor: {
    simpler:
      "Core today: three functions, three hikes, print 15 and nbo, save JSON, print saved. Then the short music transfer. Then five review cards. The basket-file combo is Level Up only.",
    anotherExample: {
      id: "d30-ex2",
      title: "Empty list else-branch",
      code: "rows = []\nif rows:\n    print(rows[-1][\"name\"])\nelse:\n    print(\"none\")",
      subgoals: [
        { lineStart: 1, lineEnd: 5, label: "empty list is falsy; print none" },
      ],
      whyItMatters: "Level Up's missing-file test hits this else — useful even if you skip the combo today.",
      precomputedOutput: "none",
    },
    reviewYesterday: "Tests and debug made the verbs honest. Today you run the Trail Journal gate without notes.",
  },
};
