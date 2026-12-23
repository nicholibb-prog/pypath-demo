import{l as t}from"./ladder-ceRaOLKc.js";const i={id:18,week:3,kind:"lesson",title:"Modules: math, random, datetime",subtitle:"Borrow a toolbox; don't invent square root",skills:["import","math","random","datetime"],conceptIds:["mod.import","mod.math","mod.random","mod.datetime"],estimatedMinutes:{core:44,levelUp:12},warmup:[{id:"d18-w1",kind:"predict",conceptIds:["str.immutable"],title:"Yesterday",prompt:"What does this code print? Read every line, then pick the matching output.",estimatedMinutes:1,hintLadder:t({nudge:"Stay on this task only: Yesterday.",clue:"Apply the lesson idea to “Yesterday”. Not this: PIE; Pie.",partial:`The matching choice for “Yesterday” is:
pie`,full:`Yesterday
Stay on this task only: Yesterday.

Answer:
pie`}),predict:{code:`s = "pie"
s.upper()
print(s)`,choices:[{id:"a",text:"pie",correct:!0},{id:"b",text:"PIE",misconceptionId:"str.immutable"},{id:"c",text:"Pie",misconceptionId:"str.immutable"}]}},{id:"d18-w2",kind:"mcq",conceptIds:["mod.import"],title:"How to use ceil",prompt:"After import math, which call rounds 2.1 up?",estimatedMinutes:1,hintLadder:t({nudge:"Stay on this task only: How to use ceil.",clue:"Apply the lesson idea to “How to use ceil”. Not this: math.ceil without parentheses; ceil(2.1) with no import.",partial:`The matching choice for “How to use ceil” is:
math.ceil(2.1)`,full:`How to use ceil
Stay on this task only: How to use ceil.

Answer:
math.ceil(2.1)`}),choices:[{id:"a",text:"math.ceil(2.1)",correct:!0},{id:"b",text:"math.ceil  without parentheses",misconceptionId:"func.call.paren"},{id:"c",text:"ceil(2.1) with no import",misconceptionId:"func.call.paren"}]},{id:"d18-w3",kind:"mcq",conceptIds:["int.div"],title:"Still Python 3 division",prompt:"math is for extra tools. What is 5 / 2 in Python 3?",estimatedMinutes:1,hintLadder:t({nudge:"/ always makes a float. // counts how many whole groups fit.",clue:"Use // when you want whole groups, and / when a decimal is right. Not this: 2; 2.0 only if you imported math.",partial:`The matching choice for “Still Python 3 division” is:
2.5`,full:`Still Python 3 division
Use // when you want whole groups, and / when a decimal is right.

Answer:
2.5`}),choices:[{id:"a",text:"2.5",correct:!0},{id:"b",text:"2",misconceptionId:"int.div"},{id:"c",text:"2.0 only if you imported math",misconceptionId:"int.div"}]},{id:"d18-w4",kind:"predict",conceptIds:["mod.math"],title:"sqrt",prompt:"What does this code print? Read every line, then pick the matching output.",estimatedMinutes:1,hintLadder:t({nudge:"Stay on this task only: sqrt.",clue:"Apply the lesson idea to “sqrt”. Not this: 3; 9.",partial:`The matching choice for “sqrt” is:
3.0`,full:`sqrt
Stay on this task only: sqrt.

Answer:
3.0`}),predict:{code:`import math
print(math.sqrt(9))`,choices:[{id:"a",text:"3.0",correct:!0},{id:"b",text:"3",misconceptionId:"func.call.paren"},{id:"c",text:"9",misconceptionId:"func.call.paren"}]}}],learn:{bigIdea:"import loads a toolbox. You call tools with module.function().",plainEnglish:"Python's standard library already knows square roots, dice, and calendar dates. import math then math.ceil(2.1) is 3 — handy when a recipe says 2.1 cups and you only have a 1-cup scoop to fill upward. random.randint(1, 6) is a die; tests will set random.seed so the roll is predictable. datetime.date(2026, 9, 16) is a date object; subtracting two dates gives a timedelta whose .days you can print.",analogy:{setup:"The community kitchen keeps a spice drawer labeled math, a dice cup labeled random, and a wall calendar labeled datetime.",mapping:"import is unlocking the drawer. math.ceil is grabbing one tin. You still have to use it (call it)."},whyItMatters:"You will not rewrite square root. You will import, call, and print.",workedExample:{id:"d18-ex",title:"Scale a batter, roll a die, stamp a date",code:`import math
import random
import datetime
print(math.ceil(2.1))
random.seed(1)
print(random.randint(1, 6))
print(datetime.date(2026, 9, 16))`,subgoals:[{lineStart:1,lineEnd:3,label:"unlock three toolboxes"},{lineStart:4,lineEnd:4,label:"round cups up"},{lineStart:5,lineEnd:6,label:"seeded die roll"},{lineStart:7,lineEnd:7,label:"a calendar date"}],whyItMatters:"seed(1) makes the random line testable instead of a surprise.",precomputedOutput:`3
2
2026-09-16`,precomputedTrace:[{line:4,locals:{},stdout:`3
`},{line:6,locals:{},stdout:`3
2
`},{line:7,locals:{},stdout:`3
2
2026-09-16
`}]}},see:{predict:{id:"d18-pred",kind:"predict",conceptIds:["mod.math"],title:"Predict before you run",prompt:"What does this code print? Read every line, then pick the matching output.",estimatedMinutes:2,hintLadder:t({nudge:"Stay on this task only: Predict before you run.",clue:"Apply the lesson idea to “Predict before you run”. Not this: 3; 2.9.",partial:`The matching choice for “Predict before you run” is:
2`,full:`Predict before you run
Stay on this task only: Predict before you run.

Answer:
2`}),predict:{code:`import math
print(math.floor(2.9))`,choices:[{id:"a",text:"2",correct:!0},{id:"b",text:"3",misconceptionId:"func.print.return"},{id:"c",text:"2.9",misconceptionId:"int.div"}]}},investigate:[{id:"d18-inv",kind:"mcq",conceptIds:["func.call.paren"],title:"pi vs sqrt",prompt:"Which line needs parentheses because it is a call?",estimatedMinutes:2,hintLadder:t({nudge:"Stay on this task only: pi vs sqrt.",clue:"Apply the lesson idea to “pi vs sqrt”. Not this: math.pi is a value, not a call; Both crash without ().",partial:`The matching choice for “pi vs sqrt” is:
math.sqrt(9)`,full:`pi vs sqrt
Stay on this task only: pi vs sqrt.

Answer:
math.sqrt(9)`}),choices:[{id:"a",text:"math.sqrt(9)",correct:!0},{id:"b",text:"math.pi  is a value, not a call",misconceptionId:"func.call.paren"},{id:"c",text:"Both crash without ()",misconceptionId:"func.call.paren"}]}]},try:[{id:"d18-parsons",kind:"parsons",conceptIds:["mod.math"],title:"Ceil the cups",prompt:"Import math and print ceil of 4.2",estimatedMinutes:4,hintLadder:t({nudge:"Stay on this task only: Ceil the cups.",clue:"Apply the lesson idea to “Ceil the cups”. Import math and print ceil of 4.2",partial:`A line from this solution:
print(math.ceil(4.2))`,full:`Ceil the cups
Stay on this task only: Ceil the cups.

Answer:
import math
print(math.ceil(4.2))`}),parsons:{blocks:[{id:"p1",text:"import math",indent:0},{id:"p2",text:"print(math.ceil(4.2))",indent:0},{id:"p3",text:"print(math.ceil)",indent:0,distractor:!0,misconceptionId:"func.call.paren"},{id:"p4",text:"print(ceil(4.2))",indent:0,distractor:!0,misconceptionId:"func.call.paren"}],solution:["p1","p2"]}},{id:"d18-fix",kind:"fix-bug",conceptIds:["func.call.paren"],title:"Forgot to call sqrt",prompt:"Print 5.0, the square root of 25.",estimatedMinutes:4,starterCode:`import math
print(math.sqrt)`,bugDescription:"func.call.paren: math.sqrt is the function. Call math.sqrt(25).",tests:[{id:"t1",expectedStdout:`5.0
`}],referenceSolution:`import math
print(math.sqrt(25))`,hintLadder:t({nudge:"Stay on this task only: Forgot to call sqrt.",clue:"Apply the lesson idea to “Forgot to call sqrt”. Print 5.0, the square root of 25.",partial:`A line from this solution:
print(math.sqrt(25))`,full:`Forgot to call sqrt
Stay on this task only: Forgot to call sqrt.

Answer:
import math
print(math.sqrt(25))`})},{id:"d18-blank",kind:"blank",conceptIds:["mod.datetime"],title:"From scratch: trip length",prompt:"Import datetime. Build start = datetime.date(2026, 9, 16) and finish = datetime.date(2026, 9, 20). Print (finish - start).days",estimatedMinutes:7,fromScratch:!0,starterCode:"",tests:[{id:"t1",expectedStdout:`4
`}],referenceSolution:`import datetime
start = datetime.date(2026, 9, 16)
finish = datetime.date(2026, 9, 20)
print((finish - start).days)`,hintLadder:t({nudge:"Stay on this task only: From scratch: trip length.",clue:"Apply the lesson idea to “From scratch: trip length”. Import datetime. Build start = datetime.date(2026, 9, 16) and finish = datetime.date(2026, 9, 20). Print (finish - start).days",partial:`A line from this solution:
print((finish - start).days)`,full:`From scratch: trip length
Stay on this task only: From scratch: trip length.

Answer:
import datetime
start = datetime.date(2026, 9, 16)
finish = datetime.date(2026, 9, 20)
print((finish - start).days)`})},{id:"d18-x",kind:"blank",conceptIds:["mod.random"],title:"Transfer: seeded die",prompt:"Import random, call random.seed(1), print random.randint(1, 6). (With seed 1 this is a known roll.)",estimatedMinutes:5,fromScratch:!0,isTransfer:!0,transferOf:"d18-blank",tests:[{id:"t1",expectedStdout:`2
`}],referenceSolution:`import random
random.seed(1)
print(random.randint(1, 6))`,hintLadder:t({nudge:"Stay on this task only: Transfer: seeded die.",clue:"Apply the lesson idea to “Transfer: seeded die”. Import random, call random.seed(1), print random.randint(1, 6). (With seed 1 this is a known roll.)",partial:`A line from this solution:
print(random.randint(1, 6))`,full:`Transfer: seeded die
Stay on this task only: Transfer: seeded die.

Answer:
import random
random.seed(1)
print(random.randint(1, 6))`})}],makeItYours:{id:"d18-make",kind:"blank",conceptIds:["mod.math"],title:"Your batch size",prompt:"Import math. Print math.ceil of a decimal number of cups you choose, then print math.pi on the next line.",estimatedMinutes:5,fromScratch:!0,contextTag:"recipes",tests:[{id:"t1",expectedStdoutContains:["3.14"]}],referenceSolution:`import math
print(math.ceil(1.2))
print(math.pi)`,hintLadder:t({nudge:"Stay on this task only: Your batch size.",clue:"Apply the lesson idea to “Your batch size”. Import math. Print math.ceil of a decimal number of cups you choose, then print math.pi on the next line.",partial:`A line from this solution:
print(math.ceil(1.2))`,full:`Your batch size
Stay on this task only: Your batch size.

Answer:
import math
print(math.ceil(1.2))
print(math.pi)`}),explainBack:{prompt:"Why do we write math.ceil(2.1) instead of ceil(2.1) after import math?",keyIdeas:["module","dot","toolbox"]}},recap:{bullets:["import math / random / datetime loads a toolbox.","Call functions with (); values like math.pi have no ().","Seed random when you need a repeatable roll."],explainBack:{prompt:"How do you get the number of days between two datetime.date values?",keyIdeas:["subtract","timedelta","days"]},masteryCheck:[{id:"d18-c1",kind:"predict",conceptIds:["mod.math"],title:"Predict",prompt:"What does this code print? Choose the output that matches a careful trace.",estimatedMinutes:1,hintLadder:t({nudge:"Stay on this task only: Predict.",clue:"Apply the lesson idea to “Predict”. Not this: 2; 1.0.",partial:`The matching choice for “Predict” is:
1`,full:`Predict
Stay on this task only: Predict.

Answer:
1`}),predict:{code:`import math
print(math.ceil(1.0))`,choices:[{id:"a",text:"1",correct:!0},{id:"b",text:"2",misconceptionId:"func.print.return"},{id:"c",text:"1.0",misconceptionId:"int.div"}]}},{id:"d18-c2",kind:"mcq",conceptIds:["mod.random"],title:"Why seed?",prompt:"Why call random.seed(1) in a test?",estimatedMinutes:1,hintLadder:t({nudge:"Stay on this task only: Why seed?.",clue:"Apply the lesson idea to “Why seed?”. Not this: So random becomes math.; Seeds are required or randint crashes..",partial:`The matching choice for “Why seed?” is:
So randint returns a known sequence.`,full:`Why seed?
Stay on this task only: Why seed?.

Answer:
So randint returns a known sequence.`}),choices:[{id:"a",text:"So randint returns a known sequence.",correct:!0},{id:"b",text:"So random becomes math.",misconceptionId:"func.call.paren"},{id:"c",text:"Seeds are required or randint crashes.",misconceptionId:"func.call.paren"}]},{id:"d18-c3",kind:"blank",conceptIds:["mod.math"],title:"floor",prompt:"Import math and print math.floor(9.9)",estimatedMinutes:2,fromScratch:!0,tests:[{id:"t1",expectedStdout:`9
`}],referenceSolution:`import math
print(math.floor(9.9))`,hintLadder:t({nudge:"Stay on this task only: floor.",clue:"Apply the lesson idea to “floor”. Import math and print math.floor(9.9)",partial:`A line from this solution:
print(math.floor(9.9))`,full:`floor
Stay on this task only: floor.

Answer:
import math
print(math.floor(9.9))`})}]},levelUp:[{id:"d18-lu",kind:"blank",conceptIds:["mod.datetime"],title:"Weekday of a concert",prompt:"Print datetime.date(2026, 9, 16).strftime('%A') after importing datetime.",estimatedMinutes:10,fromScratch:!0,tests:[{id:"t1",expectedStdout:`Wednesday
`}],referenceSolution:`import datetime
print(datetime.date(2026, 9, 16).strftime("%A"))`,hintLadder:t({nudge:"Stay on this task only: Weekday of a concert.",clue:"Apply the lesson idea to “Weekday of a concert”. Print datetime.date(2026, 9, 16).strftime('%A') after importing datetime.",partial:`A line from this solution:
print(datetime.date(2026, 9, 16).strftime("%A"))`,full:`Weekday of a concert
Stay on this task only: Weekday of a concert.

Answer:
import datetime
print(datetime.date(2026, 9, 16).strftime("%A"))`})}],tutor:{simpler:"Write import math. Then math.sqrt(9). The word before the dot is the toolbox.",anotherExample:{id:"d18-ex2",title:"Travel pi trivia",code:`import math
print(round(math.pi, 2))`,subgoals:[{lineStart:1,lineEnd:1,label:"import"},{lineStart:2,lineEnd:2,label:"two decimal places"}],whyItMatters:"round is a builtin; pi comes from math.",precomputedOutput:"3.14"},reviewYesterday:"String methods lived on the string: s.strip(). Today tools live on a module: math.ceil."}};export{i as day18};
