import{l as e}from"./ladder-ceRaOLKc.js";const i={id:12,week:2,kind:"lesson",title:"Dictionaries: lookup by name",subtitle:"City weather is not slot zero",skills:["dicts","keys","get-vs-brackets"],conceptIds:["dict.lookup","dict.update"],estimatedMinutes:{core:44,levelUp:12},warmup:[{id:"d12-w1",kind:"predict",conceptIds:["list.alias"],title:"Yesterday's alias",prompt:"What does this code print? Read every line, then pick the matching output.",estimatedMinutes:1,hintLadder:e({nudge:"b = a is a second name for the same list. Use .copy() when the copy must stay independent.",clue:"Assignment shares the list. .copy() makes an independent list. Not this: ['oslo']; ['bergen'].",partial:`The matching choice for “Yesterday's alias” is:
['oslo', 'bergen']`,full:`Yesterday's alias
Assignment shares the list. .copy() makes an independent list.

Answer:
['oslo', 'bergen']`}),predict:{code:`a = ["oslo"]
b = a
b.append("bergen")
print(a)`,choices:[{id:"a",text:"['oslo', 'bergen']",correct:!0},{id:"b",text:"['oslo']",misconceptionId:"list.alias"},{id:"c",text:"['bergen']",misconceptionId:"list.alias"}]}},{id:"d12-w2",kind:"mcq",conceptIds:["dict.order.index"],title:"How do you look up tea?",prompt:"prices = {'tea': 3, 'oat': 4}. How do you read the tea price?",estimatedMinutes:1,hintLadder:e({nudge:"A dict is not a list. You look up a key; you do not count a position.",clue:"Apply the lesson idea to “How do you look up tea?”. Not this: prices[0]; prices.tea.",partial:`The matching choice for “How do you look up tea?” is:
prices['tea']`,full:`How do you look up tea?
A dict is not a list. You look up a key; you do not count a position.

Answer:
prices['tea']`}),choices:[{id:"a",text:"prices['tea']",correct:!0},{id:"b",text:"prices[0]",misconceptionId:"dict.order.index"},{id:"c",text:"prices.tea",misconceptionId:"dict.order.index"}]},{id:"d12-w3",kind:"mcq",conceptIds:["dict.key.missing"],title:"Missing city",prompt:"temps['rome'] when rome is not a key…",estimatedMinutes:1,hintLadder:e({nudge:"A missing key raises KeyError. Check membership, or catch KeyError, before you read it.",clue:"That key was never stored, so a bare lookup crashes. Not this: returns None.; returns 0..",partial:`The matching choice for “Missing city” is:
raises KeyError.`,full:`Missing city
That key was never stored, so a bare lookup crashes.

Answer:
raises KeyError.`}),choices:[{id:"a",text:"raises KeyError.",correct:!0},{id:"b",text:"returns None.",misconceptionId:"dict.key.missing"},{id:"c",text:"returns 0.",misconceptionId:"dict.key.missing"}]},{id:"d12-w4",kind:"predict",conceptIds:["dict.lookup"],title:"Overwrite a key",prompt:"What does this index or slice print? Read every line, then pick the matching output.",estimatedMinutes:1,hintLadder:e({nudge:"A dict answers by key. The key you write must be one that was stored.",clue:"Use the key that was stored, spelling and type included. Not this: 8; KeyError.",partial:`The matching choice for “Overwrite a key” is:
6`,full:`Overwrite a key
Use the key that was stored, spelling and type included.

Answer:
6`}),predict:{code:`temps = {"oslo": 8}
temps["oslo"] = 6
print(temps["oslo"])`,choices:[{id:"a",text:"6",correct:!0},{id:"b",text:"8",misconceptionId:"dict.key.missing"},{id:"c",text:"KeyError",misconceptionId:"dict.key.missing"}]}}],learn:{bigIdea:"A dict maps keys to values. You look up by key, not by position.",plainEnglish:"Travel weather is a table: city name to temperature. temps = {'oslo': 8, 'lisbon': 22} does not have a “first city” at index 0 unless you literally used 0 as a key. temps['lisbon'] follows the lisbon arrow. A missing key crashes with KeyError; temps.get('rome', 'n/a') gives a default instead. Adding temps['nairobi'] = 19 writes a new arrow.",analogy:{setup:"A hostel pigeon-hole wall labeled with city names, not with 1, 2, 3.",mapping:"The label is the key. The postcard in the hole is the value. Asking for a hole with no label is KeyError."},whyItMatters:"Configs, counts, prices, and JSON objects are all dict-shaped.",workedExample:{id:"d12-ex",title:"Weekend forecast",code:`temps = {"oslo": 8, "lisbon": 22}
print(temps["lisbon"])
temps["oslo"] = 6
print(temps.get("rome", "n/a"))`,subgoals:[{lineStart:1,lineEnd:1,label:"two city keys"},{lineStart:2,lineEnd:2,label:"look up by name"},{lineStart:3,lineEnd:4,label:"overwrite oslo; safe-get rome"}],whyItMatters:"get keeps a missing destination from crashing your trip planner.",precomputedOutput:`22
n/a`,precomputedTrace:[{line:1,locals:{temps:"{'oslo': 8, 'lisbon': 22}"},stdout:""},{line:2,locals:{temps:"{'oslo': 8, 'lisbon': 22}"},stdout:`22
`},{line:3,locals:{temps:"{'oslo': 6, 'lisbon': 22}"},stdout:`22
`},{line:4,locals:{temps:"{'oslo': 6, 'lisbon': 22}"},stdout:`22
n/a
`}]}},see:{predict:{id:"d12-pred",kind:"predict",conceptIds:["dict.order.index"],title:"Predict before you run",prompt:"What happens?",estimatedMinutes:2,hintLadder:e({nudge:"A dict is not a list. You look up a key; you do not count a position.",clue:"Apply the lesson idea to “Predict before you run”. Not this: 10, because 0 means the first pair; None.",partial:`The matching choice for “Predict before you run” is:
KeyError`,full:`Predict before you run
A dict is not a list. You look up a key; you do not count a position.

Answer:
KeyError`}),predict:{code:`scores = {"maya": 10}
print(scores[0])`,choices:[{id:"a",text:"KeyError",correct:!0},{id:"b",text:"10, because 0 means the first pair",misconceptionId:"dict.order.index"},{id:"c",text:"None",misconceptionId:"dict.key.missing"}]}},investigate:[{id:"d12-inv",kind:"mcq",conceptIds:["in.vs.eq.loop"],title:"Is tea on the menu?",prompt:"Which check is the usual Python?",estimatedMinutes:2,hintLadder:e({nudge:"Stay on this task only: Is tea on the menu?.",clue:"Apply the lesson idea to “Is tea on the menu?”. Not this: if ('tea' in prices) == True:; if prices[0] == 'tea':.",partial:`The matching choice for “Is tea on the menu?” is:
if 'tea' in prices:`,full:`Is tea on the menu?
Stay on this task only: Is tea on the menu?.

Answer:
if 'tea' in prices:`}),choices:[{id:"a",text:"if 'tea' in prices:",correct:!0},{id:"b",text:"if ('tea' in prices) == True:",misconceptionId:"in.vs.eq.loop"},{id:"c",text:"if prices[0] == 'tea':",misconceptionId:"dict.order.index"}]},{id:"d12-inv2",kind:"trace",conceptIds:["dict.update"],title:"Add a layover",prompt:"Final temps after adding nairobi?",estimatedMinutes:3,hintLadder:e({nudge:"Stay on this task only: Add a layover.",clue:"Apply the lesson idea to “Add a layover”. Final temps after adding nairobi?",partial:"When this trace ends, one binding is: temps = {'oslo': 8, 'nairobi': 19}",full:`Add a layover
Stay on this task only: Add a layover.

Answer:
temps = {'oslo': 8, 'nairobi': 19}`}),trace:{code:`temps = {"oslo": 8}
temps["nairobi"] = 19`,finalLocals:{temps:"{'oslo': 8, 'nairobi': 19}"}}}]},try:[{id:"d12-parsons",kind:"parsons",conceptIds:["dict.lookup"],title:"Print Lisbon, then a default",prompt:"Look up lisbon, then get rome with default n/a.",estimatedMinutes:5,hintLadder:e({nudge:"A dict answers by key. The key you write must be one that was stored.",clue:"Use the key that was stored, spelling and type included. Look up lisbon, then get rome with default n/a.",partial:`A line from this solution:
print(temps["lisbon"])`,full:`Print Lisbon, then a default
Use the key that was stored, spelling and type included.

Answer:
temps = {"lisbon": 22}
print(temps["lisbon"])
print(temps.get("rome", "n/a"))`}),parsons:{blocks:[{id:"p1",text:'temps = {"lisbon": 22}',indent:0},{id:"p2",text:'print(temps["lisbon"])',indent:0},{id:"p3",text:'print(temps.get("rome", "n/a"))',indent:0},{id:"p4",text:"print(temps[0])",indent:0,distractor:!0,misconceptionId:"dict.order.index"},{id:"p5",text:'print(temps["rome"])',indent:0,distractor:!0,misconceptionId:"dict.key.missing"}],solution:["p1","p2","p3"]}},{id:"d12-fix",kind:"fix-bug",conceptIds:["dict.order.index"],title:"The hostel used names, not 0",prompt:"Print the price of tea. The lookup currently treats the dict like a list.",estimatedMinutes:4,starterCode:`prices = {"tea": 3, "oat": 4}
print(prices[0])`,bugDescription:"dict.order.index: integer 0 is not the first pair. Use prices['tea'].",tests:[{id:"t1",expectedStdout:`3
`}],referenceSolution:`prices = {"tea": 3, "oat": 4}
print(prices["tea"])`,hintLadder:e({nudge:"A dict is not a list. You look up a key; you do not count a position.",clue:"Apply the lesson idea to “The hostel used names, not 0”. Print the price of tea. The lookup currently treats the dict like a list.",partial:`A line from this solution:
print(prices["tea"])`,full:`The hostel used names, not 0
A dict is not a list. You look up a key; you do not count a position.

Answer:
prices = {"tea": 3, "oat": 4}
print(prices["tea"])`})},{id:"d12-blank",kind:"blank",conceptIds:["dict.lookup"],title:"From scratch: two cities",prompt:"Make temps with oslo 8 and lisbon 22. Print lisbon's temperature, then print oslo's.",estimatedMinutes:6,fromScratch:!0,starterCode:"",tests:[{id:"t1",expectedStdout:`22
8
`}],referenceSolution:`temps = {"oslo": 8, "lisbon": 22}
print(temps["lisbon"])
print(temps["oslo"])`,hintLadder:e({nudge:"A dict answers by key. The key you write must be one that was stored.",clue:"Use the key that was stored, spelling and type included. Make temps with oslo 8 and lisbon 22. Print lisbon's temperature, then print oslo's.",partial:`A line from this solution:
print(temps["lisbon"])`,full:`From scratch: two cities
Use the key that was stored, spelling and type included.

Answer:
temps = {"oslo": 8, "lisbon": 22}
print(temps["lisbon"])
print(temps["oslo"])`})},{id:"d12-x",kind:"blank",conceptIds:["dict.update"],title:"Transfer: snack prices",prompt:"Budget version: prices tea=3, jam=5. Update jam to 6. Print tea then jam.",estimatedMinutes:5,fromScratch:!0,isTransfer:!0,transferOf:"d12-blank",tests:[{id:"t1",expectedStdout:`3
6
`}],referenceSolution:`prices = {"tea": 3, "jam": 5}
prices["jam"] = 6
print(prices["tea"])
print(prices["jam"])`,hintLadder:e({nudge:"Stay on this task only: Transfer: snack prices.",clue:"Apply the lesson idea to “Transfer: snack prices”. Budget version: prices tea=3, jam=5. Update jam to 6. Print tea then jam.",partial:`A line from this solution:
print(prices["tea"])`,full:`Transfer: snack prices
Stay on this task only: Transfer: snack prices.

Answer:
prices = {"tea": 3, "jam": 5}
prices["jam"] = 6
print(prices["tea"])
print(prices["jam"])`})}],makeItYours:{id:"d12-make",kind:"blank",conceptIds:["dict.lookup"],title:"Your two destinations",prompt:"Make a dict of two places you want to visit mapped to a packing-item string. Print one of the values.",estimatedMinutes:5,fromScratch:!0,contextTag:"travel",tests:[{id:"t1",expectedStdoutContains:[`
`]}],referenceSolution:`kit = {"oslo": "wool", "lisbon": "hat"}
print(kit["oslo"])`,hintLadder:e({nudge:"A dict answers by key. The key you write must be one that was stored.",clue:"Use the key that was stored, spelling and type included. Make a dict of two places you want to visit mapped to a packing-item string. Print one of the values.",partial:`A line from this solution:
print(kit["oslo"])`,full:`Your two destinations
Use the key that was stored, spelling and type included.

Answer:
kit = {"oslo": "wool", "lisbon": "hat"}
print(kit["oslo"])`}),explainBack:{prompt:"Why might scores[0] fail on {'maya': 10}?",keyIdeas:["key","not index","KeyError"]}},recap:{bullets:["Dicts look up by key: table['lisbon'].","Missing keys raise KeyError; .get gives a default.","in checks keys: if 'tea' in prices."],explainBack:{prompt:"When do you want [key] versus .get(key, default)?",keyIdeas:["must exist","optional","KeyError"]},masteryCheck:[{id:"d12-c1",kind:"predict",conceptIds:["dict.lookup"],title:"Predict",prompt:"What does this index or slice print? Choose the output that matches a careful trace.",estimatedMinutes:1,hintLadder:e({nudge:"A dict answers by key. The key you write must be one that was stored.",clue:"Use the key that was stored, spelling and type included. Not this: 1; KeyError.",partial:`The matching choice for “Predict” is:
4`,full:`Predict
Use the key that was stored, spelling and type included.

Answer:
4`}),predict:{code:`bag = {"passport": 1, "socks": 4}
print(bag["socks"])`,choices:[{id:"a",text:"4",correct:!0},{id:"b",text:"1",misconceptionId:"loop.body.print"},{id:"c",text:"KeyError",misconceptionId:"dict.key.missing"}]}},{id:"d12-c2",kind:"mcq",conceptIds:["dict.key.missing"],title:"Safe miss",prompt:"How do you read kiwi from counts without crashing if it is missing?",estimatedMinutes:1,hintLadder:e({nudge:"A missing key raises KeyError. Check membership, or catch KeyError, before you read it.",clue:"That key was never stored, so a bare lookup crashes. Not this: counts['kiwi'] which returns None; counts[0].",partial:`The matching choice for “Safe miss” is:
counts.get('kiwi', 0)`,full:`Safe miss
That key was never stored, so a bare lookup crashes.

Answer:
counts.get('kiwi', 0)`}),choices:[{id:"a",text:"counts.get('kiwi', 0)",correct:!0},{id:"b",text:"counts['kiwi'] which returns None",misconceptionId:"dict.key.missing"},{id:"c",text:"counts[0]",misconceptionId:"dict.order.index"}]},{id:"d12-c3",kind:"blank",conceptIds:["dict.update"],title:"Add Nairobi",prompt:`Start with temps = {"oslo": 8}. Add nairobi as 19. Print temps['nairobi'].`,estimatedMinutes:3,fromScratch:!0,tests:[{id:"t1",expectedStdout:`19
`}],referenceSolution:`temps = {"oslo": 8}
temps["nairobi"] = 19
print(temps["nairobi"])`,hintLadder:e({nudge:"Stay on this task only: Add Nairobi.",clue:`Apply the lesson idea to “Add Nairobi”. Start with temps = {"oslo": 8}. Add nairobi as 19. Print temps['nairobi'].`,partial:`A line from this solution:
print(temps["nairobi"])`,full:`Add Nairobi
Stay on this task only: Add Nairobi.

Answer:
temps = {"oslo": 8}
temps["nairobi"] = 19
print(temps["nairobi"])`})}]},levelUp:[{id:"d12-lu",kind:"blank",conceptIds:["dict.lookup"],title:"Loop the cities",prompt:"temps = {'oslo': 8, 'lisbon': 22}. For each city, print city then a space then the temp, using a for loop over the dict.",estimatedMinutes:10,fromScratch:!0,tests:[{id:"t1",expectedStdoutContains:["oslo","8","lisbon","22"]}],referenceSolution:`temps = {"oslo": 8, "lisbon": 22}
for city in temps:
    print(city, temps[city])`,hintLadder:e({nudge:"A dict answers by key. The key you write must be one that was stored.",clue:"Use the key that was stored, spelling and type included. temps = {'oslo': 8, 'lisbon': 22}. For each city, print city then a space then the temp, using a for loop over the dict.",partial:`A line from this solution:
print(city, temps[city])`,full:`Loop the cities
Use the key that was stored, spelling and type included.

Answer:
temps = {"oslo": 8, "lisbon": 22}
for city in temps:
    print(city, temps[city])`})}],tutor:{simpler:"A dict is labeled cubbies. You open cubby 'lisbon', not cubby number 0. Missing labels scream KeyError unless you .get.",anotherExample:{id:"d12-ex2",title:"Snack cart",code:`prices = {"tea": 3, "bun": 2}
print(prices["tea"])
print(prices.get("jam", 0))`,subgoals:[{lineStart:1,lineEnd:1,label:"two products"},{lineStart:2,lineEnd:3,label:"required key vs optional key"}],whyItMatters:"Same lookup rules, café instead of cities.",precomputedOutput:`3
0`},reviewYesterday:"Lists share objects when you alias. Dicts are objects too — but you find values by key, not by slot."}};export{i as day12};
