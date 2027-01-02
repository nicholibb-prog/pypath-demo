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
        nudge: "Polishing makes what you have safer and clearer. Which answer adds nothing big?",
        clue: "Good names, real returns, saving to a file, and an answer for an empty list.",
        partial: "The one that talks about names, returns and empty cases.",
        full: "Answer:\nnames, returns, local JSON save, and empty-case guards.\n\nGood names, real returns, saving to a file, and an answer for an empty list.",
      }),
      choices: [
        { id: "a", text: "names, returns, local JSON save, and empty-case guards.", correct: true },
        { id: "b", text: "adding a live maps API.", whyWrong: "That would be a new feature, and it needs the internet. Polishing means finishing what is there." },
        { id: "c", text: "rewriting everything as one class (required).", whyWrong: "The functions already do the job. A class is a choice, not a duty." },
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
        nudge: "Which way closes the file for you, even if something goes wrong?",
        clue: "Open it in a with line, and use 'w' because you are writing.",
        partial: "The line that begins with with.",
        full: "Answer:\nwith open(path, 'w') as f:\n\nOpen it in a with line, and use 'w' because you are writing.",
      }),
      choices: [
        { id: "a", text: "with open(path, 'w') as f:", correct: true },
        { id: "b", text: "f = open(path, 'w') and print to close it.", misconceptionId: "file.close", whyWrong: "print does not close a file. Without with or f.close(), the text may never be written." },
        { id: "c", text: "skip the file and call the internet.", whyWrong: "The journal is stored on your own computer. No internet is needed." },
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
        nudge: "dumps ends in s for string.",
        clue: "Whatever you put in, JSON text comes out.",
        partial: "The short name of the text type.",
        full: "Answer:\nstr\n\nWhatever you put in, JSON text comes out.",
      }),
      predict: {
        code: "import json\nprint(type(json.dumps([{\"n\": 1}])).__name__)",
        choices: [
          { id: "a", text: "str", correct: true },
          { id: "b", text: "list", misconceptionId: "json.str.vs.obj", whyWrong: "The list went in. dumps gives back text." },
          { id: "c", text: "dict", misconceptionId: "json.str.vs.obj", whyWrong: "There is a dict inside the list, but the result as a whole is text." },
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
    whyItMatters: "If the capstone runs, you have a month of Python you can see in one file, without burning the day on a second epic.",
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
        nudge: "Three trips. Add all three numbers.",
        clue: "4 + 9 makes 13, and there is one more trip.",
        partial: "The sum is 13 + 2.",
        full: "Answer:\n15\n\n4 + 9 makes 13, and there is one more trip.",
      }),
      predict: {
        code: "print(4 + 9 + 2)",
        choices: [
          { id: "a", text: "15", correct: true },
          { id: "b", text: "13", whyWrong: "13 is only the first two trips. lis adds 2 more." },
          { id: "c", text: "9", whyWrong: "9 is the longest single trip, not the total." },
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
          nudge: "With no saved file, what should the journal start with?",
          clue: "Catch that one error and hand back an empty log, so the rest of the program can go on.",
          partial: "The answer that names the error and returns a list.",
          full: "Answer:\nreturn [] after FileNotFoundError.\n\nCatch that one error and hand back an empty log, so the rest of the program can go on.",
        }),
        choices: [
          { id: "a", text: "return [] after FileNotFoundError.", correct: true },
          { id: "b", text: "except: return []", misconceptionId: "except.bare", whyWrong: "This would also hide a damaged file or a typing mistake. Name the error you expect." },
          { id: "c", text: "return None", whyWrong: "The next function would crash on None. An empty list works everywhere." },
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
        nudge: "You have written these three functions before. Bring them together, then add the save.",
        clue: "Import json at the top. Print the total and the name first, then write the file, then print saved.",
        partial: "with open(\"journal.json\", \"w\") as f:\n    f.write(json.dumps(log))",
        full: "Answer:\nimport json\n\ndef add_trip(trips, name, miles):\n    trips.append({\"name\": name, \"miles\": miles})\n    return trips\n\ndef total_miles(trips):\n    n = 0\n    for t in trips:\n        n = n + t[\"miles\"]\n    return n\n\ndef longest_name(trips):\n    if not trips:\n        return \"\"\n    best = trips[0]\n    for t in trips:\n        if t[\"miles\"] > best[\"miles\"]:\n            best = t\n    return best[\"name\"]\n\nlog = []\nadd_trip(log, \"oslo\", 4)\nadd_trip(log, \"nbo\", 9)\nadd_trip(log, \"lis\", 2)\nprint(total_miles(log))\nprint(longest_name(log))\nwith open(\"journal.json\", \"w\") as f:\n    f.write(json.dumps(log))\nprint(\"saved\")\n\nImport json at the top. Print the total and the name first, then write the file, then print saved.",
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
        nudge: "The same two functions with other names: tracks with a title and mins.",
        clue: "add_track appends a dict and returns the album. total_mins adds up the mins in a loop.",
        partial: "album.append({\"title\": title, \"mins\": mins})",
        full: "Answer:\ndef add_track(album, title, mins):\n    album.append({\"title\": title, \"mins\": mins})\n    return album\n\ndef total_mins(album):\n    n = 0\n    for t in album:\n        n = n + t[\"mins\"]\n    return n\n\nalbum = []\nadd_track(album, \"intro\", 2)\nadd_track(album, \"city\", 5)\nprint(total_mins(album))\n\nadd_track appends a dict and returns the album. total_mins adds up the mins in a loop.",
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
      nudge: "Name one thing you would like the journal to do, then the tool that does it.",
      clue: "For example, a function that shows only the long hikes, with a filter in a comprehension.",
      partial: "Try starting with: I would add a function that...",
      full: "A good answer: I would write a function that uses a filter in a comprehension to show only long hikes, and save the result as json.",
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
          nudge: "You want 4 to be included. Where does range stop?",
          clue: "range stops before its second number, so that number has to be one more than the last marker.",
          partial: "Start at 1 and stop before 5.",
          full: "Answer:\nrange(1, 5)\n\nrange stops before its second number, so that number has to be one more than the last marker.",
        }),
        choices: [
          { id: "a", text: "range(1, 5)", correct: true },
          { id: "b", text: "range(1, 4)", misconceptionId: "range.inclusive", whyWrong: "This gives 1, 2 and 3. The 4 is left out." },
          { id: "c", text: "range(4)", misconceptionId: "range.inclusive", whyWrong: "This gives 0, 1, 2 and 3. It starts at 0 and never reaches 4." },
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
          nudge: "Does bag = kit make a second list?",
          clue: "It makes a second name. append then changes the one list that both names use.",
          partial: "One list with two names, so both show the torch.",
          full: "Answer:\nYes, two names, one list.\n\nIt makes a second name. append then changes the one list that both names use.",
        }),
        choices: [
          { id: "a", text: "Yes, two names, one list.", correct: true },
          { id: "b", text: "No, assignment copies.", misconceptionId: "list.alias", whyWrong: "= never copies a list. For that you would write kit.copy()." },
          { id: "c", text: "Only if torch is a dict key.", whyWrong: "There is no dict here. append puts any value at the end of the list." },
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
          nudge: "print shows something. What does it hand back?",
          clue: "The total appears on the screen, but print returns nothing you can use.",
          partial: "x holds None. Leave out print to keep the number.",
          full: "Answer:\nNone, after printing.\n\nThe total appears on the screen, but print returns nothing you can use.",
        }),
        choices: [
          { id: "a", text: "None, after printing.", correct: true },
          { id: "b", text: "the total integer.", misconceptionId: "func.print.return", whyWrong: "The total is shown but not stored. x = total_cents(cart) would store it." },
          { id: "c", text: "the cart.", whyWrong: "The cart only goes into total_cents. x gets what print returns." },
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
          nudge: "raw is in quotes. Is it a dict already?",
          clue: "It is text, so [0] gives its first character.",
          partial: "The opening brace, because nothing has been loaded yet.",
          full: "Answer:\n'{' until you json.loads.\n\nIt is text, so [0] gives its first character.",
        }),
        choices: [
          { id: "a", text: "'{' until you json.loads.", correct: true },
          { id: "b", text: "the city value.", misconceptionId: "json.str.vs.obj", whyWrong: "For that you first need json.loads(raw), and then the key \"city\"." },
          { id: "c", text: "oslo", misconceptionId: "json.str.vs.obj", whyWrong: "oslo is deep inside the text. Index 0 is only the first character." },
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
          nudge: "The journal is a file. Which error is about files?",
          clue: "Name the error for a file that is not found, and nothing else.",
          partial: "The one that begins with File.",
          full: "Answer:\nFileNotFoundError\n\nName the error for a file that is not found, and nothing else.",
        }),
        choices: [
          { id: "a", text: "FileNotFoundError", correct: true },
          { id: "b", text: "except:", misconceptionId: "except.bare", whyWrong: "A bare except hides every problem, also the ones you need to see." },
          { id: "c", text: "KeyError", whyWrong: "KeyError is about a missing key in a dict. Here the whole file is missing." },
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
        nudge: "Build it in the order of the numbers: one line, then the whole file, then the total.",
        clue: "parse_row splits a line and returns a dict. Put the file part under try, and use an empty list if the file is missing.",
        partial: "return {\"name\": parts[0], \"cents\": int(parts[1])}",
        full: "Answer:\ndef parse_row(line):\n    parts = line.split()\n    return {\"name\": parts[0], \"cents\": int(parts[1])}\n\ndef total(rows):\n    n = 0\n    for row in rows:\n        n = n + row[\"cents\"]\n    return n\n\nrows = []\ntry:\n    with open(\"basket.txt\") as f:\n        for line in f:\n            text = line.strip()\n            if text:\n                rows.append(parse_row(text))\nexcept FileNotFoundError:\n    rows = []\n\nprint(total(rows))\nif rows:\n    print(rows[-1][\"name\"])\nelse:\n    print(\"none\")\n\nparse_row splits a line and returns a dict. Put the file part under try, and use an empty list if the file is missing.",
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
        nudge: "What do you keep from each trip, and which question must the trip pass?",
        clue: "Keep t[\"name\"] for each t in trips, if its miles are at least 8.",
        partial: "[t[\"name\"] for t in trips if t[\"miles\"] >= 8]",
        full: "Answer:\ntrips = [{\"name\": \"oslo\", \"miles\": 4}, {\"name\": \"nbo\", \"miles\": 9}]\nprint([t[\"name\"] for t in trips if t[\"miles\"] >= 8])\n\nKeep t[\"name\"] for each t in trips, if its miles are at least 8.",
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
      whyItMatters: "Level Up's missing-file test hits this else, useful even if you skip the combo today.",
      precomputedOutput: "none",
    },
    reviewYesterday: "Tests and debug made the verbs honest. Today you run the Trail Journal gate without notes.",
  },
};
