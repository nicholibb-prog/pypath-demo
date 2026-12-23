import{l as t}from"./ladder-ceRaOLKc.js";const i={id:10,week:2,kind:"lesson",title:"Lists, indexes, slices",subtitle:"Pick ingredients by position",skills:["lists","indexing","slicing"],conceptIds:["list.index","list.slice"],estimatedMinutes:{core:44,levelUp:12},warmup:[{id:"d10-w1",kind:"predict",conceptIds:["loop.while"],title:"Yesterday",prompt:"What does this while loop print? Read every line, then pick the matching output.",estimatedMinutes:1,hintLadder:t({nudge:"The body runs only while the test is still true. Watch the line that updates the test.",clue:"Include a line only if the condition is still true when that print runs. Not this: 2 1 0; forever.",partial:`The matching choice for “Yesterday” is:
2
1`,full:`Yesterday
Include a line only if the condition is still true when that print runs.

Answer:
2
1`}),predict:{code:`n = 2
while n > 0:
    print(n)
    n = n - 1`,choices:[{id:"a",text:`2
1`,correct:!0},{id:"b",text:`2
1
0`,misconceptionId:"while.exit"},{id:"c",text:"forever",misconceptionId:"while.exit"}]}},{id:"d10-w2",kind:"mcq",conceptIds:["list.index"],title:"Where is the first spice?",prompt:"spices = ['cumin', 'paprika', 'salt'] — which index is cumin?",estimatedMinutes:1,hintLadder:t({nudge:"Count slots from 0. The first item is [0] and the last item is [-1].",clue:"Point at one slot: [0] is first, [-1] is last. Not this: 1; len(spices).",partial:`The matching choice for “Where is the first spice?” is:
0`,full:`Where is the first spice?
Point at one slot: [0] is first, [-1] is last.

Answer:
0`}),choices:[{id:"a",text:"0",correct:!0},{id:"b",text:"1",misconceptionId:"index.one"},{id:"c",text:"len(spices)",misconceptionId:"index.one"}]},{id:"d10-w3",kind:"mcq",conceptIds:["slice.end.exclusive"],title:"Slice stop",prompt:"What is [10, 20, 30, 40][0:2]?",estimatedMinutes:1,hintLadder:t({nudge:"The stop index is not included, the same exclusive-stop rule as range.",clue:"Include the start index and drop the stop index. Not this: [10, 20, 30]; [20, 30].",partial:`The matching choice for “Slice stop” is:
[10, 20]`,full:`Slice stop
Include the start index and drop the stop index.

Answer:
[10, 20]`}),choices:[{id:"a",text:"[10, 20]",correct:!0},{id:"b",text:"[10, 20, 30]",misconceptionId:"slice.end.exclusive"},{id:"c",text:"[20, 30]",misconceptionId:"slice.end.exclusive"}]},{id:"d10-w4",kind:"predict",conceptIds:["list.index"],title:"Last bowl",prompt:"What does this code print? Read every line, then pick the matching output.",estimatedMinutes:1,hintLadder:t({nudge:"Count slots from 0. The first item is [0] and the last item is [-1].",clue:"Point at one slot: [0] is first, [-1] is last. Not this: dal; IndexError because -1 is invalid.",partial:`The matching choice for “Last bowl” is:
raita`,full:`Last bowl
Point at one slot: [0] is first, [-1] is last.

Answer:
raita`}),predict:{code:`bowls = ["dal", "rice", "raita"]
print(bowls[-1])`,choices:[{id:"a",text:"raita",correct:!0},{id:"b",text:"dal",misconceptionId:"index.one"},{id:"c",text:"IndexError because -1 is invalid",misconceptionId:"index.one"}]}}],learn:{bigIdea:"A list is an ordered row of values. You pick one with an index and a stretch with a slice.",plainEnglish:"pantry = ['eggs', 'flour', 'milk', 'salt'] lines four ingredients up in slots 0, 1, 2, 3. pantry[0] is eggs. pantry[len(pantry)] is off the end and crashes. pantry[-1] is salt. A slice pantry[1:3] is flour and milk — it stops before 3, the same exclusive-stop rule as range.",analogy:{setup:"A spice rack with labeled slots, starting at slot zero, plus a card that says “take from here up to but not into that slot.”",mapping:"The rack is the list. Slot numbers are indexes. The card is a slice."},whyItMatters:"Every table of scores, names, or steps is a list you will index or slice.",workedExample:{id:"d10-ex",title:"Read a pantry shelf",code:`pantry = ["eggs", "flour", "milk", "salt"]
print(pantry[0])
print(pantry[-1])
print(pantry[1:3])`,subgoals:[{lineStart:1,lineEnd:1,label:"line up four ingredients"},{lineStart:2,lineEnd:3,label:"first and last"},{lineStart:4,lineEnd:4,label:"slice the middle pair"}],whyItMatters:"Printing a slice shows a new list, not a crash and not including index 3.",precomputedOutput:`eggs
salt
['flour', 'milk']`,precomputedTrace:[{line:1,locals:{pantry:"['eggs', 'flour', 'milk', 'salt']"},stdout:""},{line:2,locals:{pantry:"['eggs', 'flour', 'milk', 'salt']"},stdout:`eggs
`},{line:3,locals:{pantry:"['eggs', 'flour', 'milk', 'salt']"},stdout:`eggs
salt
`},{line:4,locals:{pantry:"['eggs', 'flour', 'milk', 'salt']"},stdout:`eggs
salt
['flour', 'milk']
`}]}},see:{predict:{id:"d10-pred",kind:"predict",conceptIds:["slice.end.exclusive"],title:"Predict before you run",prompt:"What does this index or slice print? Read every line, then pick the matching output.",estimatedMinutes:2,hintLadder:t({nudge:"The stop index is not included, the same exclusive-stop rule as range.",clue:"Include the start index and drop the stop index. Not this: ['pour', 'fold', 'bake']; pourfold.",partial:`The matching choice for “Predict before you run” is:
['pour', 'fold']`,full:`Predict before you run
Include the start index and drop the stop index.

Answer:
['pour', 'fold']`}),predict:{code:`steps = ["sift", "pour", "fold", "bake"]
print(steps[1:3])`,choices:[{id:"a",text:"['pour', 'fold']",correct:!0},{id:"b",text:"['pour', 'fold', 'bake']",misconceptionId:"slice.end.exclusive"},{id:"c",text:"pourfold",misconceptionId:"print.sep.concat"}]}},investigate:[{id:"d10-inv",kind:"mcq",conceptIds:["index.one"],title:"Off the end",prompt:"xs = [10, 20, 30]. Which lookup crashes?",estimatedMinutes:2,hintLadder:t({nudge:"The first slot is 0. The last valid slot is len - 1, or -1. len itself is off the end.",clue:"If the first item is what you want, the index is 0, not 1 and not len. Not this: xs[len(xs) - 1]; xs[-1].",partial:`The matching choice for “Off the end” is:
xs[len(xs)]`,full:`Off the end
If the first item is what you want, the index is 0, not 1 and not len.

Answer:
xs[len(xs)]`}),choices:[{id:"a",text:"xs[len(xs)]",correct:!0},{id:"b",text:"xs[len(xs) - 1]",misconceptionId:"index.one"},{id:"c",text:"xs[-1]",misconceptionId:"index.one"}]},{id:"d10-inv2",kind:"trace",conceptIds:["list.index"],title:"Rewrite one slot",prompt:"After the assignment, what is bowls?",estimatedMinutes:3,hintLadder:t({nudge:"Count slots from 0. The first item is [0] and the last item is [-1].",clue:"Point at one slot: [0] is first, [-1] is last. After the assignment, what is bowls?",partial:"When this trace ends, one binding is: bowls = ['dal', 'roti']",full:`Rewrite one slot
Point at one slot: [0] is first, [-1] is last.

Answer:
bowls = ['dal', 'roti']`}),trace:{code:`bowls = ["dal", "rice"]
bowls[1] = "roti"`,finalLocals:{bowls:"['dal', 'roti']"}}}]},try:[{id:"d10-parsons",kind:"parsons",conceptIds:["list.index"],title:"Announce first and last",prompt:"Print the first ingredient, then the last, from a two-item list.",estimatedMinutes:4,hintLadder:t({nudge:"Count slots from 0. The first item is [0] and the last item is [-1].",clue:"Point at one slot: [0] is first, [-1] is last. Print the first ingredient, then the last, from a two-item list.",partial:`A line from this solution:
print(herbs[0])`,full:`Announce first and last
Point at one slot: [0] is first, [-1] is last.

Answer:
herbs = ["mint", "dill"]
print(herbs[0])
print(herbs[-1])`}),parsons:{blocks:[{id:"p1",text:'herbs = ["mint", "dill"]',indent:0},{id:"p2",text:"print(herbs[0])",indent:0},{id:"p3",text:"print(herbs[-1])",indent:0},{id:"p4",text:"print(herbs[1])",indent:0,distractor:!0,misconceptionId:"index.one"},{id:"p5",text:"print(herbs[len(herbs)])",indent:0,distractor:!0,misconceptionId:"index.one"}],solution:["p1","p2","p3"]}},{id:"d10-fix",kind:"fix-bug",conceptIds:["index.one"],title:"The last cookie",prompt:"Print the last item of cookies. The index currently walks off the end.",estimatedMinutes:4,starterCode:`cookies = ["oat", "jam", "snap"]
print(cookies[len(cookies)])`,bugDescription:"index.one / offby.len: last index is len - 1 or -1, not len.",tests:[{id:"t1",expectedStdout:`snap
`}],referenceSolution:`cookies = ["oat", "jam", "snap"]
print(cookies[-1])`,hintLadder:t({nudge:"The first slot is 0. The last valid slot is len - 1, or -1. len itself is off the end.",clue:"If the first item is what you want, the index is 0, not 1 and not len. Print the last item of cookies. The index currently walks off the end.",partial:`A line from this solution:
print(cookies[-1])`,full:`The last cookie
If the first item is what you want, the index is 0, not 1 and not len.

Answer:
cookies = ["oat", "jam", "snap"]
print(cookies[-1])`})},{id:"d10-blank",kind:"blank",conceptIds:["list.slice"],title:"From scratch: two-step slice",prompt:'Create steps = ["chop", "simmer", "taste", "plate"]. Print the slice of simmer and taste only (a list).',estimatedMinutes:6,fromScratch:!0,starterCode:"",tests:[{id:"t1",expectedStdout:`['simmer', 'taste']
`}],referenceSolution:`steps = ["chop", "simmer", "taste", "plate"]
print(steps[1:3])`,hintLadder:t({nudge:"A slice [start:stop] includes start and stops before stop.",clue:'Write [start:stop] and stop before stop. Create steps = ["chop", "simmer", "taste", "plate"]. Print the slice of simmer and taste only (a list).',partial:`A line from this solution:
print(steps[1:3])`,full:`From scratch: two-step slice
Write [start:stop] and stop before stop.

Answer:
steps = ["chop", "simmer", "taste", "plate"]
print(steps[1:3])`})},{id:"d10-x",kind:"blank",conceptIds:["list.index"],title:"Transfer: playlist positions",prompt:'tracks = ["intro", "verse", "chorus", "outro"]. Print the first track on one line and the last on the next.',estimatedMinutes:5,fromScratch:!0,isTransfer:!0,transferOf:"d10-blank",tests:[{id:"t1",expectedStdout:`intro
outro
`}],referenceSolution:`tracks = ["intro", "verse", "chorus", "outro"]
print(tracks[0])
print(tracks[-1])`,hintLadder:t({nudge:"Count slots from 0. The first item is [0] and the last item is [-1].",clue:'Point at one slot: [0] is first, [-1] is last. tracks = ["intro", "verse", "chorus", "outro"]. Print the first track on one line and the last on the next.',partial:`A line from this solution:
print(tracks[0])`,full:`Transfer: playlist positions
Point at one slot: [0] is first, [-1] is last.

Answer:
tracks = ["intro", "verse", "chorus", "outro"]
print(tracks[0])
print(tracks[-1])`})}],makeItYours:{id:"d10-make",kind:"blank",conceptIds:["list.index"],title:"Your three ingredients",prompt:"Make a list of three foods you cook. Print the first, then the last, each on its own line.",estimatedMinutes:5,fromScratch:!0,contextTag:"recipes",tests:[{id:"t1",expectedStdoutContains:[`
`]}],referenceSolution:`foods = ["beans", "rice", "kale"]
print(foods[0])
print(foods[-1])`,hintLadder:t({nudge:"Count slots from 0. The first item is [0] and the last item is [-1].",clue:"Point at one slot: [0] is first, [-1] is last. Make a list of three foods you cook. Print the first, then the last, each on its own line.",partial:`A line from this solution:
print(foods[0])`,full:`Your three ingredients
Point at one slot: [0] is first, [-1] is last.

Answer:
foods = ["beans", "rice", "kale"]
print(foods[0])
print(foods[-1])`}),explainBack:{prompt:"Why is xs[len(xs)] an IndexError?",keyIdeas:["zero","last","len-1"]}},recap:{bullets:["List indexes start at 0; -1 is the last item.","xs[len(xs)] is off the end.","Slices stop before the end index, like range."],explainBack:{prompt:"What does xs[1:3] include, and what does it skip?",keyIdeas:["index 1","index 2","not 3"]},masteryCheck:[{id:"d10-c1",kind:"predict",conceptIds:["list.index"],title:"Predict",prompt:"What does this code print? Choose the output that matches a careful trace.",estimatedMinutes:1,hintLadder:t({nudge:"Count slots from 0. The first item is [0] and the last item is [-1].",clue:"Point at one slot: [0] is first, [-1] is last. Not this: 8 9; 9 10.",partial:`The matching choice for “Predict” is:
8 10`,full:`Predict
Point at one slot: [0] is first, [-1] is last.

Answer:
8 10`}),predict:{code:`xs = [8, 9, 10]
print(xs[0], xs[2])`,choices:[{id:"a",text:"8 10",correct:!0},{id:"b",text:"8 9",misconceptionId:"index.one"},{id:"c",text:"9 10",misconceptionId:"index.one"}]}},{id:"d10-c2",kind:"mcq",conceptIds:["slice.end.exclusive"],title:"Letters",prompt:"What is 'abcd'[1:3]?",estimatedMinutes:1,hintLadder:t({nudge:"The stop index is not included, the same exclusive-stop rule as range.",clue:"Include the start index and drop the stop index. Not this: bcd; ab.",partial:`The matching choice for “Letters” is:
bc`,full:`Letters
Include the start index and drop the stop index.

Answer:
bc`}),choices:[{id:"a",text:"bc",correct:!0},{id:"b",text:"bcd",misconceptionId:"slice.end.exclusive"},{id:"c",text:"ab",misconceptionId:"slice.end.exclusive"}]},{id:"d10-c3",kind:"blank",conceptIds:["list.index"],title:"Middle heat",prompt:'heats = ["low", "medium", "high"]. Print the middle item.',estimatedMinutes:2,fromScratch:!0,tests:[{id:"t1",expectedStdout:`medium
`}],referenceSolution:`heats = ["low", "medium", "high"]
print(heats[1])`,hintLadder:t({nudge:"Count slots from 0. The first item is [0] and the last item is [-1].",clue:'Point at one slot: [0] is first, [-1] is last. heats = ["low", "medium", "high"]. Print the middle item.',partial:`A line from this solution:
print(heats[1])`,full:`Middle heat
Point at one slot: [0] is first, [-1] is last.

Answer:
heats = ["low", "medium", "high"]
print(heats[1])`})}]},levelUp:[{id:"d10-lu",kind:"modify",conceptIds:["list.slice"],title:"Skip the garnish",prompt:"Change the slice so it prints every item except the last (a list of the first three).",estimatedMinutes:8,starterCode:`plate = ["rice", "beans", "salsa", "cilantro"]
print(plate[0:2])`,tests:[{id:"t1",expectedStdout:`['rice', 'beans', 'salsa']
`}],referenceSolution:`plate = ["rice", "beans", "salsa", "cilantro"]
print(plate[0:3])`,hintLadder:t({nudge:"A slice [start:stop] includes start and stops before stop.",clue:"Write [start:stop] and stop before stop. Change the slice so it prints every item except the last (a list of the first three).",partial:`A line from this solution:
print(plate[0:3])`,full:`Skip the garnish
Write [start:stop] and stop before stop.

Answer:
plate = ["rice", "beans", "salsa", "cilantro"]
print(plate[0:3])`})}],tutor:{simpler:"The first item is [0], not [1]. The last is [-1]. A slice [a:b] takes a through b-1.",anotherExample:{id:"d10-ex2",title:"Travel bag slots",code:`bag = ["passport", "charger", "socks"]
print(bag[0])
print(bag[1:])`,subgoals:[{lineStart:1,lineEnd:1,label:"three packed items"},{lineStart:2,lineEnd:2,label:"the first slot"},{lineStart:3,lineEnd:3,label:"everything from index 1 onward"}],whyItMatters:"Same indexing rules, suitcase instead of pantry.",precomputedOutput:`passport
['charger', 'socks']`},reviewYesterday:"while repeated until a condition flipped. Today you point at one slot or a stretch of a list."}};export{i as day10};
