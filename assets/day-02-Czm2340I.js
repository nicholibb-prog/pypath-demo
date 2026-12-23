import{l as e}from"./ladder-ceRaOLKc.js";const n={id:2,week:1,kind:"lesson",title:"Names that point",subtitle:"Variables as names, not boxes",skills:["variables","assignment","names-and-values"],conceptIds:["var.name","assign.basic"],estimatedMinutes:{core:40,levelUp:12},warmup:[{id:"d2-w1",kind:"predict",conceptIds:["print.basic"],title:"Yesterday",prompt:'Both lines are print("ok"). What appears?',estimatedMinutes:1,hintLadder:e({nudge:"Yesterday's idea: two print calls that both say ok. How many lines?",clue:"A second print is not ignored, and it is not an error.",partial:"ok on one line, ok on the next.",full:`print("ok")
print("ok")
You see ok twice, once per line.`}),predict:{code:`print("ok")
print("ok")`,choices:[{id:"a",text:"ok once",misconceptionId:"print.newline",whyWrong:"The second print still runs. You get ok, then ok again on the next line — not once."},{id:"b",text:`ok
ok`,correct:!0},{id:"c",text:"error",whyWrong:"Repeating print is legal. Nothing here is an error; each call shows ok on its own line."}]}},{id:"d2-w2",kind:"mcq",conceptIds:["assign.basic"],title:"Which is assignment?",prompt:"Which line stores 7 under the name n?",estimatedMinutes:1,hintLadder:e({nudge:"Which symbol stores, and which side is the name on?",clue:"The name is on the left of a single =. == only asks.",partial:"The storing line is n = 7.",full:"n = 7 stores. 7 = n is backward. n == 7 does not store."}),choices:[{id:"a",text:"n = 7",correct:!0},{id:"b",text:"7 = n",misconceptionId:"assign.direction",whyWrong:"7 = n tries to store a name into a number. The name has to be on the left: n = 7."},{id:"c",text:"n == 7",misconceptionId:"assign.eq",whyWrong:"n == 7 asks a question. It does not store 7. Storing uses a single =."}]},{id:"d2-w3",kind:"mcq",conceptIds:["var.name"],title:"Box or label?",prompt:"The most accurate picture of n = 3 is…",estimatedMinutes:1,hintLadder:e({nudge:"Is n a box that holds a photocopy, or a label on the value 3?",clue:"The name n points at 3. It does not become the letter n.",partial:"n is a label pointing at 3.",full:"The accurate picture is a label. Assignment does not photocopy 3 into a locked box."}),choices:[{id:"a",text:"n is a label pointing at the value 3.",correct:!0},{id:"b",text:"n is a box and assignment photocopies 3 into it.",misconceptionId:"var.box",whyWrong:"Assignment does not photocopy into a locked box. n is a label pointing at 3."},{id:"c",text:"n becomes the digit character 'n'.",whyWrong:"The name stays n. It points at the number 3. It does not become the letter n."}]}],learn:{bigIdea:"A variable is a name that points at a value.",plainEnglish:"When you write score = 10, you create (or reuse) the name score and point it at the number 10. print(score) follows the arrow and shows 10. The name is not a locked box; later score = 11 just moves the arrow. We will treat lists as shared objects in week 2 — today, numbers and text feel like they copy because they cannot be edited in place.",analogy:{setup:"A name is a sticky note on a jar. Two notes can sit on the same jar.",mapping:"The jar is the value. The note is the variable name. Assignment peels a note and sticks it on a jar."},whyItMatters:"Every later idea — input, loops, functions — is just moving names around.",workedExample:{id:"d2-ex",title:"A pet's age",code:`name = "Miso"
age = 3
print(name)
print(age)`,subgoals:[{lineStart:1,lineEnd:1,label:"name a pet"},{lineStart:2,lineEnd:2,label:"point age at 3"},{lineStart:3,lineEnd:4,label:"show both values"}],whyItMatters:"You print the value each name points at, not the letters of the name and not the quote marks. Moving one name later would leave the other name where it was.",precomputedOutput:`Miso
3`,precomputedTrace:[{line:1,locals:{name:"'Miso'"},stdout:""},{line:2,locals:{name:"'Miso'",age:"3"},stdout:""},{line:3,locals:{name:"'Miso'",age:"3"},stdout:`Miso
`},{line:4,locals:{name:"'Miso'",age:"3"},stdout:`Miso
3
`}]}},see:{predict:{id:"d2-pred",kind:"predict",conceptIds:["var.name"],title:"Follow the arrows",prompt:"y = x while x is 2, then x = 5. What does print(y) show?",estimatedMinutes:2,hintLadder:e({nudge:"Follow y. When was y pointed at a value, and did the later x = 5 touch y?",clue:"y = x copies the arrow toward 2. x = 5 moves only x.",partial:"print(y)  # 2",full:`x = 2
y = x
x = 5
print(y)
The printed value is 2.`}),predict:{code:`x = 2
y = x
x = 5
print(y)`,choices:[{id:"a",text:"5",misconceptionId:"assign.rebind",whyWrong:"x = 5 moves only x. y still points at 2, the value it got when you wrote y = x."},{id:"b",text:"2",correct:!0},{id:"c",text:"Error",whyWrong:"Reassigning x is legal. x = 5 is not an error, and it does not change y."}]}},investigate:[{id:"d2-inv",kind:"trace",conceptIds:["var.name"],title:"Trace the rebinding",prompt:"Fill the final value of y. Numbers are immutable, so y still points at the old 2.",estimatedMinutes:3,hintLadder:e({nudge:"Fill both final names. Which one changed on the last line?",clue:"x ends at 5. y was pointed at 2 and never moved.",partial:`x = 5
y = 2`,full:"Final locals: x is 5 and y is 2. The last assignment moved only x."}),trace:{code:`x = 2
y = x
x = 5`,finalLocals:{x:"5",y:"2"}}}]},try:[{id:"d2-comp",kind:"completion",conceptIds:["assign.basic"],title:"Name the city",prompt:"Complete the missing assignment so the program prints Tokyo.",estimatedMinutes:4,starterCode:`# missing: city = ...
print(city)`,blanks:[{id:"b1",answer:'city = "Tokyo"'}],hintLadder:e({nudge:"print(city) needs city to point at the text Tokyo.",clue:"Name on the left, quoted text on the right.",partial:'city = "Tokyo"',full:`city = "Tokyo"
print(city)
The missing line is the assignment, above the print.`})},{id:"d2-fix",kind:"fix-bug",conceptIds:["assign.direction"],title:"The number cannot be a name",prompt:"This should store 4 in n and print it.",estimatedMinutes:4,starterCode:`4 = n
print(n)`,tests:[{id:"t1",expectedStdout:`4
`}],referenceSolution:`n = 4
print(n)`,hintLadder:e({nudge:"The number is on the wrong side of =.",clue:"Turn it around so the name is on the left.",partial:`n = 4
print(n)`,full:`n = 4
print(n)
4 = n cannot run, because 4 is not a name.`})},{id:"d2-blank",kind:"blank",conceptIds:["var.name"],title:"Player score",prompt:'Create player = "Dev" and score = 12. Print player then score, each on its own line.',estimatedMinutes:6,fromScratch:!0,tests:[{id:"t1",expectedStdout:`Dev
12
`}],referenceSolution:`player = "Dev"
score = 12
print(player)
print(score)`,hintLadder:e({nudge:"Two names: player points at Dev, score points at 12. Then print both.",clue:"Assign first, then print the names, player before score.",partial:`player = "Dev"
score = 12
print(player)
print(score)`,full:`player = "Dev"
score = 12
print(player)
print(score)`})},{id:"d2-x",kind:"blank",conceptIds:["var.name"],title:"Transfer: recipe yield",prompt:'dish = "dal"; bowls = 4; print both, dish first.',estimatedMinutes:4,fromScratch:!0,isTransfer:!0,transferOf:"d2-blank",tests:[{id:"t1",expectedStdout:`dal
4
`}],referenceSolution:`dish = "dal"
bowls = 4
print(dish)
print(bowls)`,hintLadder:e({nudge:"Same shape as the player task, kitchen words: dish then bowls.",clue:"dish points at dal. bowls points at 4. Print dish first.",partial:`dish = "dal"
bowls = 4
print(dish)
print(bowls)`,full:`dish = "dal"
bowls = 4
print(dish)
print(bowls)`})}],makeItYours:{id:"d2-make",kind:"blank",conceptIds:["var.name"],title:"Your three names",prompt:"Store your favorite snack in snack and a whole number rating in rating. Print snack then rating.",estimatedMinutes:5,fromScratch:!0,tests:[{id:"t1",expectedStdoutContains:[`
`]}],referenceSolution:`snack = "nori"
rating = 9
print(snack)
print(rating)`,hintLadder:e({nudge:"Pick a snack word and a whole-number rating. Print the snack, then the rating.",clue:'snack = "something" and rating = a number, then two prints.',partial:`snack = "nori"
rating = 9`,full:`snack = "nori"
rating = 9
print(snack)
print(rating)
Your snack text can differ. You still need both lines.`}),explainBack:{prompt:"What does the = in n = 3 do?",keyIdeas:["name","points","value"]}},recap:{bullets:["Names go on the left of =.","print(name) follows the arrow.","Rebinding a name does not automatically update another name that already pointed at an old number."],explainBack:{prompt:"Why is 5 = x illegal?",keyIdeas:["left","name","literal"]},masteryCheck:[{id:"d2-c1",kind:"predict",conceptIds:["var.name"],title:"Predict",prompt:"a points at the text hi. What does print(a) show?",estimatedMinutes:1,hintLadder:e({nudge:"a points at hi. print follows the name. What arrives on the screen?",clue:"You will not see the letter a, and you will not see the source code.",partial:"The screen shows hi.",full:`a = "hi"
print(a)
The output is hi.`}),predict:{code:`a = "hi"
print(a)`,choices:[{id:"a",text:"a",misconceptionId:"print.follows.name",whyWrong:"print(a) does not show the letter a. It shows the value a points at, which is hi."},{id:"b",text:"hi",correct:!0},{id:"c",text:"print(a)",misconceptionId:"print.follows.name",whyWrong:"The output is the value, not the source code. You will not see the words print(a)."}]}},{id:"d2-c2",kind:"mcq",conceptIds:["assign.eq"],title:"== vs =",prompt:"Which tests equality (we meet this again on Day 5)?",estimatedMinutes:1,hintLadder:e({nudge:"Which symbol asks a yes/no question instead of storing?",clue:"Two equals signs ask. One equals sign stores.",partial:"Use ==, the two-character question.",full:"== tests equality. = would store, which is the wrong tool inside a question."}),choices:[{id:"a",text:"==",correct:!0},{id:"b",text:"=",misconceptionId:"assign.eq",whyWrong:"A single = stores a value. The symbol that asks “are these the same?” is ==."}]},{id:"d2-c3",kind:"blank",conceptIds:["assign.basic"],title:"Code",prompt:"Set n to 9 and print n.",estimatedMinutes:2,fromScratch:!0,tests:[{id:"t1",expectedStdout:`9
`}],referenceSolution:`n = 9
print(n)`,hintLadder:e({nudge:"One name, one number, one print.",clue:"n on the left, 9 on the right, then print(n).",partial:`n = 9
print(n)`,full:`n = 9
print(n)`})}]},levelUp:[{id:"d2-lu",kind:"predict",conceptIds:["var.box"],title:"Two names, one number",prompt:"After a = 1; b = a; a = 2 — does b change?",estimatedMinutes:8,hintLadder:e({nudge:"b = a happened while a was 1. The next line moves only a.",clue:"b does not chase a after that.",partial:"print(b)  # 1",full:`a = 1
b = a
a = 2
print(b)
Output is 1.`}),predict:{code:`a = 1
b = a
a = 2
print(b)`,choices:[{id:"a",text:"1",correct:!0},{id:"b",text:"2",misconceptionId:"assign.rebind",whyWrong:"a = 2 moves only a. b still points at 1 from the earlier b = a."}]}}],tutor:{simpler:"Write the name, then =, then the value. print the name to see the value.",anotherExample:{id:"d2-ex2",title:"Track minutes",code:`minutes = 30
print(minutes)`,subgoals:[{lineStart:1,lineEnd:1,label:"point minutes at 30"},{lineStart:2,lineEnd:2,label:"show it"}],whyItMatters:"Same pattern, study-time story.",precomputedOutput:"30"},reviewYesterday:"print showed text. Today a name can hold that text or a number for you."}};export{n as day02};
