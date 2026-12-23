import{l as t}from"./ladder-ceRaOLKc.js";const n={id:7,week:1,kind:"checkpoint",checkpoint:"d7",title:"Checkpoint: week 1 tools",subtitle:"Convert, compute, branch — then prove it",skills:["checkpoint","input","arithmetic","conditionals","debugging"],conceptIds:["checkpoint.d7","input.str","if.else","int.div"],estimatedMinutes:{core:45,levelUp:10},warmup:[{id:"d7-p1",kind:"predict",conceptIds:["print.basic"],title:"Predict 1: strings",prompt:"Pass bar (b): what prints?",estimatedMinutes:1,hintLadder:t({nudge:"Stay on this task only: Predict 1: strings.",clue:'Apply the lesson idea to “Predict 1: strings”. Not this: Hello PyPath; "Hello" "PyPath".',partial:`The matching choice for “Predict 1: strings” is:
Hello
PyPath`,full:`Predict 1: strings
Stay on this task only: Predict 1: strings.

Answer:
Hello
PyPath`}),predict:{code:`print("Hello")
print("PyPath")`,choices:[{id:"a",text:`Hello
PyPath`,correct:!0},{id:"b",text:"Hello PyPath",misconceptionId:"print.sep.concat"},{id:"c",text:`"Hello"
"PyPath"`,misconceptionId:"quote.mix"}]}},{id:"d7-p2",kind:"predict",conceptIds:["int.div"],title:"Predict 2: arithmetic",prompt:"Pass bar (b): output of both prints?",estimatedMinutes:1,hintLadder:t({nudge:"/ always makes a float. // counts how many whole groups fit.",clue:"Use // when you want whole groups, and / when a decimal is right. Not this: 3 3; 3.5 3.5.",partial:`The matching choice for “Predict 2: arithmetic” is:
3.5
3`,full:`Predict 2: arithmetic
Use // when you want whole groups, and / when a decimal is right.

Answer:
3.5
3`}),predict:{code:`print(7 / 2)
print(7 // 2)`,choices:[{id:"a",text:`3.5
3`,correct:!0},{id:"b",text:`3
3`,misconceptionId:"int.div"},{id:"c",text:`3.5
3.5`,misconceptionId:"int.div"}]}},{id:"d7-p3",kind:"predict",conceptIds:["if.else"],title:"Predict 3: conditionals",prompt:"Pass bar (b): what prints?",estimatedMinutes:1,hintLadder:t({nudge:"if chooses one indented path. == compares; = stores.",clue:"Apply the lesson idea to “Predict 3: conditionals”. Not this: big; big small.",partial:`The matching choice for “Predict 3: conditionals” is:
small`,full:`Predict 3: conditionals
if chooses one indented path. == compares; = stores.

Answer:
small`}),predict:{code:`n = 4
if n >= 10:
    print("big")
else:
    print("small")`,choices:[{id:"a",text:"small",correct:!0},{id:"b",text:"big",misconceptionId:"assign.eq"},{id:"c",text:`big
small`,misconceptionId:"assign.eq"}]}},{id:"d7-w4",kind:"mcq",conceptIds:["modulo.sign"],title:"Leftover still leftover",prompt:"What is 10 % 3?",estimatedMinutes:1,hintLadder:t({nudge:"% is the leftover after whole groups, not percent.",clue:"Divide into whole groups, then % is what is left over. Not this: 0.3, because % means percent.; 30.",partial:`The matching choice for “Leftover still leftover” is:
1`,full:`Leftover still leftover
Divide into whole groups, then % is what is left over.

Answer:
1`}),choices:[{id:"a",text:"1",correct:!0},{id:"b",text:"0.3, because % means percent.",misconceptionId:"modulo.sign"},{id:"c",text:"30",misconceptionId:"modulo.sign"}]}],learn:{bigIdea:"A checkpoint is the same Python, just without a worked example holding your hand.",plainEnglish:"Pass bar, 45 minutes: (a) from a blank editor, read two inputs, convert them to ints, compute, and branch — hidden tests included; (b) five short predicts covering strings, arithmetic, and conditionals; (c) fix two seeded bugs, one syntax and one logic; (d) write why input() needs int(), using words like string/text and int/convert. You get a few attempts. Treat distractors as last week's traps, not new ideas. Review-style transfer sits in the try list with a new story, same skills.",analogy:{setup:"A bakery pop-up: same muffins, a short line, a clipboard of four tickets.",mapping:"The tickets are (a) the program, (b) the predicts, (c) the two repairs, (d) the explanation. The clipboard is the tests."},whyItMatters:"Week 2 starts loops. You want input, arithmetic, and if to feel ordinary before range shows up.",workedExample:{id:"d7-ex",title:"The shape of part (a) — then close this and write your own",code:`n = int("4")
m = int("9")
total = n + m
print(total)
if total >= 10:
    print("big")
else:
    print("small")`,subgoals:[{lineStart:1,lineEnd:2,label:"two converted numbers"},{lineStart:3,lineEnd:4,label:"compute and show"},{lineStart:5,lineEnd:8,label:"branch on the result"}],whyItMatters:"Your job in (a) is this shape with input() instead of quoted digits. This example is a map, not a file to copy forever.",precomputedOutput:`13
big`}},see:{predict:{id:"d7-p4",kind:"predict",conceptIds:["input.str"],title:"Predict 4: strings from the keyboard",prompt:"Pass bar (b): if a and b came from input() without int(), what prints?",estimatedMinutes:2,hintLadder:t({nudge:"input() always hands you text. int() is what turns that text into a number.",clue:"Keep the text as text until you actually need a number, then wrap it in int(). Not this: 7; 3 4.",partial:`The matching choice for “Predict 4: strings from the keyboard” is:
34`,full:`Predict 4: strings from the keyboard
Keep the text as text until you actually need a number, then wrap it in int().

Answer:
34`}),predict:{code:`a = "3"
b = "4"
print(a + b)`,choices:[{id:"a",text:"34",correct:!0},{id:"b",text:"7",misconceptionId:"input.str"},{id:"c",text:"3 4",misconceptionId:"input.str"}]}},investigate:[{id:"d7-p5",kind:"predict",conceptIds:["assign.eq"],title:"Predict 5: conditionals, = vs ==",prompt:"Pass bar (b): this snippet is supposed to print match. What actually happens?",estimatedMinutes:2,hintLadder:t({nudge:"One = stores a value. Two == asks whether two values match.",clue:"Apply the lesson idea to “Predict 5: conditionals, = vs ==”. Not this: match, because = means equals here.; nothing, n is not 5.",partial:`The matching choice for “Predict 5: conditionals, = vs ==” is:
SyntaxError — if cannot assign with =.`,full:`Predict 5: conditionals, = vs ==
One = stores a value. Two == asks whether two values match.

Answer:
SyntaxError — if cannot assign with =.`}),predict:{code:`n = 5
if n = 5:
    print("match")`,choices:[{id:"a",text:"SyntaxError — if cannot assign with =.",correct:!0},{id:"b",text:"match, because = means equals here.",misconceptionId:"assign.eq"},{id:"c",text:"nothing, n is not 5",misconceptionId:"assign.eq"}]}}]},try:[{id:"d7-prog",kind:"blank",conceptIds:["checkpoint.d7"],title:"(a) Two inputs, convert, compute, branch",prompt:"Pass bar (a): from a blank editor, no prompt text. Read two integers. Print their product. Then if that product is at least 20 print big, else print small. Tests include the boundary 4 and 5 (product 20 → big).",estimatedMinutes:10,fromScratch:!0,starterCode:"",tests:[{id:"t1",stdin:`3
7
`,expectedStdout:`21
big
`},{id:"t2",stdin:`2
3
`,expectedStdout:`6
small
`,hide:!0},{id:"t3",stdin:`4
5
`,expectedStdout:`20
big
`,hide:!0}],referenceSolution:`a = int(input())
b = int(input())
product = a * b
print(product)
if product >= 20:
    print("big")
else:
    print("small")`,hintLadder:t({nudge:"Convert input with int() before math, compare with ==, and indent only the branch body.",clue:"Apply the lesson idea to “(a) Two inputs, convert, compute, branch”. Pass bar (a): from a blank editor, no prompt text. Read two integers. Print their product. Then if that product is at least 20 print big…",partial:`A line from this solution:
print(product)`,full:`(a) Two inputs, convert, compute, branch
Convert input with int() before math, compare with ==, and indent only the branch body.

Answer:
a = int(input())
b = int(input())
product = a * b
print(product)
if product >= 20:
    print("big")
else:
    print("small")`})},{id:"d7-fix-syn",kind:"fix-bug",conceptIds:["quote.mix"],title:"(c) Syntax bug: missing quotes",prompt:"Pass bar (c), syntax: this should print Ready. It has a SyntaxError. Fix it — you have a few attempts.",estimatedMinutes:4,starterCode:"print(Ready)",bugDescription:"quote.mix: Ready is an undefined name; quotes mark the string.",tests:[{id:"t1",expectedStdout:`Ready
`}],referenceSolution:'print("Ready")',hintLadder:t({nudge:"A string starts and ends with the same quote mark.",clue:"Apply the lesson idea to “(c) Syntax bug: missing quotes”. Pass bar (c), syntax: this should print Ready. It has a SyntaxError. Fix it — you have a few attempts.",partial:`A line from this solution:
print("Ready")`,full:`(c) Syntax bug: missing quotes
A string starts and ends with the same quote mark.

Answer:
print("Ready")`})},{id:"d7-fix-log",kind:"fix-bug",conceptIds:["if.else"],title:"(c) Logic bug: the pass mark is wrong",prompt:"Pass bar (c), logic: read one integer (no prompt). Print pass if the score is at least 10, otherwise retry. 10 currently fails because the comparison is too strict. Tests type 10, 9, and 11.",estimatedMinutes:5,starterCode:`score = int(input())
if score > 10:
    print("pass")
else:
    print("retry")`,bugDescription:"Logic: > 10 misses the pass bar of 10. Use >= 10.",tests:[{id:"t1",stdin:`10
`,expectedStdout:`pass
`},{id:"t2",stdin:`9
`,expectedStdout:`retry
`,hide:!0},{id:"t3",stdin:`11
`,expectedStdout:`pass
`,hide:!0}],referenceSolution:`score = int(input())
if score >= 10:
    print("pass")
else:
    print("retry")`,hintLadder:t({nudge:"if chooses one indented path. == compares; = stores.",clue:"Apply the lesson idea to “(c) Logic bug: the pass mark is wrong”. Pass bar (c), logic: read one integer (no prompt). Print pass if the score is at least 10, otherwise retry. 10 currently fails because the…",partial:`A line from this solution:
if score >= 10:`,full:`(c) Logic bug: the pass mark is wrong
if chooses one indented path. == compares; = stores.

Answer:
score = int(input())
if score >= 10:
    print("pass")
else:
    print("retry")`})},{id:"d7-x",kind:"blank",conceptIds:["checkpoint.d7"],title:"Review transfer: hostel nights",prompt:"Same skills, travel story. Read nights then guests as ints. Print nights * guests (bed-nights). If that total is greater than 5 print busy, else print quiet. Tests: 2 and 4; 1 and 2.",estimatedMinutes:6,fromScratch:!0,isTransfer:!0,transferOf:"d7-prog",contextTag:"travel",tests:[{id:"t1",stdin:`2
4
`,expectedStdout:`8
busy
`},{id:"t2",stdin:`1
2
`,expectedStdout:`2
quiet
`,hide:!0}],referenceSolution:`nights = int(input())
guests = int(input())
total = nights * guests
print(total)
if total > 5:
    print("busy")
else:
    print("quiet")`,hintLadder:t({nudge:"Convert input with int() before math, compare with ==, and indent only the branch body.",clue:"Apply the lesson idea to “Review transfer: hostel nights”. Same skills, travel story. Read nights then guests as ints. Print nights * guests (bed-nights). If that total is greater than 5 print busy…",partial:`A line from this solution:
print(total)`,full:`Review transfer: hostel nights
Convert input with int() before math, compare with ==, and indent only the branch body.

Answer:
nights = int(input())
guests = int(input())
total = nights * guests
print(total)
if total > 5:
    print("busy")
else:
    print("quiet")`})}],makeItYours:{id:"d7-make",kind:"blank",conceptIds:["checkpoint.d7"],title:"Your own two-number gate",prompt:"Read two integers (no prompts). Print a number you compute, then print yes or no based on an if/else of your choosing. Tests type 6 then 3 so input() can finish.",estimatedMinutes:5,fromScratch:!0,contextTag:"personal",tests:[{id:"t1",stdin:`6
3
`,expectedStdoutContains:[`
`]}],referenceSolution:`a = int(input())
b = int(input())
print(a + b)
if a + b >= 5:
    print("yes")
else:
    print("no")`,hintLadder:t({nudge:"Convert input with int() before math, compare with ==, and indent only the branch body.",clue:"Apply the lesson idea to “Your own two-number gate”. Read two integers (no prompts). Print a number you compute, then print yes or no based on an if/else of your choosing. Tests type 6 then 3…",partial:`A line from this solution:
print(a + b)`,full:`Your own two-number gate
Convert input with int() before math, compare with ==, and indent only the branch body.

Answer:
a = int(input())
b = int(input())
print(a + b)
if a + b >= 5:
    print("yes")
else:
    print("no")`}),explainBack:{prompt:"Name the four pass-bar tickets in your own words.",keyIdeas:["program","predict","bugs","explain"]}},recap:{bullets:["input() is text; int() converts before math.","/ floats; // groups; % leftover.","if uses == and an indented body; else is the other path.","Quotes mark strings; a missing pair is a syntax error."],explainBack:{prompt:"What four things did the pass bar ask you to show today?",keyIdeas:["convert","compute","branch","explain"]},masteryCheck:[{id:"d7-explain",kind:"explain",conceptIds:["input.str"],title:"(d) Why int() after input()",prompt:"Pass bar (d): in two or three sentences, explain why input() needs int() before you add or compare as a number. A tutor should hear that the keyboard gives text, and that int() converts it.",estimatedMinutes:3,hintLadder:t({nudge:"input() always hands you text. int() is what turns that text into a number.",clue:"Keep the text as text until you actually need a number, then wrap it in int(). Pass bar (d): in two or three sentences, explain why input() needs int() before you add or compare as a number. A tutor should hear that…",partial:"Mention string, text, int, convert when you explain “(d) Why int() after input()”.",full:"Pass bar (d): in two or three sentences, explain why input() needs int() before you add or compare as a number. A tutor should hear that the keyboard gives text, and that int() converts it. A clear answer mentions string, text, int, convert."}),keywordRule:["string","text","int","convert"],explainBack:{prompt:"input() returns text. int() builds a number you can compute with.",keyIdeas:["string","text","int","convert"]}},{id:"d7-c2",kind:"mcq",conceptIds:["and.or.chain"],title:"Week 1 trap, still live",prompt:"if n == 1 or 2: is wrong because…",estimatedMinutes:1,hintLadder:t({nudge:"and stops when it sees a false value. or stops when it sees a true value.",clue:"Apply the lesson idea to “Week 1 trap, still live”. Not this: it correctly means n is 1 or 2.; or is illegal in Python 3..",partial:`The matching choice for “Week 1 trap, still live” is:
it is (n == 1) or 2, and 2 is truthy.`,full:`Week 1 trap, still live
and stops when it sees a false value. or stops when it sees a true value.

Answer:
it is (n == 1) or 2, and 2 is truthy.`}),choices:[{id:"a",text:"it is (n == 1) or 2, and 2 is truthy.",correct:!0},{id:"b",text:"it correctly means n is 1 or 2.",misconceptionId:"and.or.chain"},{id:"c",text:"or is illegal in Python 3.",misconceptionId:"and.or.chain"}]},{id:"d7-c3",kind:"blank",conceptIds:["convert.int"],title:"Tiny convert check",prompt:"Read one integer (no prompt) and print it plus 2. Tests type 8.",estimatedMinutes:2,fromScratch:!0,tests:[{id:"t1",stdin:`8
`,expectedStdout:`10
`}],referenceSolution:`n = int(input())
print(n + 2)`,hintLadder:t({nudge:"Stay on this task only: Tiny convert check.",clue:"Apply the lesson idea to “Tiny convert check”. Read one integer (no prompt) and print it plus 2. Tests type 8.",partial:`A line from this solution:
print(n + 2)`,full:`Tiny convert check
Stay on this task only: Tiny convert check.

Answer:
n = int(input())
print(n + 2)`})}]},levelUp:[{id:"d7-lu",kind:"explain",conceptIds:["checkpoint.d7"],title:"Teach yesterday's adventure",prompt:"In two sentences, tell a friend how a Mad Libs line and an if/else fork are the same program shape as today's part (a).",estimatedMinutes:8,keywordRule:["input","if","print"],hintLadder:t({nudge:"Convert input with int() before math, compare with ==, and indent only the branch body.",clue:"Apply the lesson idea to “Teach yesterday's adventure”. In two sentences, tell a friend how a Mad Libs line and an if/else fork are the same program shape as today's part (a).",partial:"Mention input, if, print when you explain “Teach yesterday's adventure”.",full:"In two sentences, tell a friend how a Mad Libs line and an if/else fork are the same program shape as today's part (a). A clear answer mentions input, if, print."}),explainBack:{prompt:"input, names, one question, two prints.",keyIdeas:["input","if","print"]}}],tutor:{simpler:"Four tickets: write the two-input program, answer five predicts, fix quotes and the >= bug, then explain that input() is text.",anotherExample:{id:"d7-ex2",title:"Bakery version of (a)",code:`boxes = int("4")
extra = int("3")
total = boxes * 5 + extra
print(total)
if total >= 20:
    print("big")
else:
    print("small")`,subgoals:[{lineStart:1,lineEnd:3,label:"convert and compute muffins"},{lineStart:4,lineEnd:7,label:"print then branch"}],whyItMatters:"Same checkpoint skill, bakery instead of a generic product.",precomputedOutput:`23
big`},reviewYesterday:"The adventure was the dress rehearsal: input, names, if/else. Today those pieces sit on a clipboard."}};export{n as day07};
