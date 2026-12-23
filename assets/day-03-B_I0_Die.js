import{l as e}from"./ladder-ceRaOLKc.js";const n={id:3,week:1,kind:"lesson",title:"Numbers that compute",subtitle:"Divide, leftover, power — int versus float",skills:["arithmetic","int-vs-float","floor-division","modulo"],conceptIds:["num.ops","int.div","modulo.sign"],estimatedMinutes:{core:42,levelUp:12},warmup:[{id:"d3-w1",kind:"predict",conceptIds:["var.name"],title:"Yesterday's name",prompt:"What does this code print? Read every line, then pick the matching output.",estimatedMinutes:1,hintLadder:e({nudge:"A name holds the value you last stored in it. print(n) shows the value, not the letters n.",clue:"Read the value stored in the name, not the name's spelling. Not this: n; print(n).",partial:"n = 4 stores the number. print(n) follows that name to the value.",full:"print(n) shows 4. The output is the stored number, not the letter n and not the source print(n)."}),predict:{code:`n = 4
print(n)`,choices:[{id:"a",text:"4",correct:!0},{id:"b",text:"n",misconceptionId:"print.follows.name",whyWrong:"print(n) does not show the letter n. It shows the value the name points at, which is 4."},{id:"c",text:"print(n)",misconceptionId:"print.follows.name",whyWrong:"The output is the stored value, not the source text. You will not see the words print(n)."}]}},{id:"d3-w2",kind:"mcq",conceptIds:["int.div"],title:"Slash with a decimal",prompt:"In Python 3, what is 7 / 2?",estimatedMinutes:1,hintLadder:e({nudge:"One slash in 7 / 2 always makes a float. // would count whole groups.",clue:"Use // when you want whole groups, and / when a decimal is right. Not this: 3 — / chops the decimal off.; 3.0 only if you write 7.0 / 2.0..",partial:"7 / 2 keeps the half. You do not need .0 written on both sides.",full:"In Python 3, 7 / 2 is 3.5 — a float, even though both sides look like whole numbers."}),choices:[{id:"a",text:"3.5 — a float, even though both sides look like whole numbers.",correct:!0},{id:"b",text:"3 — / chops the decimal off.",misconceptionId:"int.div",whyWrong:"A single slash does not drop the decimal. In Python 3, 7 / 2 is the float 3.5."},{id:"c",text:"3.0 only if you write 7.0 / 2.0.",misconceptionId:"int.div",whyWrong:"You do not need a decimal written on both sides. 7 / 2 is already the float 3.5."}]},{id:"d3-w3",kind:"mcq",conceptIds:["modulo.sign"],title:"Percent key?",prompt:"What is 10 % 3 in Python?",estimatedMinutes:1,hintLadder:e({nudge:"% in 10 % 3 is the leftover after groups of 3, not percent.",clue:"Divide into whole groups, then % is what is left over. Not this: 0.3, because % means percent.; 30, because 10 percent of 3 is scaled up..",partial:"Three groups of 3 use up 9. % reports what is still left of 10.",full:"10 % 3 is 1 — how much is left after groups of 3."}),choices:[{id:"a",text:"1 — how much is left after groups of 3.",correct:!0},{id:"b",text:"0.3, because % means percent.",misconceptionId:"modulo.sign",whyWrong:"The % operator is the leftover after whole groups, not percent. 10 % 3 leaves 1, not 0.3."},{id:"c",text:"30, because 10 percent of 3 is scaled up.",misconceptionId:"modulo.sign",whyWrong:"Python does not scale 10 and 3 into a percent. 10 % 3 is the leftover 1."}]},{id:"d3-w4",kind:"predict",conceptIds:["int.div"],title:"Two slashes",prompt:"What does this code print? Read every line, then pick the matching output.",estimatedMinutes:1,hintLadder:e({nudge:"Two slashes in 7 // 2 count how many whole groups of 2 fit.",clue:"Use // when you want whole groups, and / when a decimal is right. Not this: 3.5; 4, because 3.5 rounds up..",partial:"// drops the half. It does not round 3.5 up to 4.",full:"print(7 // 2) shows 3. Two slashes count whole groups; they do not keep 3.5."}),predict:{code:"print(7 // 2)",choices:[{id:"a",text:"3",correct:!0},{id:"b",text:"3.5",misconceptionId:"int.div",whyWrong:"Two slashes do not keep the decimal. 7 // 2 counts whole groups, so the result is 3."},{id:"c",text:"4, because 3.5 rounds up.",misconceptionId:"int.div",whyWrong:"// does not round to the nearest whole number. 7 // 2 is 3, the number of groups that fit."}]}}],learn:{bigIdea:"Python 3 keeps two divisions: / always floats; // and % talk about whole groups and leftovers.",plainEnglish:"You already know names that point at numbers. Today those numbers do arithmetic: + - * / // % **. A single slash always gives a float in Python 3, so 4 / 2 is 2.0, not 2. Two slashes ask “how many whole groups fit?” and walk toward −∞, so 7 // 2 is 3. The percent sign is remainder, not a tip calculator — 17 % 5 is 2 muffins left after four boxes of 5. ** raises a power: 2 ** 3 is 8. Whole numbers are ints; anything with a decimal point is a float.",analogy:{setup:"A bakery packs muffins into boxes of four. You care about full boxes, crumbs left over, and the true half-batch if you split a box.",mapping:"// is full boxes. % is muffins still on the tray. / is the honest split, decimal and all. ** is “double the recipe, then double again.”"},whyItMatters:"Games, change-making, and later loops all need leftovers and whole counts — mixing / with // is a classic silent bug.",workedExample:{id:"d3-ex",title:"Seventeen muffins, boxes of four",code:`muffins = 17
print(muffins / 4)
print(muffins // 4)
print(muffins % 4)
print(2 ** 3)`,subgoals:[{lineStart:1,lineEnd:1,label:"name the tray count"},{lineStart:2,lineEnd:2,label:"true split with /"},{lineStart:3,lineEnd:4,label:"full boxes and leftovers"},{lineStart:5,lineEnd:5,label:"a power for later scaling"}],whyItMatters:"Same 17, three different questions. The decimal 4.25 is not a box you can ship.",precomputedOutput:`4.25
4
1
8`,precomputedTrace:[{line:1,locals:{muffins:"17"},stdout:""},{line:2,locals:{muffins:"17"},stdout:`4.25
`},{line:3,locals:{muffins:"17"},stdout:`4.25
4
`},{line:4,locals:{muffins:"17"},stdout:`4.25
4
1
`},{line:5,locals:{muffins:"17"},stdout:`4.25
4
1
8
`}]}},see:{predict:{id:"d3-pred",kind:"predict",conceptIds:["int.div"],title:"Predict before you run",prompt:"What will this program show? Choose before Run unlocks.",estimatedMinutes:2,hintLadder:e({nudge:"The first line is 5 / 2, a float. The second line is 5 // 2, whole groups.",clue:"Use // when you want whole groups, and / when a decimal is right. Not this: 2 2; 2.5 2.5.",partial:"One slash keeps 2.5. Two slashes count 2 whole groups.",full:`print(5 / 2) then print(5 // 2) shows
2.5
2`}),predict:{code:`print(5 / 2)
print(5 // 2)`,choices:[{id:"a",text:`2.5
2`,correct:!0},{id:"b",text:`2
2`,misconceptionId:"int.div",whyWrong:"The first line uses one slash, so it stays a float. 5 / 2 is 2.5, not the int 2."},{id:"c",text:`2.5
2.5`,misconceptionId:"int.div",whyWrong:"The second line uses //. 5 // 2 is the whole number 2, not another 2.5."}]}},investigate:[{id:"d3-inv",kind:"mcq",conceptIds:["modulo.sign"],title:"Tip versus leftover",prompt:"A bill is 20. You want 15 percent as a tip. Which line?",estimatedMinutes:2,hintLadder:e({nudge:"A tip is a fraction of the bill. % is leftover, not 15 percent.",clue:"Divide into whole groups, then % is what is left over. Not this: tip = bill % 15; tip = bill // 15, because percent is whole groups..",partial:"Fifteen percent is 0.15 times the bill. Do not use % or //.",full:"Multiply for a tip: tip = bill * 0.15. % would be a leftover, not a percent."}),choices:[{id:"a",text:"tip = bill * 0.15",correct:!0},{id:"b",text:"tip = bill % 15",misconceptionId:"modulo.sign",whyWrong:"% does not mean percent of the bill. bill % 15 is a leftover, not a 15 percent tip."},{id:"c",text:"tip = bill // 15, because percent is whole groups.",misconceptionId:"modulo.sign",whyWrong:"A tip is a fraction of the bill, not how many whole groups of 15 fit. Multiply by 0.15."}]},{id:"d3-inv2",kind:"trace",conceptIds:["num.ops"],title:"Seconds into a clock",prompt:"130 seconds. Fill the final locals after minutes and leftover seconds are named.",estimatedMinutes:3,hintLadder:e({nudge:"Minutes are whole groups of 60 (//). Leftover seconds are the remainder (%).",clue:"130 // 60 counts full minutes. 130 % 60 is the seconds still left.",partial:"Two full minutes fit. Ten seconds are left over.",full:`After the clock split, the locals are
total = 130
minutes = 2
seconds = 10`}),trace:{code:`total = 130
minutes = total // 60
seconds = total % 60`,finalLocals:{total:"130",minutes:"2",seconds:"10"}}}]},try:[{id:"d3-comp",kind:"completion",conceptIds:["modulo.sign"],title:"Name the leftover",prompt:"Fill the missing whole line so leftover muffins after boxes of 12 are printed. Use %.",estimatedMinutes:4,starterCode:`eggs = 29
# missing: leftover = ...
print(leftover)`,blanks:[{id:"b1",answer:"leftover = eggs % 12",label:"remainder after cartons of 12"}],hintLadder:e({nudge:"% after boxes of 12 is the eggs still left, not a percent.",clue:"leftover is eggs % 12. That is what remains after whole cartons.",partial:`A line from this solution:
leftover = eggs % 12`,full:`Name the leftover with %.

Answer:
leftover = eggs % 12`})},{id:"d3-fix",kind:"fix-bug",conceptIds:["int.div"],title:"Whole teams only",prompt:"This should print how many complete teams of 4 you can make from 17 people — an int, not a decimal.",estimatedMinutes:4,starterCode:`people = 17
print(people / 4)`,bugDescription:"int.div: / always floats (4.25). Use // for whole groups.",tests:[{id:"t1",expectedStdout:`4
`}],referenceSolution:`people = 17
print(people // 4)`,hintLadder:e({nudge:"Complete teams are whole groups. / on people / 4 makes a float; // makes an int.",clue:"Replace the single slash with // so 17 people become a whole count of teams of 4.",partial:`A line from this solution:
print(people // 4)`,full:`Whole teams use floor division.

Answer:
people = 17
print(people // 4)`})},{id:"d3-blank",kind:"blank",conceptIds:["num.ops"],title:"Bakery boxes from scratch",prompt:"From a blank editor: muffins = 23, box size 5. Print two lines — full boxes with //, then leftovers with %.",estimatedMinutes:6,fromScratch:!0,starterCode:"",tests:[{id:"t1",expectedStdout:`4
3
`}],referenceSolution:`muffins = 23
print(muffins // 5)
print(muffins % 5)`,hintLadder:e({nudge:"Full boxes use //. Muffins still on the tray use %.",clue:"Name muffins = 23. Print muffins // 5, then muffins % 5, each on its own line.",partial:`A line from this solution:
print(muffins // 5)`,full:`Bakery boxes: // for full boxes, % for leftovers.

Answer:
muffins = 23
print(muffins // 5)
print(muffins % 5)`})},{id:"d3-x",kind:"blank",conceptIds:["num.ops"],title:"Transfer: ferry wait",prompt:"Same operators, travel story: 130 seconds until a ferry. Print minutes (// 60) then leftover seconds (% 60), each on its own line.",estimatedMinutes:5,fromScratch:!0,isTransfer:!0,transferOf:"d3-blank",tests:[{id:"t1",expectedStdout:`2
10
`}],referenceSolution:`print(130 // 60)
print(130 % 60)`,hintLadder:e({nudge:"Same two operators, a clock instead of boxes. Minutes are // 60. Leftover seconds are % 60.",clue:"Print 130 // 60, then 130 % 60, each on its own line.",partial:`A line from this solution:
print(130 // 60)`,full:`Ferry wait uses the same // and % split, in seconds.

Answer:
print(130 // 60)
print(130 % 60)`})}],makeItYours:{id:"d3-make",kind:"blank",conceptIds:["num.ops"],title:"Your batch size",prompt:"Pick a snack you like. Store a tray count in pieces and a group size in group. Print full groups, then leftovers, each on its own line.",estimatedMinutes:5,fromScratch:!0,contextTag:"recipes",tests:[{id:"t1",expectedStdoutContains:[`
`]}],referenceSolution:`pieces = 11
group = 4
print(pieces // group)
print(pieces % group)`,hintLadder:e({nudge:"Full groups are pieces // group. Leftovers are pieces % group.",clue:"Store a tray count in pieces and a group size in group. Print those two results on their own lines.",partial:`A line from this solution:
print(pieces // group)`,full:`Your batch uses // for full groups and % for leftovers.

Answer:
pieces = 11
group = 4
print(pieces // group)
print(pieces % group)`}),explainBack:{prompt:"In one sentence, what is the difference between / and // ?",keyIdeas:["float","whole","floor"]}},recap:{bullets:["/ always gives a float in Python 3 (4 / 2 is 2.0).","// counts whole groups; % is leftover, not percent.","** is power: 2 ** 3 is 8.","ints are whole; floats have a decimal."],explainBack:{prompt:"Explain 17 // 5 and 17 % 5 to someone who thinks % means percent.",keyIdeas:["groups","remainder","not percent"]},masteryCheck:[{id:"d3-c1",kind:"predict",conceptIds:["int.div"],title:"Even split?",prompt:"Output of print(4 / 2)?",estimatedMinutes:1,hintLadder:e({nudge:"One slash in 4 / 2 still makes a float, even when the split is even.",clue:"Use // when you want whole groups, and / when a decimal is right. Not this: 2; 2.5.",partial:"4 / 2 is exact, but / still returns a float, not the int 2.",full:"print(4 / 2) shows 2.0. One slash does not invent 2.5, and it does not return the int 2."}),predict:{code:"print(4 / 2)",choices:[{id:"a",text:"2.0",correct:!0},{id:"b",text:"2",misconceptionId:"int.div",whyWrong:"One slash always makes a float in Python 3. print(4 / 2) shows 2.0, not the int 2."},{id:"c",text:"2.5",misconceptionId:"int.div",whyWrong:"4 / 2 splits evenly into 2.0. It does not invent an extra half."}]}},{id:"d3-c2",kind:"mcq",conceptIds:["modulo.sign"],title:"Seventeen and five",prompt:"What is 17 % 5?",estimatedMinutes:1,hintLadder:e({nudge:"17 % 5 is the leftover after groups of 5, not 17 divided by 5.",clue:"Divide into whole groups, then % is what is left over. Not this: 3.4; 0.85, as a percent..",partial:"Three groups of 5 use 15. % is the 2 that remain.",full:"17 % 5 is 2. 3.4 would be 17 / 5, and % is not a percent."}),choices:[{id:"a",text:"2",correct:!0},{id:"b",text:"3.4",misconceptionId:"modulo.div",whyWrong:"3.4 is 17 / 5, a decimal split. 17 % 5 is the leftover after groups of 5, which is 2."},{id:"c",text:"0.85, as a percent.",misconceptionId:"modulo.sign",whyWrong:"% is not “percent of.” 17 percent of 5 is not what this operator computes. The leftover is 2."}]},{id:"d3-c3",kind:"blank",conceptIds:["num.ops"],title:"Tiny power check",prompt:"Print 3 ** 2 (nine) using **.",estimatedMinutes:2,fromScratch:!0,tests:[{id:"t1",expectedStdout:`9
`}],referenceSolution:"print(3 ** 2)",hintLadder:e({nudge:"** raises a power. 3 ** 2 means 3 times 3, not division.",clue:"Two stars, not / or %. The base is 3 and the exponent is 2.",partial:`A line from this solution:
print(3 ** 2)`,full:`A power uses **.

Answer:
print(3 ** 2)`})}]},levelUp:[{id:"d3-lu",kind:"predict",conceptIds:["int.div"],title:"// walks toward −∞",prompt:"Floor division on a negative: what prints?",estimatedMinutes:8,hintLadder:e({nudge:"// does not chop toward zero. It walks down to the next lower integer.",clue:"−7 / 2 is −3.5. The integer below −3.5 on the number line is −4.",partial:"print(-7 // 2)  # -4",full:"-7 // 2 is -4, not -3. Python 3 floor-divides toward minus infinity."}),predict:{code:"print(-7 // 2)",choices:[{id:"a",text:"-4",correct:!0},{id:"b",text:"-3",misconceptionId:"int.div",whyWrong:"// does not chop toward zero. -7 // 2 walks down the number line to -4."},{id:"c",text:"-3.5",misconceptionId:"int.div",whyWrong:"Two slashes do not keep the decimal. -7 / 2 would be -3.5; -7 // 2 is the integer -4."}]}}],tutor:{simpler:"One slash: always a decimal. Two slashes: how many complete groups. Percent sign: what is left. Stars: power.",anotherExample:{id:"d3-ex2",title:"Rowing seats",code:`rowers = 11
print(rowers // 2)
print(rowers % 2)`,subgoals:[{lineStart:1,lineEnd:1,label:"name the squad"},{lineStart:2,lineEnd:3,label:"pairs, then the leftover seat"}],whyItMatters:"Same // and %, a boat instead of a bakery.",precomputedOutput:`5
1`},reviewYesterday:"Names pointed at numbers. Today those numbers split, leftover, and scale."}};export{n as day03};
