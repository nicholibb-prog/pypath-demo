import{l as t}from"./ladder-ceRaOLKc.js";const n={id:28,week:4,kind:"capstone",title:"Capstone BUILD: Trail Journal",subtitle:"Fill the verbs; keep classes in level-up",skills:["implementation","list-of-dicts","capstone"],conceptIds:["capstone.build","func.decompose","nest.dict"],estimatedMinutes:{core:40,levelUp:18},warmup:[{id:"d28-w1",kind:"predict",conceptIds:["capstone.plan"],title:"Yesterday's poster",prompt:"Which function adds a hike dict to the list?",estimatedMinutes:1,hintLadder:t({nudge:"Say what the data is (a list of dicts) and what each function returns.",clue:"Apply the lesson idea to “Yesterday's poster”. Not this: total_miles; sorted.",partial:`The matching choice for “Yesterday's poster” is:
add_trip`,full:`Yesterday's poster
Say what the data is (a list of dicts) and what each function returns.

Answer:
add_trip`}),predict:{code:'print("add_trip")',choices:[{id:"a",text:"add_trip",correct:!0},{id:"b",text:"total_miles",misconceptionId:"func.print.return"},{id:"c",text:"sorted",misconceptionId:"sort.inplace"}]}},{id:"d28-w2",kind:"mcq",conceptIds:["func.print.return"],title:"Build rule",prompt:"While building, helpers should…",estimatedMinutes:1,hintLadder:t({nudge:"print shows a value and gives back None. return hands the value to the caller.",clue:"If the function prints, the caller receives None. If it returns, the caller receives the value. Not this: print inside and return None.; use a class in the core assignment..",partial:`The matching choice for “Build rule” is:
return values; the script prints.`,full:`Build rule
If the function prints, the caller receives None. If it returns, the caller receives the value.

Answer:
return values; the script prints.`}),choices:[{id:"a",text:"return values; the script prints.",correct:!0},{id:"b",text:"print inside and return None.",misconceptionId:"func.print.return"},{id:"c",text:"use a class in the core assignment.",misconceptionId:"list.alias"}]},{id:"d28-w3",kind:"mcq",conceptIds:["list.alias"],title:"append on the same list",prompt:"add_trip appends to trips and returns trips. Callers see the new item because…",estimatedMinutes:1,hintLadder:t({nudge:"b = a is a second name for the same list. Use .copy() when the copy must stay independent.",clue:"Assignment shares the list. .copy() makes an independent list. Not this: return always copies.; dicts cannot be appended..",partial:`The matching choice for “append on the same list” is:
it is the same list object.`,full:`append on the same list
Assignment shares the list. .copy() makes an independent list.

Answer:
it is the same list object.`}),choices:[{id:"a",text:"it is the same list object.",correct:!0},{id:"b",text:"return always copies.",misconceptionId:"list.alias"},{id:"c",text:"dicts cannot be appended.",misconceptionId:"list.alias"}]}],learn:{bigIdea:"Fill each planned function with real returns. The core capstone does not need a class.",plainEnglish:`add_trip(trips, name, miles) appends a dict and returns trips. total_miles loops and adds t['miles']. longest_name starts from the first trip (or returns "" if empty) and replaces best when it sees more miles. Wire a tiny main that adds two hikes and prints the total then the longest name. Leave class Trip for level-up; the required build is functions plus nested dicts.`,analogy:{setup:"You finally walk the mapped trail, waypoint by waypoint, writing miles in a notebook.",mapping:"Each waypoint function gets a body. The notebook is the trips list. The summit sign is print."},whyItMatters:"Tomorrow you will test and debug this same shape.",workedExample:{id:"d28-ex",title:"Two hikes on the board",code:`def add_trip(trips, name, miles):
    trips.append({"name": name, "miles": miles})
    return trips

def total_miles(trips):
    total = 0
    for t in trips:
        total = total + t["miles"]
    return total

log = []
add_trip(log, "oslo", 4)
add_trip(log, "nbo", 9)
print(total_miles(log))`,subgoals:[{lineStart:1,lineEnd:3,label:"append a dict"},{lineStart:5,lineEnd:9,label:"sum miles"},{lineStart:11,lineEnd:14,label:"main script prints 13"}],whyItMatters:"4 + 9 is 13. The functions did not print.",precomputedOutput:"13"}},see:{predict:{id:"d28-pred",kind:"predict",conceptIds:["capstone.build"],title:"Predict before you run",prompt:"After adding oslo 4 and lis 2, what is total_miles?",estimatedMinutes:2,hintLadder:t({nudge:"Build the function the prompt names, then print only the required lines.",clue:"Apply the lesson idea to “Predict before you run”. Not this: 4; oslo.",partial:`The matching choice for “Predict before you run” is:
6`,full:`Predict before you run
Build the function the prompt names, then print only the required lines.

Answer:
6`}),predict:{code:`trips = [{"name": "oslo", "miles": 4}, {"name": "lis", "miles": 2}]
total = 0
for t in trips:
    total = total + t["miles"]
print(total)`,choices:[{id:"a",text:"6",correct:!0},{id:"b",text:"4",misconceptionId:"func.print.return"},{id:"c",text:"oslo",misconceptionId:"func.print.return"}]}},investigate:[{id:"d28-inv",kind:"mcq",conceptIds:["bool.truthy"],title:"longest of none",prompt:"If trips is empty, longest_name should…",estimatedMinutes:2,hintLadder:t({nudge:"0, empty text, and empty containers are false. Other numbers and non-empty text are true.",clue:"Ask whether this value is empty or zero before you call it true. Not this: crash, because empty lists are True.; return 0..",partial:`The matching choice for “longest of none” is:
return "" (empty string).`,full:`longest of none
Ask whether this value is empty or zero before you call it true.

Answer:
return "" (empty string).`}),choices:[{id:"a",text:'return "" (empty string).',correct:!0},{id:"b",text:"crash, because empty lists are True.",misconceptionId:"bool.truthy"},{id:"c",text:"return 0.",misconceptionId:"func.print.return"}]}]},try:[{id:"d28-fix",kind:"fix-bug",conceptIds:["func.print.return"],title:"total_miles shouted",prompt:"Print 13 for oslo 4 plus nbo 9. total_miles must return the int.",estimatedMinutes:5,starterCode:`def add_trip(trips, name, miles):
    trips.append({"name": name, "miles": miles})
    return trips

def total_miles(trips):
    total = 0
    for t in trips:
        total = total + t["miles"]
    print(total)

log = []
add_trip(log, "oslo", 4)
add_trip(log, "nbo", 9)
print(total_miles(log))`,bugDescription:"func.print.return: total_miles prints and returns None, so the caller prints None.",tests:[{id:"t1",expectedStdout:`13
`}],referenceSolution:`def add_trip(trips, name, miles):
    trips.append({"name": name, "miles": miles})
    return trips

def total_miles(trips):
    total = 0
    for t in trips:
        total = total + t["miles"]
    return total

log = []
add_trip(log, "oslo", 4)
add_trip(log, "nbo", 9)
print(total_miles(log))`,hintLadder:t({nudge:"print shows a value and gives back None. return hands the value to the caller.",clue:"If the function prints, the caller receives None. If it returns, the caller receives the value. Print 13 for oslo 4 plus nbo 9. total_miles must return the int.",partial:`A line from this solution:
return total`,full:`total_miles shouted
If the function prints, the caller receives None. If it returns, the caller receives the value.

Answer:
def add_trip(trips, name, miles):
    trips.append({"name": name, "miles": miles})
    return trips

def total_miles(trips):
    total = 0
    for t in trips:
        total = total + t["miles"]
    return total

log = []
add_trip(log, "oslo", 4)
add_trip(log, "nbo", 9)
print(total_miles(log))`})},{id:"d28-blank",kind:"blank",conceptIds:["capstone.build"],title:"Build the three verbs",prompt:"Implement add_trip, total_miles, and longest_name. Start with []. Add oslo 4 and nbo 9. Print total_miles then longest_name (nbo).",estimatedMinutes:12,fromScratch:!0,starterCode:"",tests:[{id:"t1",expectedStdout:`13
nbo
`}],referenceSolution:`def add_trip(trips, name, miles):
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

log = []
add_trip(log, "oslo", 4)
add_trip(log, "nbo", 9)
print(total_miles(log))
print(longest_name(log))`,hintLadder:t({nudge:"Build the function the prompt names, then print only the required lines.",clue:"Apply the lesson idea to “Build the three verbs”. Implement add_trip, total_miles, and longest_name. Start with []. Add oslo 4 and nbo 9. Print total_miles then longest_name (nbo).",partial:`A line from this solution:
print(total_miles(log))`,full:`Build the three verbs
Build the function the prompt names, then print only the required lines.

Answer:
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

log = []
add_trip(log, "oslo", 4)
add_trip(log, "nbo", 9)
print(total_miles(log))
print(longest_name(log))`})},{id:"d28-x",kind:"blank",conceptIds:["capstone.build"],title:"Transfer: cafe cups",prompt:"Same shape, cafe names: add_item, total_cents. Items are {name, cents}. Add tea 300 and bun 200. Print the total cents.",estimatedMinutes:8,fromScratch:!0,isTransfer:!0,transferOf:"d28-blank",tests:[{id:"t1",expectedStdout:`500
`}],referenceSolution:`def add_item(cart, name, cents):
    cart.append({"name": name, "cents": cents})
    return cart

def total_cents(cart):
    total = 0
    for item in cart:
        total = total + item["cents"]
    return total

cart = []
add_item(cart, "tea", 300)
add_item(cart, "bun", 200)
print(total_cents(cart))`,hintLadder:t({nudge:"Build the function the prompt names, then print only the required lines.",clue:"Apply the lesson idea to “Transfer: cafe cups”. Same shape, cafe names: add_item, total_cents. Items are {name, cents}. Add tea 300 and bun 200. Print the total cents.",partial:`A line from this solution:
print(total_cents(cart))`,full:`Transfer: cafe cups
Build the function the prompt names, then print only the required lines.

Answer:
def add_item(cart, name, cents):
    cart.append({"name": name, "cents": cents})
    return cart

def total_cents(cart):
    total = 0
    for item in cart:
        total = total + item["cents"]
    return total

cart = []
add_item(cart, "tea", 300)
add_item(cart, "bun", 200)
print(total_cents(cart))`})}],makeItYours:{id:"d28-make",kind:"blank",conceptIds:["capstone.build"],title:"Log two of your trails",prompt:"Use add_trip and total_miles with two hikes you care about. Print the integer total. Tests only check a number appears.",estimatedMinutes:6,fromScratch:!0,contextTag:"travel",tests:[{id:"t1",expectedStdoutContains:[`
`]}],referenceSolution:`def add_trip(trips, name, miles):
    trips.append({"name": name, "miles": miles})
    return trips

def total_miles(trips):
    t = 0
    for x in trips:
        t = t + x["miles"]
    return t

log = []
add_trip(log, "ridge", 3)
add_trip(log, "lake", 2)
print(total_miles(log))`,hintLadder:t({nudge:"Build the function the prompt names, then print only the required lines.",clue:"Apply the lesson idea to “Log two of your trails”. Use add_trip and total_miles with two hikes you care about. Print the integer total. Tests only check a number appears.",partial:`A line from this solution:
print(total_miles(log))`,full:`Log two of your trails
Build the function the prompt names, then print only the required lines.

Answer:
def add_trip(trips, name, miles):
    trips.append({"name": name, "miles": miles})
    return trips

def total_miles(trips):
    t = 0
    for x in trips:
        t = t + x["miles"]
    return t

log = []
add_trip(log, "ridge", 3)
add_trip(log, "lake", 2)
print(total_miles(log))`}),explainBack:{prompt:"Where does the new dict get created?",keyIdeas:["append","name","miles"]}},recap:{bullets:["add_trip appends {name, miles} and returns the list.","total_miles returns an int; longest_name returns a str.","Classes are optional — functions are the capstone core."],explainBack:{prompt:"How does longest_name choose when two hikes tie?",keyIdeas:["first","greater","best"]},masteryCheck:[{id:"d28-c1",kind:"predict",conceptIds:["capstone.build"],title:"Predict longest",prompt:"oslo 4, lis 2 — what does this print?",estimatedMinutes:1,hintLadder:t({nudge:"Build the function the prompt names, then print only the required lines.",clue:"Apply the lesson idea to “Predict longest”. Not this: lis; 6.",partial:`The matching choice for “Predict longest” is:
oslo`,full:`Predict longest
Build the function the prompt names, then print only the required lines.

Answer:
oslo`}),predict:{code:`trips = [{"name": "oslo", "miles": 4}, {"name": "lis", "miles": 2}]
best = trips[0]
for t in trips:
    if t["miles"] > best["miles"]:
        best = t
print(best["name"])`,choices:[{id:"a",text:"oslo",correct:!0},{id:"b",text:"lis",whyWrong:"The loop keeps best when the next miles is strictly greater. oslo has 4 miles and lis has 2, so oslo stays in best from the first comparison."},{id:"c",text:"6",whyWrong:"6 is the total from total_miles, not a name. longest_name returns the name string of the trip with the highest miles count."}]}},{id:"d28-c2",kind:"mcq",conceptIds:["dict.key.missing"],title:"Wrong key",prompt:"If you write t['mile'] instead of t['miles']…",estimatedMinutes:1,hintLadder:t({nudge:"A missing key raises KeyError. Check membership, or catch KeyError, before you read it.",clue:"That key was never stored, so a bare lookup crashes. Not this: None; 0.",partial:`The matching choice for “Wrong key” is:
KeyError`,full:`Wrong key
That key was never stored, so a bare lookup crashes.

Answer:
KeyError`}),choices:[{id:"a",text:"KeyError",correct:!0},{id:"b",text:"None",misconceptionId:"dict.key.missing"},{id:"c",text:"0",misconceptionId:"dict.key.missing"}]},{id:"d28-c3",kind:"blank",conceptIds:["capstone.build"],title:"Empty total",prompt:"total_miles([]) should print 0. Implement and call it.",estimatedMinutes:3,fromScratch:!0,tests:[{id:"t1",expectedStdout:`0
`}],referenceSolution:`def total_miles(trips):
    total = 0
    for t in trips:
        total = total + t["miles"]
    return total
print(total_miles([]))`,hintLadder:t({nudge:"Build the function the prompt names, then print only the required lines.",clue:"Apply the lesson idea to “Empty total”. total_miles([]) should print 0. Implement and call it.",partial:`A line from this solution:
print(total_miles([]))`,full:`Empty total
Build the function the prompt names, then print only the required lines.

Answer:
def total_miles(trips):
    total = 0
    for t in trips:
        total = total + t["miles"]
    return total
print(total_miles([]))`})}]},levelUp:[{id:"d28-parsons",kind:"parsons",conceptIds:["capstone.build"],title:"add_trip body",prompt:"Assemble add_trip so it appends and returns.",estimatedMinutes:5,hintLadder:t({nudge:"Build the function the prompt names, then print only the required lines.",clue:"Apply the lesson idea to “add_trip body”. Assemble add_trip so it appends and returns.",partial:`A line from this solution:
return trips`,full:`add_trip body
Build the function the prompt names, then print only the required lines.

Answer:
def add_trip(trips, name, miles):
    trips.append({"name": name, "miles": miles})
    return trips`}),parsons:{blocks:[{id:"p1",text:"def add_trip(trips, name, miles):",indent:0},{id:"p2",text:'trips.append({"name": name, "miles": miles})',indent:1},{id:"p3",text:"return trips",indent:1},{id:"p4",text:"print(name)",indent:1,distractor:!0,misconceptionId:"func.print.return"},{id:"p5",text:"trips = trips.copy()",indent:1,distractor:!0,misconceptionId:"list.alias"}],solution:["p1","p2","p3"]}},{id:"d28-lu",kind:"blank",conceptIds:["capstone.class"],title:"Tiny class Trip (optional)",prompt:"Define class Trip with __init__(self, name, miles) storing self.name and self.miles. Create Trip('oslo', 4) and print trip.miles.",estimatedMinutes:12,fromScratch:!0,tests:[{id:"t1",expectedStdout:`4
`}],referenceSolution:`class Trip:
    def __init__(self, name, miles):
        self.name = name
        self.miles = miles

trip = Trip("oslo", 4)
print(trip.miles)`,hintLadder:t({nudge:"class Trip: then def __init__(self, name, miles): and self.name = name.",clue:"Methods need self as the first parameter. Store miles on self.",partial:`class Trip:
    def __init__(self, name, miles):
        self.name = name
        self.miles = miles`,full:`class Trip:
    def __init__(self, name, miles):
        self.name = name
        self.miles = miles

trip = Trip("oslo", 4)
print(trip.miles)`})}],tutor:{simpler:"Write three functions. Append dicts. Add the miles. Remember the name with the biggest miles. Print in the main part.",anotherExample:{id:"d28-ex2",title:"Music minutes",code:`def add_track(album, title, mins):
    album.append({"title": title, "mins": mins})
    return album

def total_mins(album):
    n = 0
    for t in album:
        n = n + t["mins"]
    return n
print(total_mins(add_track([], "intro", 2)))`,subgoals:[{lineStart:1,lineEnd:3,label:"same append pattern"},{lineStart:5,lineEnd:10,label:"sum a different key"}],whyItMatters:"Build skill transfers: hikes, tracks, or cafe items.",precomputedOutput:"2"},reviewYesterday:"The plan named the verbs. Today those names grew bodies."}};export{n as day28};
