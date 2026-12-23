import{l as t}from"./ladder-ceRaOLKc.js";const n={id:29,week:4,kind:"capstone",title:"Capstone TEST/DEBUG: Trail Journal",subtitle:"Catch None, missing keys, and a missing file",skills:["debugging","assert","json-load"],conceptIds:["capstone.test","assert.test","except.handle"],estimatedMinutes:{core:38,levelUp:17},warmup:[{id:"d29-w1",kind:"predict",conceptIds:["func.print.return"],title:"The None total",prompt:"If total_miles prints 13 and returns nothing, print(total_miles(log)) shows…",estimatedMinutes:1,hintLadder:t({nudge:"print shows a value and gives back None. return hands the value to the caller.",clue:"If the function prints, the caller receives None. If it returns, the caller receives the value. Not this: 13 then 13; only None.",partial:"The inner print shows 13. The outer print shows the return value, which is None.",full:"You see 13 then None. total_miles printed 13 and returned None, so the second line is not another 13."}),predict:{code:`def total_miles(trips):
    print(13)
print(total_miles([]))`,choices:[{id:"a",text:"13 then None",correct:!0},{id:"b",text:"13 then 13",misconceptionId:"func.print.return",whyWrong:"The second print is not another 13. total_miles already printed 13, and its return value is None."},{id:"c",text:"only None",misconceptionId:"func.print.return",whyWrong:"You do see 13, from the print inside total_miles. The second line is None, not silence."}]}},{id:"d29-w2",kind:"mcq",conceptIds:["assert.test"],title:"A useful contract",prompt:"Which assert guards an empty log?",estimatedMinutes:1,hintLadder:t({nudge:"An assert is a contract on the returned total. An empty log totals 0, not None.",clue:"Guard the empty case with total_miles([]) == 0. Not this: assert total_miles([]) == None; assert 0.1 + 0.2 == 0.3.",partial:"The empty list still returns an int. Compare that int to 0.",full:"A useful empty-log contract is assert total_miles([]) == 0."}),choices:[{id:"a",text:"assert total_miles([]) == 0",correct:!0},{id:"b",text:"assert total_miles([]) == None",misconceptionId:"none.eq",whyWrong:"An empty log should total 0, not None. None means no value came back from the function."},{id:"c",text:"assert 0.1 + 0.2 == 0.3",misconceptionId:"float.eq",whyWrong:"That line checks float dust, not the journal. An empty log's contract is total_miles([]) == 0."}]},{id:"d29-w3",kind:"mcq",conceptIds:["except.handle"],title:"Missing journal.json",prompt:"load_trips should…",estimatedMinutes:1,hintLadder:t({nudge:"A missing journal.json raises FileNotFoundError. Catch that error and return [].",clue:"Name FileNotFoundError. A bare except hides other bugs, and a crash is not the contract. Not this: except: return [].; crash so you notice.",partial:"except FileNotFoundError, then hand back an empty list.",full:"load_trips should except FileNotFoundError and return []."}),choices:[{id:"a",text:"except FileNotFoundError and return [].",correct:!0},{id:"b",text:"except: return [].",misconceptionId:"except.bare",whyWrong:"A bare except hides bugs you wanted to see. Catch FileNotFoundError, then return []."},{id:"c",text:"crash so you notice.",whyWrong:"A missing journal.json should not crash the program. Catch FileNotFoundError and return []."}]}],learn:{bigIdea:"Tests freeze yesterday's verbs. Debugging is changing the program until the contracts pass.",plainEnglish:'You will repair a Trail Journal that prints instead of returning, looks up the wrong dict key, and uses a bare except on load. Then you will write asserts: empty total is 0, empty longest is "", a two-hike total matches. Writing load_trips from scratch (return [] when the file is missing) is Level Up, after those two tasks. Still no live API — journal.json is sandbox text.',analogy:{setup:"A trail crew walking the path you built, marking potholes with orange flags.",mapping:"Flags are asserts. Filling potholes is the fix-bug. The missing map kiosk is FileNotFoundError."},whyItMatters:"Polish tomorrow is easy if the contracts already fail loudly.",workedExample:{id:"d29-ex",title:"Contracts for the empty log",code:`def total_miles(trips):
    total = 0
    for t in trips:
        total = total + t["miles"]
    return total
assert total_miles([]) == 0
print("ok")`,subgoals:[{lineStart:1,lineEnd:5,label:"return a real int"},{lineStart:6,lineEnd:7,label:"empty-case contract"}],whyItMatters:"The empty list is the first bug magnet.",precomputedOutput:"ok"}},see:{predict:{id:"d29-pred",kind:"predict",conceptIds:["json.str.vs.obj"],title:"Predict a bad load",prompt:"raw is JSON text. print(raw[0]) is…",estimatedMinutes:2,hintLadder:t({nudge:"A JSON file starts as text. json.loads turns that text into a dict or list.",clue:"Until you call json.loads, you still have a string. Not this: {'name': 'oslo'}; oslo.",partial:"raw[0] is the first character of the text. loads has not run yet.",full:"print(raw[0]) shows [. The string is still text until json.loads."}),predict:{code:`raw = '[{"name": "oslo"}]'
print(raw[0])`,choices:[{id:"a",text:"[",correct:!0},{id:"b",text:"{'name': 'oslo'}",misconceptionId:"json.str.vs.obj",whyWrong:"raw is still text. raw[0] is the first character [, not the first dict."},{id:"c",text:"oslo",misconceptionId:"json.str.vs.obj",whyWrong:"Indexing the text does not pull out the name oslo. raw[0] is the character [ until you call json.loads."}]}},investigate:[{id:"d29-inv",kind:"trace",conceptIds:["capstone.test"],title:"Trace the best hike",prompt:"After the loop, what is best['name']?",estimatedMinutes:3,hintLadder:t({nudge:"best starts as the first trip. Replace it only when a later trip has more miles.",clue:"Compare miles, not names. The larger miles value wins best.",partial:"oslo has 4 miles. nbo has 9, so best moves to nbo.",full:`After the loop the higher miles value is nbo.

Answer:
best = {'name': 'nbo', 'miles': 9}`}),trace:{code:`trips = [{"name": "oslo", "miles": 4}, {"name": "nbo", "miles": 9}]
best = trips[0]
for t in trips:
    if t["miles"] > best["miles"]:
        best = t`,finalLocals:{best:"{'name': 'nbo', 'miles': 9}"}}}]},try:[{id:"d29-debug",kind:"fix-bug",conceptIds:["func.print.return","dict.key.missing","except.bare"],title:"Three bugs in the journal",prompt:"Fix so the program prints 13 then nbo. Bugs: total_miles prints; longest uses key 'mile'; load uses bare except (still must return [] if missing — tests always provide journal.json after you fix load to FileNotFoundError, but the run uses in-memory trips).",estimatedMinutes:12,bugDescription:"func.print.return in total_miles; dict key 'mile' vs 'miles'; except.bare on load.",starterCode:`import json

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
`,tests:[{id:"t1",expectedStdout:`13
nbo
`}],referenceSolution:`import json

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
`,hintLadder:t({nudge:"Three bugs: return the total instead of printing it, look up miles not mile, and catch FileNotFoundError.",clue:"print gives the caller None. The key spelling is miles. A bare except should be FileNotFoundError, then return [].",partial:`A line from this solution:
return total`,full:`Return the total, use the miles key, and catch FileNotFoundError.

Answer:
import json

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
print(longest_name(log))`})},{id:"d29-assert",kind:"blank",conceptIds:["assert.test"],title:"Write the contracts",prompt:"Implement total_miles and longest_name correctly. Assert total_miles([]) == 0, longest_name([]) == '', and total of [{'miles': 4}, {'miles': 9}] == 13. Print ok.",estimatedMinutes:8,fromScratch:!0,tests:[{id:"t1",expectedStdout:`ok
`}],referenceSolution:`def total_miles(trips):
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

assert total_miles([]) == 0
assert longest_name([]) == ""
assert total_miles([{"miles": 4}, {"miles": 9}]) == 13
print("ok")`,hintLadder:t({nudge:'Asserts check return values. Empty total is 0, empty longest name is "", and two hikes sum to 13.',clue:'return the miles. Then assert total_miles([]) == 0, longest_name([]) == "", and the two-hike total == 13. Print ok.',partial:`A line from this solution:
assert total_miles([]) == 0`,full:`Contracts on the returned totals, then print ok.

Answer:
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

assert total_miles([]) == 0
assert longest_name([]) == ""
assert total_miles([{"miles": 4}, {"miles": 9}]) == 13
print("ok")`})},{id:"d29-x-assert",kind:"blank",conceptIds:["assert.test"],title:"Transfer: playlist contracts",prompt:`Same assert skill, music story. Implement total_plays and top_track. Assert total_plays([]) == 0, top_track([]) == '', and total_plays([{"plays": 4}, {"plays": 9}]) == 13. Print ok.`,estimatedMinutes:8,fromScratch:!0,isTransfer:!0,transferOf:"d29-assert",tests:[{id:"t1",expectedStdout:`ok
`}],referenceSolution:`def total_plays(tracks):
    total = 0
    for t in tracks:
        total = total + t["plays"]
    return total

def top_track(tracks):
    if not tracks:
        return ""
    best = tracks[0]
    for t in tracks:
        if t["plays"] > best["plays"]:
            best = t
    return best["name"]

assert total_plays([]) == 0
assert top_track([]) == ""
assert total_plays([{"plays": 4}, {"plays": 9}]) == 13
print("ok")`,hintLadder:t({nudge:'Same assert contracts, music names. Empty total_plays is 0, empty top_track is "", and two tracks sum to 13.',clue:'return the play counts. Assert total_plays([]) == 0, top_track([]) == "", and the two-track total == 13. Print ok.',partial:`A line from this solution:
assert total_plays([]) == 0`,full:`Playlist contracts use plays and track names, then print ok.

Answer:
def total_plays(tracks):
    total = 0
    for t in tracks:
        total = total + t["plays"]
    return total

def top_track(tracks):
    if not tracks:
        return ""
    best = tracks[0]
    for t in tracks:
        if t["plays"] > best["plays"]:
            best = t
    return best["name"]

assert total_plays([]) == 0
assert top_track([]) == ""
assert total_plays([{"plays": 4}, {"plays": 9}]) == 13
print("ok")`})}],makeItYours:{id:"d29-make",kind:"explain",conceptIds:["capstone.test"],title:"Your debug order",prompt:"Which bug did you fix first in the long file, and why that one first?",estimatedMinutes:5,keywordRule:["None","KeyError","except"],hintLadder:t({nudge:"Name which bug you fixed first: a None return, a KeyError on the miles key, or a bare except.",clue:"A printed total hands back None. A misspelled key raises KeyError. A bare except hides the real error.",partial:"Mention None, KeyError, and except, and say which one you repaired first.",full:"Which bug did you fix first in the long file, and why that one first? A clear answer mentions None, KeyError, except."}),explainBack:{prompt:"return before keys before except",keyIdeas:["None","KeyError","except"]}},recap:{bullets:["Helpers return; asserts check those returns.","Key names must match: miles not mile.","load: json.loads after with open; FileNotFoundError → []."],explainBack:{prompt:"Why is a bare except dangerous in load_trips?",keyIdeas:["JSONDecodeError","bugs","FileNotFoundError"]},masteryCheck:[{id:"d29-c1",kind:"mcq",conceptIds:["func.print.return"],title:"assert vs print",prompt:"assert total_miles([]) == 0 fails with None because…",estimatedMinutes:1,hintLadder:t({nudge:"print shows a value and gives back None. return hands the value to the caller.",clue:"If the function prints, the caller receives None. If it returns, the caller receives the value. Not this: None equals 0.; assert cannot see 0..",partial:"assert compares the returned value to 0. print does not hand that value back.",full:"The assert fails because the function printed instead of returning."}),choices:[{id:"a",text:"the function printed instead of returning.",correct:!0},{id:"b",text:"None equals 0.",misconceptionId:"none.eq",whyWrong:"None is not equal to 0. The assert fails because the function returned None instead of 0."},{id:"c",text:"assert cannot see 0.",whyWrong:"assert can check 0. This one fails because the function printed and returned None, so None == 0 is false."}]},{id:"d29-c2",kind:"predict",conceptIds:["json.loads"],title:"After loads",prompt:"What does this index or slice print? Choose the output that matches a careful trace.",estimatedMinutes:1,hintLadder:t({nudge:"json.loads already built a list of dicts. Index the object, not the original text.",clue:'After loads, [0] is the first dict and ["n"] is the value stored under that key. Not this: [; n.',partial:"The value under the key n is the number this line prints.",full:"json.loads already turned the text into objects, so the printed value is 1."}),predict:{code:`import json
print(json.loads('[{"n": 1}]')[0]["n"])`,choices:[{id:"a",text:"1",correct:!0},{id:"b",text:"[",misconceptionId:"json.str.vs.obj",whyWrong:"json.loads already turned the text into a list. The first character [ is not what this line prints."},{id:"c",text:"n",whyWrong:'["n"] looks up the value stored under that key. The value is 1, not the key name n.'}]}},{id:"d29-c3",kind:"blank",conceptIds:["assert.test"],title:"One contract",prompt:"Assert 2 + 2 == 4 and print ok.",estimatedMinutes:2,fromScratch:!0,tests:[{id:"t1",expectedStdout:`ok
`}],referenceSolution:`assert 2 + 2 == 4
print("ok")`,hintLadder:t({nudge:"assert checks a contract and stays quiet when the claim is true. Then print ok.",clue:'Write assert 2 + 2 == 4. A passing assert prints nothing, so add print("ok") on the next line.',partial:`A line from this solution:
assert 2 + 2 == 4`,full:`One passing assert, then a visible ok.

Answer:
assert 2 + 2 == 4
print("ok")`})}]},levelUp:[{id:"d29-load",kind:"blank",conceptIds:["except.handle"],title:"JSON load with FileNotFoundError",prompt:'load_trips(path) returns json.loads of the file, or [] if missing. Print load_trips("journal.json") (tests provide a file and a missing-file case).',estimatedMinutes:7,fromScratch:!0,tests:[{id:"t1",files:{"journal.json":'[{"name": "oslo", "miles": 4}]'},expectedStdout:`[{'name': 'oslo', 'miles': 4}]
`},{id:"t2",expectedStdout:`[]
`}],referenceSolution:`import json

def load_trips(path):
    try:
        with open(path) as f:
            return json.loads(f.read())
    except FileNotFoundError:
        return []

print(load_trips("journal.json"))`,hintLadder:t({nudge:"json.loads turns the file text into a list. On FileNotFoundError, return [].",clue:"try: open the path and return json.loads of the text. except FileNotFoundError: return []. Then print the call.",partial:`A line from this solution:
except FileNotFoundError:`,full:`loads on a hit, [] when the file is missing.

Answer:
import json

def load_trips(path):
    try:
        with open(path) as f:
            return json.loads(f.read())
    except FileNotFoundError:
        return []

print(load_trips("journal.json"))`})},{id:"d29-lu",kind:"blank",conceptIds:["json.dumps"],title:"Round-trip save",prompt:"Write trips to journal.json with json.dumps, read back with loads, print the first trip's name. Start from [{'name': 'lis', 'miles': 2}].",estimatedMinutes:10,fromScratch:!0,tests:[{id:"t1",expectedStdout:`lis
`}],referenceSolution:`import json
trips = [{"name": "lis", "miles": 2}]
with open("journal.json", "w") as f:
    f.write(json.dumps(trips))
with open("journal.json") as f:
    data = json.loads(f.read())
print(data[0]["name"])`,hintLadder:t({nudge:"json.dumps turns the list into text you can write. json.loads turns that text back into objects.",clue:"Write json.dumps(trips) into journal.json, read it back with json.loads, then print the first trip's name.",partial:`A line from this solution:
f.write(json.dumps(trips))`,full:`dumps saves the trips as text. loads reads them back so you can print the name.

Answer:
import json
trips = [{"name": "lis", "miles": 2}]
with open("journal.json", "w") as f:
    f.write(json.dumps(trips))
with open("journal.json") as f:
    data = json.loads(f.read())
print(data[0]["name"])`})}],tutor:{simpler:"If output is None, return. If KeyError, check the spelling of miles. If a file might be gone, except FileNotFoundError.",anotherExample:{id:"d29-ex2",title:"Empty-case assert",code:`def longest_name(trips):
    if not trips:
        return ""
    return trips[0]["name"]
assert longest_name([]) == ""
print("ok")`,subgoals:[{lineStart:1,lineEnd:4,label:"empty guard"},{lineStart:5,lineEnd:6,label:"contract"}],whyItMatters:"The first if not trips: is a test you can assert.",precomputedOutput:"ok"},reviewYesterday:"You built the verbs. Today you prove they still work when the log is empty or the file is gone."}};export{n as day29};
