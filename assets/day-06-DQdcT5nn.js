import{l as e}from"./ladder-ceRaOLKc.js";const n={id:6,week:1,kind:"project",title:"Project: a tiny adventure",subtitle:"Mad Libs, then a fork in the trail",skills:["project","input","variables","conditionals","print"],conceptIds:["project.story","if.else","input.str"],estimatedMinutes:{core:45,levelUp:12},warmup:[{id:"d6-w1",kind:"predict",conceptIds:["if.else"],title:"Yesterday's fork",prompt:"What does this code print? Read every line, then pick the matching output.",estimatedMinutes:1,hintLadder:e({nudge:"if chooses one indented path. == compares; = stores.",clue:"Apply the lesson idea to “Yesterday's fork”. Not this: cave; garden cave.",partial:`The matching choice for “Yesterday's fork” is:
garden`,full:`Yesterday's fork
if chooses one indented path. == compares; = stores.

Answer:
garden`}),predict:{code:`door = "left"
if door == "left":
    print("garden")
else:
    print("cave")`,choices:[{id:"a",text:"garden",correct:!0},{id:"b",text:"cave",misconceptionId:"assign.eq"},{id:"c",text:`garden
cave`,misconceptionId:"assign.eq"}]}},{id:"d6-w2",kind:"mcq",conceptIds:["input.str"],title:"A name is text",prompt:"hero = input() — if the player types 7, what is hero?",estimatedMinutes:1,hintLadder:e({nudge:"input() always hands you text. int() is what turns that text into a number.",clue:"Keep the text as text until you actually need a number, then wrap it in int(). Not this: The integer 7, because it looks numeric.; True.",partial:`The matching choice for “A name is text” is:
The string '7'. You only int() if you need math.`,full:`A name is text
Keep the text as text until you actually need a number, then wrap it in int().

Answer:
The string '7'. You only int() if you need math.`}),choices:[{id:"a",text:"The string '7'. You only int() if you need math.",correct:!0},{id:"b",text:"The integer 7, because it looks numeric.",misconceptionId:"input.str"},{id:"c",text:"True",misconceptionId:"bool.truthy"}]},{id:"d6-w3",kind:"mcq",conceptIds:["assign.eq"],title:"The fork question",prompt:"To ask whether choice is the word left, you write…",estimatedMinutes:1,hintLadder:e({nudge:"One = stores a value. Two == asks whether two values match.",clue:'Apply the lesson idea to “The fork question”. Not this: if choice = "left":; if choice == left: without quotes.',partial:`The matching choice for “The fork question” is:
if choice == "left":`,full:`The fork question
One = stores a value. Two == asks whether two values match.

Answer:
if choice == "left":`}),choices:[{id:"a",text:'if choice == "left":',correct:!0},{id:"b",text:'if choice = "left":',misconceptionId:"assign.eq"},{id:"c",text:"if choice == left: without quotes",misconceptionId:"assign.eq"}]}],learn:{bigIdea:"A small project is last week's tools in one story: print, names, input, and one if/else.",plainEnglish:"Today you build a story machine. First milestone is Mad Libs: read a couple of words, store them, print a sentence that uses those names. Second milestone adds a fork: the reader types left or anything else, and only one ending prints. That is a choose-your-own-adventure with a single junction. You already know every piece. The project is putting them in order — and not converting a hero's name with int(), and not writing = inside if. Tomorrow's checkpoint will ask for the same mix under a light clock.",analogy:{setup:"A campfire: you collect two shouted words, tell a postcard, then let the group vote on the path.",mapping:"Shouted words are input(). The postcard is print with those names. The vote is if/else. The two endings are the indented bodies."},whyItMatters:"This is the first program that feels like a thing you could show a friend. The checkpoint tomorrow is the same tools, stricter tests.",workedExample:{id:"d6-ex",title:"Postcard, then a fork",code:`hero = "Maya"
print("Hello", hero)
door = "left"
if door == "left":
    print("a garden")
else:
    print("a cave")`,subgoals:[{lineStart:1,lineEnd:2,label:"remember a name and greet"},{lineStart:3,lineEnd:3,label:"stand-in for a typed choice"},{lineStart:4,lineEnd:7,label:"only one ending prints"}],whyItMatters:"Swap the quoted Maya and left for input() and you have the project. The else path exists even when it does not run.",precomputedOutput:`Hello Maya
a garden`,precomputedTrace:[{line:1,locals:{hero:"'Maya'"},stdout:""},{line:2,locals:{hero:"'Maya'"},stdout:`Hello Maya
`},{line:3,locals:{hero:"'Maya'",door:"'left'"},stdout:`Hello Maya
`},{line:4,locals:{hero:"'Maya'",door:"'left'"},stdout:`Hello Maya
`},{line:5,locals:{hero:"'Maya'",door:"'left'"},stdout:`Hello Maya
a garden
`}]}},see:{predict:{id:"d6-pred",kind:"predict",conceptIds:["project.story"],title:"Predict before you run",prompt:"The player typed right. What prints?",estimatedMinutes:2,hintLadder:e({nudge:"Read input into a name, then print or branch using that name.",clue:"Apply the lesson idea to “Predict before you run”. Not this: You reach the hall a garden; a garden a cave.",partial:`The matching choice for “Predict before you run” is:
You reach the hall
a cave`,full:`Predict before you run
Read input into a name, then print or branch using that name.

Answer:
You reach the hall
a cave`}),predict:{code:`print("You reach the hall")
door = "right"
if door == "left":
    print("a garden")
else:
    print("a cave")`,choices:[{id:"a",text:`You reach the hall
a cave`,correct:!0},{id:"b",text:`You reach the hall
a garden`,misconceptionId:"assign.eq"},{id:"c",text:`a garden
a cave`,misconceptionId:"assign.eq"}]}},investigate:[{id:"d6-inv",kind:"mcq",conceptIds:["indent.decor"],title:"Which line is the ending?",prompt:'If print("a cave") is lined up with if, not indented…',estimatedMinutes:2,hintLadder:e({nudge:"The body under if, for, while, or def must be indented together.",clue:"Apply the lesson idea to “Which line is the ending?”. Not this: indentation is only cosmetic, so nothing changes.; Python sorts the endings alphabetically..",partial:`The matching choice for “Which line is the ending?” is:
it always runs, even on the garden path.`,full:`Which line is the ending?
The body under if, for, while, or def must be indented together.

Answer:
it always runs, even on the garden path.`}),choices:[{id:"a",text:"it always runs, even on the garden path.",correct:!0},{id:"b",text:"indentation is only cosmetic, so nothing changes.",misconceptionId:"indent.decor"},{id:"c",text:"Python sorts the endings alphabetically.",misconceptionId:"indent.decor"}]}]},try:[{id:"d6-parsons",kind:"parsons",conceptIds:["project.story"],title:"Milestone 1: Mad Libs postcard",prompt:"Assemble a two-input postcard: read adj then noun (no prompts), then print A, the adjective, the noun. Do not int() a word.",estimatedMinutes:5,hintLadder:e({nudge:"Read input into a name, then print or branch using that name.",clue:"Apply the lesson idea to “Milestone 1: Mad Libs postcard”. Assemble a two-input postcard: read adj then noun (no prompts), then print A, the adjective, the noun. Do not int() a word.",partial:`A line from this solution:
print("A", adj, noun)`,full:`Milestone 1: Mad Libs postcard
Read input into a name, then print or branch using that name.

Answer:
adj = input()
noun = input()
print("A", adj, noun)`}),parsons:{blocks:[{id:"p1",text:"adj = input()",indent:0},{id:"p2",text:"noun = input()",indent:0},{id:"p3",text:'print("A", adj, noun)',indent:0},{id:"p4",text:"noun = int(input())",indent:0,distractor:!0,misconceptionId:"input.str"},{id:"p5",text:"print(A, adj, noun)",indent:0,distractor:!0,misconceptionId:"quote.mix"}],solution:["p1","p2","p3"]}},{id:"d6-fix",kind:"fix-bug",conceptIds:["assign.eq"],title:"Milestone 2: the fork will not parse",prompt:"Read one choice (no prompt). If it equals left print garden, else print cave. Tests type left, then right. One = is sitting where == belongs.",estimatedMinutes:4,starterCode:`choice = input()
if choice = "left":
    print("garden")
else:
    print("cave")`,bugDescription:"assign.eq: if needs ==, not assignment =.",tests:[{id:"t1",stdin:`left
`,expectedStdout:`garden
`},{id:"t2",stdin:`right
`,expectedStdout:`cave
`,hide:!0}],referenceSolution:`choice = input()
if choice == "left":
    print("garden")
else:
    print("cave")`,hintLadder:e({nudge:"One = stores a value. Two == asks whether two values match.",clue:"Apply the lesson idea to “Milestone 2: the fork will not parse”. Read one choice (no prompt). If it equals left print garden, else print cave. Tests type left, then right. One = is sitting where ==…",partial:`A line from this solution:
if choice == "left":`,full:`Milestone 2: the fork will not parse
One = stores a value. Two == asks whether two values match.

Answer:
choice = input()
if choice == "left":
    print("garden")
else:
    print("cave")`})},{id:"d6-blank",kind:"blank",conceptIds:["project.story"],title:"Milestone 3: hall then fork",prompt:"From scratch, no prompt text. Read a place, print exactly You reach the <place> using print with a comma. Read a choice. If choice is left print a garden, else print a cave. Tests: bridge then left; bridge then right.",estimatedMinutes:8,fromScratch:!0,starterCode:"",contextTag:"stories",tests:[{id:"t1",stdin:`bridge
left
`,expectedStdout:`You reach the bridge
a garden
`},{id:"t2",stdin:`bridge
right
`,expectedStdout:`You reach the bridge
a cave
`,hide:!0}],referenceSolution:`place = input()
print("You reach the", place)
choice = input()
if choice == "left":
    print("a garden")
else:
    print("a cave")`,hintLadder:e({nudge:"Read input into a name, then print or branch using that name.",clue:"Apply the lesson idea to “Milestone 3: hall then fork”. From scratch, no prompt text. Read a place, print exactly You reach the <place> using print with a comma. Read a choice. If choice is left…",partial:`A line from this solution:
print("You reach the", place)`,full:`Milestone 3: hall then fork
Read input into a name, then print or branch using that name.

Answer:
place = input()
print("You reach the", place)
choice = input()
if choice == "left":
    print("a garden")
else:
    print("a cave")`})},{id:"d6-x",kind:"blank",conceptIds:["project.story"],title:"Transfer: locker room fork",prompt:"Same shape, sports story. Read a sport, print Today we play <sport>. Read a choice. If choice is home print stay, else print travel.",estimatedMinutes:6,fromScratch:!0,isTransfer:!0,transferOf:"d6-blank",contextTag:"sports",tests:[{id:"t1",stdin:`rowing
home
`,expectedStdout:`Today we play rowing
stay
`},{id:"t2",stdin:`rowing
away
`,expectedStdout:`Today we play rowing
travel
`,hide:!0}],referenceSolution:`sport = input()
print("Today we play", sport)
choice = input()
if choice == "home":
    print("stay")
else:
    print("travel")`,hintLadder:e({nudge:"Read input into a name, then print or branch using that name.",clue:"Apply the lesson idea to “Transfer: locker room fork”. Same shape, sports story. Read a sport, print Today we play <sport>. Read a choice. If choice is home print stay, else print travel.",partial:`A line from this solution:
print("Today we play", sport)`,full:`Transfer: locker room fork
Read input into a name, then print or branch using that name.

Answer:
sport = input()
print("Today we play", sport)
choice = input()
if choice == "home":
    print("stay")
else:
    print("travel")`})}],makeItYours:{id:"d6-make",kind:"blank",conceptIds:["project.story"],title:"Final milestone: your scene",prompt:"Invent a two-input story: read a word, print a sentence that uses it, read a choice, branch with if/else so two endings exist. Tests type forest then left. At least two lines of output.",estimatedMinutes:6,fromScratch:!0,contextTag:"personal",tests:[{id:"t1",stdin:`forest
left
`,expectedStdoutContains:[`
`]}],referenceSolution:`place = input()
print("You enter the", place)
choice = input()
if choice == "left":
    print("moss")
else:
    print("stone")`,hintLadder:e({nudge:"Read input into a name, then print or branch using that name.",clue:"Apply the lesson idea to “Final milestone: your scene”. Invent a two-input story: read a word, print a sentence that uses it, read a choice, branch with if/else so two endings exist. Tests type…",partial:`A line from this solution:
print("You enter the", place)`,full:`Final milestone: your scene
Read input into a name, then print or branch using that name.

Answer:
place = input()
print("You enter the", place)
choice = input()
if choice == "left":
    print("moss")
else:
    print("stone")`}),explainBack:{prompt:"Which parts of your program print, remember, ask, and choose?",keyIdeas:["print","input","if"]}},recap:{bullets:["Mad Libs: input words, store names, print them back.","Adventure: one == question, two indented endings.","Do not int() a name. Do not use = inside if.","Order in the file is the order the story happens."],explainBack:{prompt:"Walk through what happens when the player types left versus right.",keyIdeas:["compare","one path","else"]},masteryCheck:[{id:"d6-c1",kind:"predict",conceptIds:["project.story"],title:"Predict the postcard",prompt:"What does this code print? Read every line, then pick the matching output.",estimatedMinutes:1,hintLadder:e({nudge:"Read input into a name, then print or branch using that name.",clue:"Apply the lesson idea to “Predict the postcard”. Not this: Abravefox; brave fox.",partial:`The matching choice for “Predict the postcard” is:
A brave fox`,full:`Predict the postcard
Read input into a name, then print or branch using that name.

Answer:
A brave fox`}),predict:{code:`adj = "brave"
noun = "fox"
print("A", adj, noun)`,choices:[{id:"a",text:"A brave fox",correct:!0},{id:"b",text:"Abravefox",misconceptionId:"print.sep.concat"},{id:"c",text:"brave fox",misconceptionId:"print.sep.concat"}]}},{id:"d6-c2",kind:"mcq",conceptIds:["assign.eq"],title:"Still = vs ==",prompt:"The adventure fork must use…",estimatedMinutes:1,hintLadder:e({nudge:"One = stores a value. Two == asks whether two values match.",clue:"Apply the lesson idea to “Still = vs ==”. Not this: = inside if.; no colon after if..",partial:`The matching choice for “Still = vs ==” is:
== inside if.`,full:`Still = vs ==
One = stores a value. Two == asks whether two values match.

Answer:
== inside if.`}),choices:[{id:"a",text:"== inside if.",correct:!0},{id:"b",text:"= inside if.",misconceptionId:"assign.eq"},{id:"c",text:"no colon after if.",misconceptionId:"empty.body.pass"}]},{id:"d6-c3",kind:"blank",conceptIds:["if.else"],title:"Tiny ending",prompt:'choice = "left". If it equals left print moss, else print stone.',estimatedMinutes:3,fromScratch:!0,tests:[{id:"t1",expectedStdout:`moss
`}],referenceSolution:`choice = "left"
if choice == "left":
    print("moss")
else:
    print("stone")`,hintLadder:e({nudge:"if chooses one indented path. == compares; = stores.",clue:'Apply the lesson idea to “Tiny ending”. choice = "left". If it equals left print moss, else print stone.',partial:`A line from this solution:
print("moss")`,full:`Tiny ending
if chooses one indented path. == compares; = stores.

Answer:
choice = "left"
if choice == "left":
    print("moss")
else:
    print("stone")`})}]},levelUp:[{id:"d6-lu",kind:"blank",conceptIds:["project.story","convert.int"],title:"Optional: numbered doors",prompt:"Read a name (text) then a door number. Convert only the number with int(). If the number is 1 print go, else print wait. Then print the name on its own line. Tests type Dev then 1.",estimatedMinutes:10,fromScratch:!0,tests:[{id:"t1",stdin:`Dev
1
`,expectedStdout:`go
Dev
`},{id:"t2",stdin:`Dev
2
`,expectedStdout:`wait
Dev
`,hide:!0}],referenceSolution:`name = input()
door = int(input())
if door == 1:
    print("go")
else:
    print("wait")
print(name)`,hintLadder:e({nudge:"The name stays a string. Only the door becomes an int.",clue:"name = input() then door = int(input()). Compare door with == 1.",partial:`name = input()
door = int(input())
if door == 1:
    print("go")`,full:`name = input()
door = int(input())
if door == 1:
    print("go")
else:
    print("wait")
print(name)`})}],tutor:{simpler:"Ask for a word, print it in a sentence. Ask for a choice. If it equals one word, print ending A, otherwise ending B.",anotherExample:{id:"d6-ex2",title:"Kitchen Mad Libs",code:`spice = "cumin"
print("Tonight we cook with", spice)
if spice == "cumin":
    print("dal")
else:
    print("soup")`,subgoals:[{lineStart:1,lineEnd:2,label:"postcard line"},{lineStart:3,lineEnd:6,label:"recipe fork"}],whyItMatters:"Same project shape, dinner instead of a trail.",precomputedOutput:`Tonight we cook with cumin
dal`},reviewYesterday:"if/else picked a hallway. Today the reader types the hallway name."}};export{n as day06};
