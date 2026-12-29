import type { DayContent } from "../../interfaces/content";
import { ladder } from "../ladder";

export const day29: DayContent = {
  id: 29,
  week: 4,
  kind: "capstone",
  title: "Capstone TEST/DEBUG: Trail Journal",
  subtitle: "Catch None, missing keys, and a missing file",
  skills: ["debugging", "assert", "json-load"],
  conceptIds: ["capstone.test", "assert.test", "except.handle"],
  estimatedMinutes: { core: 38, levelUp: 17 },
  warmup: [
    {
      id: "d29-w1",
      kind: "predict",
      conceptIds: ["func.print.return"],
      title: "The None total",
      prompt: "If total_miles prints 13 and returns nothing, print(total_miles(log)) shows…",
      estimatedMinutes: 1,
      hintLadder: ladder({
        nudge: "print shows a value and gives back None. return hands the value to the caller.",
        clue: "The 13 appears while the function runs. The outer print then shows what came back, and nothing was returned.",
        partial: "The inner print shows 13. The outer print shows the return value, which is None.",
        full: "You see 13 then None. total_miles printed 13 and returned None, so the second line is not another 13.",
      }),
      predict: {
        code: "def total_miles(trips):\n    print(13)\nprint(total_miles([]))",
        choices: [
          { id: "a", text: "13 then None", correct: true },
          { id: "b", text: "13 then 13", misconceptionId: "func.print.return", whyWrong: "The second print is not another 13. total_miles already printed 13, and its return value is None." },
          { id: "c", text: "only None", misconceptionId: "func.print.return", whyWrong: "You do see 13, from the print inside total_miles. The second line is None, not silence." },
        ],
      },
    },
    {
      id: "d29-w2",
      kind: "mcq",
      conceptIds: ["assert.test"],
      title: "A useful contract",
      prompt: "Which assert guards an empty log?",
      estimatedMinutes: 1,
      hintLadder: ladder({
        nudge: "An assert is a contract on the returned total. An empty log totals 0, not None.",
        clue: "No trips means no miles, and the total of nothing is 0. The third line is about decimals, not about the log.",
        partial: "The empty list still returns an int. Compare that int to 0.",
        full: "A useful empty-log contract is assert total_miles([]) == 0.",
      }),
      choices: [
        { id: "a", text: "assert total_miles([]) == 0", correct: true },
        { id: "b", text: "assert total_miles([]) == None", misconceptionId: "none.eq", whyWrong: "An empty log should total 0, not None. None means no value came back from the function." },
        { id: "c", text: "assert 0.1 + 0.2 == 0.3", misconceptionId: "float.eq", whyWrong: "That line checks float dust, not the journal. An empty log's contract is total_miles([]) == 0." },
      ],
    },
    {
      id: "d29-w3",
      kind: "mcq",
      conceptIds: ["except.handle"],
      title: "Missing journal.json",
      prompt: "load_trips should…",
      estimatedMinutes: 1,
      hintLadder: ladder({
        nudge: "A missing journal.json raises FileNotFoundError. Catch that error and return [].",
        clue: "On the very first day there is no file yet. That is normal, so start with an empty list, but let other errors show.",
        partial: "except FileNotFoundError, then hand back an empty list.",
        full: "load_trips should except FileNotFoundError and return [].",
      }),
      choices: [
        { id: "a", text: "except FileNotFoundError and return [].", correct: true },
        { id: "b", text: "except: return [].", misconceptionId: "except.bare", whyWrong: "A bare except hides bugs you wanted to see. Catch FileNotFoundError, then return []." },
        { id: "c", text: "crash so you notice.", whyWrong: "A missing journal.json should not crash the program. Catch FileNotFoundError and return []." },
      ],
    },
  ],
  learn: {
    bigIdea: "Tests freeze yesterday's verbs. Debugging is changing the program until the contracts pass.",
    plainEnglish:
      "You will repair a Trail Journal that prints instead of returning, looks up the wrong dict key, and uses a bare except on load. Then you will write asserts: empty total is 0, empty longest is \"\", a two-hike total matches. Writing load_trips from scratch (return [] when the file is missing) is Level Up, after those two tasks. Still no live API; journal.json is sandbox text.",
    analogy: {
      setup: "A trail crew walking the path you built, marking potholes with orange flags.",
      mapping: "Flags are asserts. Filling potholes is the fix-bug. The missing map kiosk is FileNotFoundError.",
    },
    whyItMatters: "Polish tomorrow is easy if the contracts already fail loudly.",
    workedExample: {
      id: "d29-ex",
      title: "Contracts for the empty log",
      code: "def total_miles(trips):\n    total = 0\n    for t in trips:\n        total = total + t[\"miles\"]\n    return total\nassert total_miles([]) == 0\nprint(\"ok\")",
      subgoals: [
        { lineStart: 1, lineEnd: 5, label: "return a real int" },
        { lineStart: 6, lineEnd: 7, label: "empty-case contract" },
      ],
      whyItMatters: "The empty list is the first bug magnet.",
      precomputedOutput: "ok",
    },
  },
  see: {
    predict: {
      id: "d29-pred",
      kind: "predict",
      conceptIds: ["json.str.vs.obj"],
      title: "Predict a bad load",
      prompt: "raw is JSON text. print(raw[0]) is…",
      estimatedMinutes: 2,
      hintLadder: ladder({
        nudge: "A JSON file starts as text. json.loads turns that text into a dict or list.",
        clue: "There are quotes around the whole of raw, so it is text. Index 0 of a text is one character.",
        partial: "raw[0] is the first character of the text. loads has not run yet.",
        full: "print(raw[0]) shows [. The string is still text until json.loads.",
      }),
      predict: {
        code: "raw = '[{\"name\": \"oslo\"}]'\nprint(raw[0])",
        choices: [
          { id: "a", text: "[", correct: true },
          { id: "b", text: "{'name': 'oslo'}", misconceptionId: "json.str.vs.obj", whyWrong: "raw is still text. raw[0] is the first character [, not the first dict." },
          { id: "c", text: "oslo", misconceptionId: "json.str.vs.obj", whyWrong: "Indexing the text does not pull out the name oslo. raw[0] is the character [ until you call json.loads." },
        ],
      },
    },
    investigate: [
      {
        id: "d29-inv",
        kind: "trace",
        conceptIds: ["capstone.test"],
        title: "Trace the best hike",
        prompt: "After the loop, what is best['name']?",
        estimatedMinutes: 3,
        hintLadder: ladder({
          nudge: "best starts as the first trip. Replace it only when a later trip has more miles.",
          clue: "Compare miles, not names. The larger miles value wins best.",
          partial: "oslo has 4 miles. nbo has 9, so best moves to nbo.",
          full: "After the loop the higher miles value is nbo.\n\nAnswer:\nbest = {'name': 'nbo', 'miles': 9}",
        }),
        trace: {
          code: "trips = [{\"name\": \"oslo\", \"miles\": 4}, {\"name\": \"nbo\", \"miles\": 9}]\nbest = trips[0]\nfor t in trips:\n    if t[\"miles\"] > best[\"miles\"]:\n        best = t",
          finalLocals: { best: "{'name': 'nbo', 'miles': 9}" },
        },
      },
    ],
  },
  try: [
    {
      id: "d29-debug",
      kind: "fix-bug",
      conceptIds: ["func.print.return", "dict.key.missing", "except.bare"],
      title: "Three bugs in the journal",
      prompt:
        "Fix so the program prints 13 then nbo. Bugs: total_miles prints; longest uses key 'mile'; load uses bare except (still must return [] if missing; tests always provide journal.json after you fix load to FileNotFoundError, but the run uses in-memory trips).",
      estimatedMinutes: 12,
      bugDescription:
        "Three bugs: total_miles prints instead of returning, one line reads the key 'mile' instead of 'miles', and load uses a bare except.",
      starterCode: `import json

def add_trip(trips, name, miles):
    trips.append({"name": name, "miles": miles})
    return trips

def total_miles(trips):
    total = 0
    for t in trips:
        total = total + t["miles"]
    print(total)

def longest_name(trips):
    if not trips:
        return ""
    best = trips[0]
    for t in trips:
        if t["mile"] > best["mile"]:
            best = t
    return best["name"]

def load_trips(path):
    try:
        with open(path) as f:
            return json.loads(f.read())
    except:
        return []

log = []
add_trip(log, "oslo", 4)
add_trip(log, "nbo", 9)
print(total_miles(log))
print(longest_name(log))
`,
      tests: [{ id: "t1", expectedStdout: "13\nnbo\n" }],
      referenceSolution: `import json

def add_trip(trips, name, miles):
    trips.append({"name": name, "miles": miles})
    return trips

def total_miles(trips):
    total = 0
    for t in trips:
        total = total + t["miles"]
    return total

def longest_name(trips):
    if not trips:
        return ""
    best = trips[0]
    for t in trips:
        if t["miles"] > best["miles"]:
            best = t
    return best["name"]

def load_trips(path):
    try:
        with open(path) as f:
            return json.loads(f.read())
    except FileNotFoundError:
        return []

log = []
add_trip(log, "oslo", 4)
add_trip(log, "nbo", 9)
print(total_miles(log))
print(longest_name(log))
`,
      hintLadder: ladder({
        nudge: "Three bugs: return the total instead of printing it, look up miles not mile, and catch FileNotFoundError.",
        clue: "print gives the caller None. The key spelling is miles. A bare except should be FileNotFoundError, then return [].",
        partial: "One line you need:\nreturn total",
        full: "Return the total, use the miles key, and catch FileNotFoundError.\n\nAnswer:\nimport json\n\ndef add_trip(trips, name, miles):\n    trips.append({\"name\": name, \"miles\": miles})\n    return trips\n\ndef total_miles(trips):\n    total = 0\n    for t in trips:\n        total = total + t[\"miles\"]\n    return total\n\ndef longest_name(trips):\n    if not trips:\n        return \"\"\n    best = trips[0]\n    for t in trips:\n        if t[\"miles\"] > best[\"miles\"]:\n            best = t\n    return best[\"name\"]\n\ndef load_trips(path):\n    try:\n        with open(path) as f:\n            return json.loads(f.read())\n    except FileNotFoundError:\n        return []\n\nlog = []\nadd_trip(log, \"oslo\", 4)\nadd_trip(log, \"nbo\", 9)\nprint(total_miles(log))\nprint(longest_name(log))",
      }),
    },
    {
      id: "d29-assert",
      kind: "blank",
      conceptIds: ["assert.test"],
      title: "Write the contracts",
      prompt:
        "Implement total_miles and longest_name correctly. Assert total_miles([]) == 0, longest_name([]) == '', and total of [{'miles': 4}, {'miles': 9}] == 13. Print ok.",
      estimatedMinutes: 8,
      fromScratch: true,
      tests: [{ id: "t1", expectedStdout: "ok\n" }],
      referenceSolution:
        "def total_miles(trips):\n    total = 0\n    for t in trips:\n        total = total + t[\"miles\"]\n    return total\n\ndef longest_name(trips):\n    if not trips:\n        return \"\"\n    best = trips[0]\n    for t in trips:\n        if t[\"miles\"] > best[\"miles\"]:\n            best = t\n    return best[\"name\"]\n\nassert total_miles([]) == 0\nassert longest_name([]) == \"\"\nassert total_miles([{\"miles\": 4}, {\"miles\": 9}]) == 13\nprint(\"ok\")",
      hintLadder: ladder({
        nudge: "Asserts check return values. Empty total is 0, empty longest name is \"\", and two hikes sum to 13.",
        clue: "return the miles. Then assert total_miles([]) == 0, longest_name([]) == \"\", and the two-hike total == 13. Print ok.",
        partial: "One line you need:\nassert total_miles([]) == 0",
        full: "Contracts on the returned totals, then print ok.\n\nAnswer:\ndef total_miles(trips):\n    total = 0\n    for t in trips:\n        total = total + t[\"miles\"]\n    return total\n\ndef longest_name(trips):\n    if not trips:\n        return \"\"\n    best = trips[0]\n    for t in trips:\n        if t[\"miles\"] > best[\"miles\"]:\n            best = t\n    return best[\"name\"]\n\nassert total_miles([]) == 0\nassert longest_name([]) == \"\"\nassert total_miles([{\"miles\": 4}, {\"miles\": 9}]) == 13\nprint(\"ok\")",
      }),
    },
    {
      id: "d29-x-assert",
      kind: "blank",
      conceptIds: ["assert.test"],
      title: "Transfer: playlist contracts",
      prompt:
        "Same assert skill, music story. Implement total_plays and top_track. Assert total_plays([]) == 0, top_track([]) == '', and total_plays([{\"plays\": 4}, {\"plays\": 9}]) == 13. Print ok.",
      estimatedMinutes: 8,
      fromScratch: true,
      isTransfer: true,
      transferOf: "d29-assert",
      tests: [{ id: "t1", expectedStdout: "ok\n" }],
      referenceSolution:
        "def total_plays(tracks):\n    total = 0\n    for t in tracks:\n        total = total + t[\"plays\"]\n    return total\n\ndef top_track(tracks):\n    if not tracks:\n        return \"\"\n    best = tracks[0]\n    for t in tracks:\n        if t[\"plays\"] > best[\"plays\"]:\n            best = t\n    return best[\"name\"]\n\nassert total_plays([]) == 0\nassert top_track([]) == \"\"\nassert total_plays([{\"plays\": 4}, {\"plays\": 9}]) == 13\nprint(\"ok\")",
      hintLadder: ladder({
        nudge: "Same assert contracts, music names. Empty total_plays is 0, empty top_track is \"\", and two tracks sum to 13.",
        clue: "return the play counts. Assert total_plays([]) == 0, top_track([]) == \"\", and the two-track total == 13. Print ok.",
        partial: "One line you need:\nassert total_plays([]) == 0",
        full: "Playlist contracts use plays and track names, then print ok.\n\nAnswer:\ndef total_plays(tracks):\n    total = 0\n    for t in tracks:\n        total = total + t[\"plays\"]\n    return total\n\ndef top_track(tracks):\n    if not tracks:\n        return \"\"\n    best = tracks[0]\n    for t in tracks:\n        if t[\"plays\"] > best[\"plays\"]:\n            best = t\n    return best[\"name\"]\n\nassert total_plays([]) == 0\nassert top_track([]) == \"\"\nassert total_plays([{\"plays\": 4}, {\"plays\": 9}]) == 13\nprint(\"ok\")",
      }),
    },
  ],
  makeItYours: {
    id: "d29-make",
    kind: "explain",
    conceptIds: ["capstone.test"],
    title: "Your debug order",
    prompt: "Which bug did you fix first in the long file, and why that one first?",
    estimatedMinutes: 5,
    keywordRule: ["None", "KeyError", "except"],
    hintLadder: ladder({
      nudge: "Think of the three bugs: a helper that prints and hands back None, a misspelled key, and a bare except. Which one did you repair first?",
      clue: "Give a reason for your order. One bug can hide another: a bare except can swallow the KeyError that would have shown you the wrong key.",
      partial: "Start with: I fixed the helper that returned None first, because the lines after it need a real value. Then say where the KeyError and the except came in.",
      full: "One good answer: I fixed the helper that returned None first, because the total needs a real number to work with. Then I fixed the KeyError by using the key miles. Last, I changed the bare except to name FileNotFoundError, so it can't hide other bugs.",
    }),
    explainBack: {
      prompt: "return before keys before except",
      keyIdeas: ["None", "KeyError", "except"],
    },
  },
  recap: {
    bullets: [
      "Helpers return; asserts check those returns.",
      "Key names must match: miles not mile.",
      "load: json.loads after with open; FileNotFoundError → [].",
    ],
    explainBack: {
      prompt: "Why is a bare except dangerous in load_trips?",
      keyIdeas: ["JSONDecodeError", "bugs", "FileNotFoundError"],
    },
    masteryCheck: [
      {
        id: "d29-c1",
        kind: "mcq",
        conceptIds: ["func.print.return"],
        title: "assert vs print",
        prompt: "assert total_miles([]) == 0 fails with None because…",
        estimatedMinutes: 1,
        hintLadder: ladder({
          nudge: "None is what the call handed back. Which line is missing in the function?",
          clue: "The error says that None came back. A function gives None when it has no return line.",
          partial: "assert compares the returned value to 0. print does not hand that value back.",
          full: "The assert fails because the function printed instead of returning.",
        }),
        choices: [
          { id: "a", text: "the function printed instead of returning.", correct: true },
          { id: "b", text: "None equals 0.", misconceptionId: "none.eq", whyWrong: "None is not equal to 0. The assert fails because the function returned None instead of 0." },
          { id: "c", text: "assert cannot see 0.", whyWrong: "assert can check 0. This one fails because the function printed and returned None, so None == 0 is false." },
        ],
      },
      {
        id: "d29-c2",
        kind: "predict",
        conceptIds: ["json.loads"],
        title: "After loads",
        prompt: "What does this index or slice print? Choose the output that matches a careful trace.",
        estimatedMinutes: 1,
        hintLadder: ladder({
          nudge: "json.loads already built a list of dicts. Index the object, not the original text.",
          clue: "After loads, [0] is the first dict and [\"n\"] is the value stored under that key.",
          partial: "The value under the key n is the number this line prints.",
          full: "json.loads already turned the text into objects, so the printed value is 1.",
        }),
        predict: {
          code: "import json\nprint(json.loads('[{\"n\": 1}]')[0][\"n\"])",
          choices: [
            { id: "a", text: "1", correct: true },
            { id: "b", text: "[", misconceptionId: "json.str.vs.obj", whyWrong: "json.loads already turned the text into a list. The first character [ is not what this line prints." },
            { id: "c", text: "n", whyWrong: "[\"n\"] looks up the value stored under that key. The value is 1, not the key name n." },
          ],
        },
      },
      {
        id: "d29-c3",
        kind: "blank",
        conceptIds: ["assert.test"],
        title: "One contract",
        prompt: "Assert 2 + 2 == 4 and print ok.",
        estimatedMinutes: 2,
        fromScratch: true,
        tests: [{ id: "t1", expectedStdout: "ok\n" }],
        referenceSolution: "assert 2 + 2 == 4\nprint(\"ok\")",
        hintLadder: ladder({
          nudge: "assert checks a contract and stays quiet when the claim is true. Then print ok.",
          clue: "Write assert 2 + 2 == 4. A passing assert prints nothing, so add print(\"ok\") on the next line.",
          partial: "One line you need:\nassert 2 + 2 == 4",
          full: "One passing assert, then a visible ok.\n\nAnswer:\nassert 2 + 2 == 4\nprint(\"ok\")",
        }),
      },
    ],
  },
  levelUp: [
    {
      id: "d29-load",
      kind: "blank",
      conceptIds: ["except.handle"],
      title: "JSON load with FileNotFoundError",
      prompt:
        "load_trips(path) returns json.loads of the file, or [] if missing. Print load_trips(\"journal.json\") (tests provide a file and a missing-file case).",
      estimatedMinutes: 7,
      fromScratch: true,
      tests: [
        {
          id: "t1",
          files: { "journal.json": "[{\"name\": \"oslo\", \"miles\": 4}]" },
          expectedStdout: "[{'name': 'oslo', 'miles': 4}]\n",
        },
        { id: "t2", expectedStdout: "[]\n" },
      ],
      referenceSolution:
        "import json\n\ndef load_trips(path):\n    try:\n        with open(path) as f:\n            return json.loads(f.read())\n    except FileNotFoundError:\n        return []\n\nprint(load_trips(\"journal.json\"))",
      hintLadder: ladder({
        nudge: "json.loads turns the file text into a list. On FileNotFoundError, return [].",
        clue: "try: open the path and return json.loads of the text. except FileNotFoundError: return []. Then print the call.",
        partial: "One line you need:\nexcept FileNotFoundError:",
        full: "loads on a hit, [] when the file is missing.\n\nAnswer:\nimport json\n\ndef load_trips(path):\n    try:\n        with open(path) as f:\n            return json.loads(f.read())\n    except FileNotFoundError:\n        return []\n\nprint(load_trips(\"journal.json\"))",
      }),
    },
    {
      id: "d29-lu",
      kind: "blank",
      conceptIds: ["json.dumps"],
      title: "Round-trip save",
      prompt:
        "Write trips to journal.json with json.dumps, read back with loads, print the first trip's name. Start from [{'name': 'lis', 'miles': 2}].",
      estimatedMinutes: 10,
      fromScratch: true,
      tests: [{ id: "t1", expectedStdout: "lis\n" }],
      referenceSolution:
        "import json\ntrips = [{\"name\": \"lis\", \"miles\": 2}]\nwith open(\"journal.json\", \"w\") as f:\n    f.write(json.dumps(trips))\nwith open(\"journal.json\") as f:\n    data = json.loads(f.read())\nprint(data[0][\"name\"])",
      hintLadder: ladder({
        nudge: "json.dumps turns the list into text you can write. json.loads turns that text back into objects.",
        clue: "Write json.dumps(trips) into journal.json, read it back with json.loads, then print the first trip's name.",
        partial: "One line you need:\nf.write(json.dumps(trips))",
        full: "dumps saves the trips as text. loads reads them back so you can print the name.\n\nAnswer:\nimport json\ntrips = [{\"name\": \"lis\", \"miles\": 2}]\nwith open(\"journal.json\", \"w\") as f:\n    f.write(json.dumps(trips))\nwith open(\"journal.json\") as f:\n    data = json.loads(f.read())\nprint(data[0][\"name\"])",
      }),
    },
  ],
  tutor: {
    simpler:
      "If output is None, return. If KeyError, check the spelling of miles. If a file might be gone, except FileNotFoundError.",
    anotherExample: {
      id: "d29-ex2",
      title: "Empty-case assert",
      code: "def longest_name(trips):\n    if not trips:\n        return \"\"\n    return trips[0][\"name\"]\nassert longest_name([]) == \"\"\nprint(\"ok\")",
      subgoals: [
        { lineStart: 1, lineEnd: 4, label: "empty guard" },
        { lineStart: 5, lineEnd: 6, label: "contract" },
      ],
      whyItMatters: "The first if not trips: is a test you can assert.",
      precomputedOutput: "ok",
    },
    reviewYesterday: "You built the verbs. Today you prove they still work when the log is empty or the file is gone.",
  },
};
