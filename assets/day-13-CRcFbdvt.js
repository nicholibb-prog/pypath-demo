import{l as t}from"./ladder-ceRaOLKc.js";const i={id:13,week:2,kind:"project",title:"Project: corner-shop tracker",subtitle:"Loop a cart through a price book",skills:["project","loops-plus-dicts","running-total"],conceptIds:["project.shop","dict.lookup","loop.for"],estimatedMinutes:{core:45,levelUp:15},warmup:[{id:"d13-w1",kind:"predict",conceptIds:["dict.lookup"],title:"Price of tea",prompt:"What does this index or slice print? Read every line, then pick the matching output.",estimatedMinutes:1,hintLadder:t({nudge:"A dict answers by key. The key you write must be one that was stored.",clue:"Use the key that was stored, spelling and type included. Not this: 3; KeyError.",partial:`The matching choice for “Price of tea” is:
4`,full:`Price of tea
Use the key that was stored, spelling and type included.

Answer:
4`}),predict:{code:`prices = {"tea": 3, "oat": 4}
print(prices["oat"])`,choices:[{id:"a",text:"4",correct:!0},{id:"b",text:"3",misconceptionId:"dict.key.missing"},{id:"c",text:"KeyError",misconceptionId:"dict.key.missing"}]}},{id:"d13-w2",kind:"mcq",conceptIds:["loop.for"],title:"Why a loop here?",prompt:"A cart is ['tea', 'tea', 'oat']. Why loop instead of adding by hand?",estimatedMinutes:1,hintLadder:t({nudge:"A for loop visits each value once. Indented lines repeat; lines under the loop run after it.",clue:"Apply the lesson idea to “Why a loop here?”. Not this: Dicts cannot be read without a for loop.; range(cart) is required to include the last item..",partial:`The matching choice for “Why a loop here?” is:
The same lookup-and-add step repeats once per item.`,full:`Why a loop here?
A for loop visits each value once. Indented lines repeat; lines under the loop run after it.

Answer:
The same lookup-and-add step repeats once per item.`}),choices:[{id:"a",text:"The same lookup-and-add step repeats once per item.",correct:!0},{id:"b",text:"Dicts cannot be read without a for loop.",misconceptionId:"dict.order.index"},{id:"c",text:"range(cart) is required to include the last item.",misconceptionId:"range.inclusive"}]},{id:"d13-w3",kind:"mcq",conceptIds:["dict.order.index"],title:"Not slot zero",prompt:"Inside the loop, how do you get the price of item?",estimatedMinutes:1,hintLadder:t({nudge:"A dict is not a list. You look up a key; you do not count a position.",clue:"Apply the lesson idea to “Not slot zero”. Not this: prices[0]; item[prices].",partial:`The matching choice for “Not slot zero” is:
prices[item]`,full:`Not slot zero
A dict is not a list. You look up a key; you do not count a position.

Answer:
prices[item]`}),choices:[{id:"a",text:"prices[item]",correct:!0},{id:"b",text:"prices[0]",misconceptionId:"dict.order.index"},{id:"c",text:"item[prices]",misconceptionId:"dict.order.index"}]}],learn:{bigIdea:"A small project is just last week's tools in one story: list + dict + loop + total.",plainEnglish:"You run a corner shop. prices maps each product name to an integer cost. cart lists what someone grabbed, repeats allowed. Walk the cart with for, add prices[item] into total starting at 0, then print the total. That is the whole tracker. A quiz game is the same shape with questions instead of groceries — we will offer that as a level-up.",analogy:{setup:"A paper till: left column is the price book, right column is the basket, you add as you scan.",mapping:"Price book is the dict. Basket is the list. Scanning is the for loop. The running ink total is total."},whyItMatters:"Tomorrow's checkpoint will ask you to write a loop+list+dict program under a little pressure.",workedExample:{id:"d13-ex",title:"Two teas and oats",code:`prices = {"tea": 3, "oat": 4}
cart = ["tea", "tea", "oat"]
total = 0
for item in cart:
    total = total + prices[item]
print(total)`,subgoals:[{lineStart:1,lineEnd:2,label:"price book and basket"},{lineStart:3,lineEnd:5,label:"scan each item into total"},{lineStart:6,lineEnd:6,label:"show the till total"}],whyItMatters:"3 + 3 + 4 is 10. Repeats in the cart are two separate scans.",precomputedOutput:"10",precomputedTrace:[{line:1,locals:{prices:"{'tea': 3, 'oat': 4}"},stdout:""},{line:2,locals:{prices:"{'tea': 3, 'oat': 4}",cart:"['tea', 'tea', 'oat']"},stdout:""},{line:3,locals:{prices:"{'tea': 3, 'oat': 4}",cart:"['tea', 'tea', 'oat']",total:"0"},stdout:""},{line:4,locals:{prices:"{'tea': 3, 'oat': 4}",cart:"['tea', 'tea', 'oat']",total:"0",item:"'tea'"},stdout:""},{line:5,locals:{prices:"{'tea': 3, 'oat': 4}",cart:"['tea', 'tea', 'oat']",total:"3",item:"'tea'"},stdout:""},{line:5,locals:{prices:"{'tea': 3, 'oat': 4}",cart:"['tea', 'tea', 'oat']",total:"10",item:"'oat'"},stdout:""},{line:6,locals:{prices:"{'tea': 3, 'oat': 4}",cart:"['tea', 'tea', 'oat']",total:"10",item:"'oat'"},stdout:`10
`}]}},see:{predict:{id:"d13-pred",kind:"predict",conceptIds:["project.shop"],title:"Predict before you run",prompt:"What total prints?",estimatedMinutes:2,hintLadder:t({nudge:"Stay on this task only: Predict before you run.",clue:"Apply the lesson idea to “Predict before you run”. Not this: 5; jamtea.",partial:`The matching choice for “Predict before you run” is:
8`,full:`Predict before you run
Stay on this task only: Predict before you run.

Answer:
8`}),predict:{code:`prices = {"jam": 5, "tea": 3}
cart = ["jam", "tea"]
total = 0
for item in cart:
    total = total + prices[item]
print(total)`,choices:[{id:"a",text:"8",correct:!0},{id:"b",text:"5",misconceptionId:"dict.key.missing"},{id:"c",text:"jamtea",misconceptionId:"print.sep.concat"}]}},investigate:[{id:"d13-inv",kind:"mcq",conceptIds:["dict.key.missing"],title:"Unknown SKU",prompt:"If cart contains 'kiwi' and prices has no kiwi key, the lookup prices[item]…",estimatedMinutes:2,hintLadder:t({nudge:"A missing key raises KeyError. Check membership, or catch KeyError, before you read it.",clue:"That key was never stored, so a bare lookup crashes. Not this: adds None, total unchanged.; adds 0 automatically..",partial:`The matching choice for “Unknown SKU” is:
raises KeyError.`,full:`Unknown SKU
That key was never stored, so a bare lookup crashes.

Answer:
raises KeyError.`}),choices:[{id:"a",text:"raises KeyError.",correct:!0},{id:"b",text:"adds None, total unchanged.",misconceptionId:"dict.key.missing"},{id:"c",text:"adds 0 automatically.",misconceptionId:"dict.key.missing"}]}]},try:[{id:"d13-parsons",kind:"parsons",conceptIds:["project.shop"],title:"Assemble the till",prompt:"Build the running-total tracker for this cart.",estimatedMinutes:6,hintLadder:t({nudge:"Stay on this task only: Assemble the till.",clue:"Apply the lesson idea to “Assemble the till”. Build the running-total tracker for this cart.",partial:`A line from this solution:
print(total)`,full:`Assemble the till
Stay on this task only: Assemble the till.

Answer:
prices = {"tea": 3, "bun": 2}
cart = ["tea", "bun", "tea"]
total = 0
for item in cart:
    total = total + prices[item]
print(total)`}),parsons:{blocks:[{id:"p1",text:'prices = {"tea": 3, "bun": 2}',indent:0},{id:"p2",text:'cart = ["tea", "bun", "tea"]',indent:0},{id:"p3",text:"total = 0",indent:0},{id:"p4",text:"for item in cart:",indent:0},{id:"p5",text:"total = total + prices[item]",indent:1},{id:"p6",text:"print(total)",indent:0},{id:"p7",text:"total = total + prices[0]",indent:1,distractor:!0,misconceptionId:"dict.order.index"},{id:"p8",text:"print(total)",indent:1,distractor:!0,misconceptionId:"loop.body.print"}],solution:["p1","p2","p3","p4","p5","p6"]}},{id:"d13-fix",kind:"fix-bug",conceptIds:["loop.body.print"],title:"The till prints too often",prompt:"Print the total once after scanning. It currently prints inside the loop.",estimatedMinutes:5,starterCode:`prices = {"tea": 3, "oat": 4}
cart = ["tea", "oat"]
total = 0
for item in cart:
    total = total + prices[item]
    print(total)`,bugDescription:"loop.body.print: the final print must align with for, not sit inside the body.",tests:[{id:"t1",expectedStdout:`7
`}],referenceSolution:`prices = {"tea": 3, "oat": 4}
cart = ["tea", "oat"]
total = 0
for item in cart:
    total = total + prices[item]
print(total)`,hintLadder:t({nudge:"Every indented line under the loop repeats. A print lined up with for runs once.",clue:"Apply the lesson idea to “The till prints too often”. Print the total once after scanning. It currently prints inside the loop.",partial:`A line from this solution:
print(total)`,full:`The till prints too often
Every indented line under the loop repeats. A print lined up with for runs once.

Answer:
prices = {"tea": 3, "oat": 4}
cart = ["tea", "oat"]
total = 0
for item in cart:
    total = total + prices[item]
print(total)`})},{id:"d13-blank",kind:"blank",conceptIds:["project.shop"],title:"Build the tracker",prompt:"prices: mug=8, tea=3, oat=4. cart: mug, tea, tea. Loop to total. Print only the integer total (15).",estimatedMinutes:10,fromScratch:!0,starterCode:"",tests:[{id:"t1",expectedStdout:`15
`}],referenceSolution:`prices = {"mug": 8, "tea": 3, "oat": 4}
cart = ["mug", "tea", "tea"]
total = 0
for item in cart:
    total = total + prices[item]
print(total)`,hintLadder:t({nudge:"Stay on this task only: Build the tracker.",clue:"Apply the lesson idea to “Build the tracker”. prices: mug=8, tea=3, oat=4. cart: mug, tea, tea. Loop to total. Print only the integer total (15).",partial:`A line from this solution:
print(total)`,full:`Build the tracker
Stay on this task only: Build the tracker.

Answer:
prices = {"mug": 8, "tea": 3, "oat": 4}
cart = ["mug", "tea", "tea"]
total = 0
for item in cart:
    total = total + prices[item]
print(total)`})},{id:"d13-x",kind:"blank",conceptIds:["project.shop"],title:"Transfer: market fruit",prompt:"prices pear=2, fig=5. cart: pear, fig, pear, pear. Print the total.",estimatedMinutes:6,fromScratch:!0,isTransfer:!0,transferOf:"d13-blank",tests:[{id:"t1",expectedStdout:`11
`}],referenceSolution:`prices = {"pear": 2, "fig": 5}
cart = ["pear", "fig", "pear", "pear"]
total = 0
for item in cart:
    total = total + prices[item]
print(total)`,hintLadder:t({nudge:"Stay on this task only: Transfer: market fruit.",clue:"Apply the lesson idea to “Transfer: market fruit”. prices pear=2, fig=5. cart: pear, fig, pear, pear. Print the total.",partial:`A line from this solution:
print(total)`,full:`Transfer: market fruit
Stay on this task only: Transfer: market fruit.

Answer:
prices = {"pear": 2, "fig": 5}
cart = ["pear", "fig", "pear", "pear"]
total = 0
for item in cart:
    total = total + prices[item]
print(total)`})}],makeItYours:{id:"d13-make",kind:"blank",conceptIds:["project.shop"],title:"Stock your own shop",prompt:"Invent two products with integer prices and a cart of at least two items. Print the total as a number. (Tests only check that a digit appears.)",estimatedMinutes:8,fromScratch:!0,contextTag:"budgeting",tests:[{id:"t1",expectedStdoutContains:[`
`]}],referenceSolution:`prices = {"nori": 2, "rice": 10}
cart = ["nori", "rice"]
total = 0
for item in cart:
    total = total + prices[item]
print(total)`,hintLadder:t({nudge:"Stay on this task only: Stock your own shop.",clue:"Apply the lesson idea to “Stock your own shop”. Invent two products with integer prices and a cart of at least two items. Print the total as a number. (Tests only check that a digit…",partial:`A line from this solution:
print(total)`,full:`Stock your own shop
Stay on this task only: Stock your own shop.

Answer:
prices = {"nori": 2, "rice": 10}
cart = ["nori", "rice"]
total = 0
for item in cart:
    total = total + prices[item]
print(total)`}),explainBack:{prompt:"Where does the running total live, and when do you print it?",keyIdeas:["before loop","add","after"]}},recap:{bullets:["Price book = dict, cart = list, scan = for.","Start total at 0; add inside; print after.","A missing product key is a KeyError, not a silent 0."],explainBack:{prompt:"Walk through totaling ['tea', 'tea'] with tea costing 3.",keyIdeas:["0","3","6"]},masteryCheck:[{id:"d13-c1",kind:"predict",conceptIds:["project.shop"],title:"Predict",prompt:"What total does this snippet print?",estimatedMinutes:1,hintLadder:t({nudge:"Stay on this task only: Predict.",clue:"Apply the lesson idea to “Predict”. Not this: 2; 0.",partial:`The matching choice for “Predict” is:
6`,full:`Predict
Stay on this task only: Predict.

Answer:
6`}),predict:{code:`prices = {"bun": 2}
cart = ["bun", "bun", "bun"]
total = 0
for item in cart:
    total = total + prices[item]
print(total)`,choices:[{id:"a",text:"6",correct:!0},{id:"b",text:"2",misconceptionId:"func.print.return"},{id:"c",text:"0",misconceptionId:"func.print.return"}]}},{id:"d13-c2",kind:"mcq",conceptIds:["list.alias"],title:"Aliasing the cart",prompt:"scan = cart; scan.append('tea') — does cart gain tea?",estimatedMinutes:1,hintLadder:t({nudge:"b = a is a second name for the same list. Use .copy() when the copy must stay independent.",clue:"Assignment shares the list. .copy() makes an independent list. Not this: No, append copies.; Only if tea is already a key..",partial:`The matching choice for “Aliasing the cart” is:
Yes, same list object.`,full:`Aliasing the cart
Assignment shares the list. .copy() makes an independent list.

Answer:
Yes, same list object.`}),choices:[{id:"a",text:"Yes, same list object.",correct:!0},{id:"b",text:"No, append copies.",misconceptionId:"list.alias"},{id:"c",text:"Only if tea is already a key.",misconceptionId:"list.alias"}]},{id:"d13-c3",kind:"blank",conceptIds:["project.shop"],title:"One-item till",prompt:"prices jam=5. cart = ['jam']. Print the total.",estimatedMinutes:3,fromScratch:!0,tests:[{id:"t1",expectedStdout:`5
`}],referenceSolution:`prices = {"jam": 5}
cart = ["jam"]
total = 0
for item in cart:
    total = total + prices[item]
print(total)`,hintLadder:t({nudge:"Stay on this task only: One-item till.",clue:"Apply the lesson idea to “One-item till”. prices jam=5. cart = ['jam']. Print the total.",partial:`A line from this solution:
print(total)`,full:`One-item till
Stay on this task only: One-item till.

Answer:
prices = {"jam": 5}
cart = ["jam"]
total = 0
for item in cart:
    total = total + prices[item]
print(total)`})}]},levelUp:[{id:"d13-lu",kind:"blank",conceptIds:["project.quiz"],title:"Optional: two-question quiz",prompt:"Ask two questions with input(). First correct answer is Tokyo (capital of Japan). Second is 4 (2+2). Print the integer score 0, 1, or 2 as the only output after the questions (do not echo prompts).",estimatedMinutes:12,fromScratch:!0,tests:[{id:"t1",stdin:`Tokyo
4
`,expectedStdout:`2
`},{id:"t2",stdin:`Osaka
4
`,expectedStdout:`1
`},{id:"t3",stdin:`Tokyo
5
`,expectedStdout:`1
`}],referenceSolution:`score = 0
a = input()
if a == "Tokyo":
    score = score + 1
b = input()
if b == "4":
    score = score + 1
print(score)`,hintLadder:t({nudge:"input() always returns text. Compare the second answer to the string '4'.",clue:"Start score at 0. Add 1 for each match. Print once at the end.",partial:`score = 0
a = input()
if a == "Tokyo":
    score = score + 1`,full:`score = 0
a = input()
if a == "Tokyo":
    score = score + 1
b = input()
if b == "4":
    score = score + 1
print(score)`})}],tutor:{simpler:"Write the prices, write the cart, set total to 0, loop, add, print. That is the shop.",anotherExample:{id:"d13-ex2",title:"Sports concession",code:`prices = {"water": 2, "pretzel": 5}
cart = ["pretzel", "water"]
total = 0
for item in cart:
    total = total + prices[item]
print(total)`,subgoals:[{lineStart:1,lineEnd:2,label:"stadium prices and order"},{lineStart:3,lineEnd:6,label:"scan and print 7"}],whyItMatters:"Same till, ballpark snacks instead of groceries.",precomputedOutput:"7"},reviewYesterday:"Dicts look up by key. Today those lookups live inside a loop that is your whole mini-app."}};export{i as day13};
