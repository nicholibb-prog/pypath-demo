import{l as t}from"./ladder-ceRaOLKc.js";const n={id:17,week:3,kind:"lesson",title:"String methods",subtitle:"Clean ticket codes without rewriting the old text",skills:["str-methods","immutability","strip-replace"],conceptIds:["str.methods","str.immutable"],estimatedMinutes:{core:42,levelUp:12},warmup:[{id:"d17-w1",kind:"predict",conceptIds:["func.scope.global"],title:"Yesterday",prompt:"What does this code print? Read every line, then pick the matching output.",estimatedMinutes:1,hintLadder:t({nudge:"A name assigned inside a function stays inside that function unless you pass it back.",clue:"Apply the lesson idea to “Yesterday”. Not this: 0; Error.",partial:`The matching choice for “Yesterday” is:
4`,full:`Yesterday
A name assigned inside a function stays inside that function unless you pass it back.

Answer:
4`}),predict:{code:`x = 4
def f():
    x = 0
f()
print(x)`,choices:[{id:"a",text:"4",correct:!0},{id:"b",text:"0",misconceptionId:"func.scope.global"},{id:"c",text:"Error",misconceptionId:"str.immutable"}]}},{id:"d17-w2",kind:"mcq",conceptIds:["str.immutable"],title:"Does upper change s?",prompt:"After s = 'cat'; s.upper(); print(s) — what prints?",estimatedMinutes:1,hintLadder:t({nudge:"Stay on this task only: Does upper change s?.",clue:"Apply the lesson idea to “Does upper change s?”. Not this: CAT — methods edit the string in place.; Error.",partial:`The matching choice for “Does upper change s?” is:
cat — upper returned a new string you ignored.`,full:`Does upper change s?
Stay on this task only: Does upper change s?.

Answer:
cat — upper returned a new string you ignored.`}),choices:[{id:"a",text:"cat — upper returned a new string you ignored.",correct:!0},{id:"b",text:"CAT — methods edit the string in place.",misconceptionId:"str.immutable"},{id:"c",text:"Error",misconceptionId:"str.immutable"}]},{id:"d17-w3",kind:"mcq",conceptIds:["str.concat.num"],title:"Room numbers",prompt:"How do you glue 'Gate ' and 12?",estimatedMinutes:1,hintLadder:t({nudge:"You cannot glue a number onto a string with +. Convert with str() or use an f-string.",clue:"Convert the number, or use an f-string, before you join it to text. Not this: 'Gate ' + 12; Gate + 12 without quotes.",partial:`The matching choice for “Room numbers” is:
'Gate ' + str(12)  or  f'Gate {12}'`,full:`Room numbers
Convert the number, or use an f-string, before you join it to text.

Answer:
'Gate ' + str(12)  or  f'Gate {12}'`}),choices:[{id:"a",text:"'Gate ' + str(12)  or  f'Gate {12}'",correct:!0},{id:"b",text:"'Gate ' + 12",misconceptionId:"str.concat.num"},{id:"c",text:"Gate + 12 without quotes",misconceptionId:"str.concat.num"}]},{id:"d17-w4",kind:"predict",conceptIds:["str.methods"],title:"strip",prompt:"What does this code print? Read every line, then pick the matching output.",estimatedMinutes:1,hintLadder:t({nudge:"Stay on this task only: strip.",clue:"Apply the lesson idea to “strip”. Not this: LIS; lis.",partial:`The matching choice for “strip” is:
LIS`,full:`strip
Stay on this task only: strip.

Answer:
LIS`}),predict:{code:`code = "  LIS  "
print(code.strip())`,choices:[{id:"a",text:"LIS",correct:!0},{id:"b",text:"  LIS  ",misconceptionId:"str.immutable"},{id:"c",text:"lis",misconceptionId:"str.immutable"}]}}],learn:{bigIdea:"A string is frozen text. Methods build a new string; you keep it by assigning.",plainEnglish:"Airport codes come in messy: spaces, mixed case. code.strip() returns a trimmed copy. code.upper() returns a loud copy. If you do not write code = code.strip(), the name still points at the messy original. replace('OSL', ' hel ') works the same way — new string, old string unchanged. Adding 'Gate ' + 12 crashes; convert the number or use an f-string.",analogy:{setup:"A passport photo is printed. Stamping a photocopy does not mark the original photo.",mapping:"The original photo is the str object. Each method is a photocopy machine. Rebinding is putting the photocopy back in the sleeve."},whyItMatters:"User input, file lines, and JSON text all need strip/upper/replace before you compare them.",workedExample:{id:"d17-ex",title:"Normalize a ticket code",code:`code = "  osl  "
code = code.strip()
code = code.upper()
print(code)
print("Gate " + str(12))`,subgoals:[{lineStart:1,lineEnd:3,label:"trim then capitalize; store each new string"},{lineStart:4,lineEnd:5,label:"show OSL and a glued gate label"}],whyItMatters:"Without the assignments, print(code) would still show spaces and lowercase.",precomputedOutput:`OSL
Gate 12`,precomputedTrace:[{line:1,locals:{code:"'  osl  '"},stdout:""},{line:2,locals:{code:"'osl'"},stdout:""},{line:3,locals:{code:"'OSL'"},stdout:""},{line:4,locals:{code:"'OSL'"},stdout:`OSL
`},{line:5,locals:{code:"'OSL'"},stdout:`OSL
Gate 12
`}]}},see:{predict:{id:"d17-pred",kind:"predict",conceptIds:["str.immutable"],title:"Predict before you run",prompt:"What does this code print? Read every line, then pick the matching output.",estimatedMinutes:2,hintLadder:t({nudge:"Stay on this task only: Predict before you run.",clue:"Apply the lesson idea to “Predict before you run”. Not this: bat; Error.",partial:`The matching choice for “Predict before you run” is:
cat`,full:`Predict before you run
Stay on this task only: Predict before you run.

Answer:
cat`}),predict:{code:`s = "cat"
s.replace("c", "b")
print(s)`,choices:[{id:"a",text:"cat",correct:!0},{id:"b",text:"bat",misconceptionId:"str.immutable"},{id:"c",text:"Error",misconceptionId:"str.immutable"}]}},investigate:[{id:"d17-inv",kind:"mcq",conceptIds:["fstring.quote"],title:"f-strings",prompt:"name = 'Dev'. What does print('hi {name}') show?",estimatedMinutes:2,hintLadder:t({nudge:"An f-string evaluates {name} inside the quotes. Without the f, the braces stay as text.",clue:"Apply the lesson idea to “f-strings”. Not this: hi Dev; Error.",partial:`The matching choice for “f-strings” is:
hi {name} — no f prefix, braces stay literal.`,full:`f-strings
An f-string evaluates {name} inside the quotes. Without the f, the braces stay as text.

Answer:
hi {name} — no f prefix, braces stay literal.`}),choices:[{id:"a",text:"hi {name} — no f prefix, braces stay literal.",correct:!0},{id:"b",text:"hi Dev",misconceptionId:"fstring.quote"},{id:"c",text:"Error",misconceptionId:"fstring.quote"}]}]},try:[{id:"d17-parsons",kind:"parsons",conceptIds:["str.immutable"],title:"Clean then shout",prompt:"Strip, then upper, storing each result, then print.",estimatedMinutes:5,hintLadder:t({nudge:"Stay on this task only: Clean then shout.",clue:"Apply the lesson idea to “Clean then shout”. Strip, then upper, storing each result, then print.",partial:`A line from this solution:
print(code)`,full:`Clean then shout
Stay on this task only: Clean then shout.

Answer:
code = "  hel  "
code = code.strip()
code = code.upper()
print(code)`}),parsons:{blocks:[{id:"p1",text:'code = "  hel  "',indent:0},{id:"p2",text:"code = code.strip()",indent:0},{id:"p3",text:"code = code.upper()",indent:0},{id:"p4",text:"print(code)",indent:0},{id:"p5",text:"code.upper()",indent:0,distractor:!0,misconceptionId:"str.immutable"},{id:"p6",text:'print("Gate " + 2)',indent:0,distractor:!0,misconceptionId:"str.concat.num"}],solution:["p1","p2","p3","p4"]}},{id:"d17-fix",kind:"fix-bug",conceptIds:["str.immutable"],title:"The stamp that vanished",prompt:"Print HEL. The upper call currently does not stick.",estimatedMinutes:4,starterCode:`code = "hel"
code.upper()
print(code)`,bugDescription:"str.immutable: upper returns a new string. Rebind code = code.upper().",tests:[{id:"t1",expectedStdout:`HEL
`}],referenceSolution:`code = "hel"
code = code.upper()
print(code)`,hintLadder:t({nudge:"Stay on this task only: The stamp that vanished.",clue:"Apply the lesson idea to “The stamp that vanished”. Print HEL. The upper call currently does not stick.",partial:`A line from this solution:
code = code.upper()`,full:`The stamp that vanished
Stay on this task only: The stamp that vanished.

Answer:
code = "hel"
code = code.upper()
print(code)`})},{id:"d17-blank",kind:"blank",conceptIds:["str.methods"],title:"From scratch: boarding pass",prompt:"Start with raw = '  lis-12  '. Strip it, upper it, then print the cleaned code.",estimatedMinutes:6,fromScratch:!0,starterCode:"",tests:[{id:"t1",expectedStdout:`LIS-12
`}],referenceSolution:`raw = "  lis-12  "
code = raw.strip().upper()
print(code)`,hintLadder:t({nudge:"Stay on this task only: From scratch: boarding pass.",clue:"Apply the lesson idea to “From scratch: boarding pass”. Start with raw = ' lis-12 '. Strip it, upper it, then print the cleaned code.",partial:`A line from this solution:
print(code)`,full:`From scratch: boarding pass
Stay on this task only: From scratch: boarding pass.

Answer:
raw = "  lis-12  "
code = raw.strip().upper()
print(code)`})},{id:"d17-x",kind:"blank",conceptIds:["str.methods"],title:"Transfer: recipe title",prompt:"dish = '  spiced lentils  '. Strip and title-case it, then print.",estimatedMinutes:5,fromScratch:!0,isTransfer:!0,transferOf:"d17-blank",tests:[{id:"t1",expectedStdout:`Spiced Lentils
`}],referenceSolution:`dish = "  spiced lentils  "
print(dish.strip().title())`,hintLadder:t({nudge:"Stay on this task only: Transfer: recipe title.",clue:"Apply the lesson idea to “Transfer: recipe title”. dish = ' spiced lentils '. Strip and title-case it, then print.",partial:`A line from this solution:
print(dish.strip().title())`,full:`Transfer: recipe title
Stay on this task only: Transfer: recipe title.

Answer:
dish = "  spiced lentils  "
print(dish.strip().title())`})}],makeItYours:{id:"d17-make",kind:"blank",conceptIds:["str.methods"],title:"Your city code",prompt:"Store a messy city or airport code with spaces. Print the stripped uppercase version.",estimatedMinutes:5,fromScratch:!0,contextTag:"travel",tests:[{id:"t1",expectedStdoutContains:[`
`]}],referenceSolution:`raw = "  nbo  "
print(raw.strip().upper())`,hintLadder:t({nudge:"Stay on this task only: Your city code.",clue:"Apply the lesson idea to “Your city code”. Store a messy city or airport code with spaces. Print the stripped uppercase version.",partial:`A line from this solution:
print(raw.strip().upper())`,full:`Your city code
Stay on this task only: Your city code.

Answer:
raw = "  nbo  "
print(raw.strip().upper())`}),explainBack:{prompt:"Why does s.replace(...) alone leave s the same?",keyIdeas:["new","string","rebind"]}},recap:{bullets:["Strings are immutable; methods return new strings.","Capture with s = s.strip() (or chain strip().upper()).","Glue numbers with str(n) or f-strings, not + on mixed types."],explainBack:{prompt:"Fix: print('Room ' + 12)",keyIdeas:["str","f-string","types"]},masteryCheck:[{id:"d17-c1",kind:"predict",conceptIds:["str.immutable"],title:"Predict",prompt:"What does this code print? Choose the output that matches a careful trace.",estimatedMinutes:1,hintLadder:t({nudge:"Stay on this task only: Predict.",clue:"Apply the lesson idea to “Predict”. Not this: hi; HI.",partial:`The matching choice for “Predict” is:
Hi`,full:`Predict
Stay on this task only: Predict.

Answer:
Hi`}),predict:{code:`s = "Hi"
s.lower()
print(s)`,choices:[{id:"a",text:"Hi",correct:!0},{id:"b",text:"hi",misconceptionId:"str.immutable"},{id:"c",text:"HI",misconceptionId:"str.immutable"}]}},{id:"d17-c2",kind:"fix-bug",conceptIds:["str.concat.num"],title:"Gate glue",prompt:"Print Gate 7 using the number 7, not the character inside quotes for the 7.",estimatedMinutes:3,starterCode:`n = 7
print("Gate " + n)`,bugDescription:"str.concat.num: convert with str(n) or an f-string.",tests:[{id:"t1",expectedStdout:`Gate 7
`}],referenceSolution:`n = 7
print("Gate " + str(n))`,hintLadder:t({nudge:"You cannot glue a number onto a string with +. Convert with str() or use an f-string.",clue:"Convert the number, or use an f-string, before you join it to text. Print Gate 7 using the number 7, not the character inside quotes for the 7.",partial:`A line from this solution:
print("Gate " + str(n))`,full:`Gate glue
Convert the number, or use an f-string, before you join it to text.

Answer:
n = 7
print("Gate " + str(n))`})},{id:"d17-c3",kind:"blank",conceptIds:["str.methods"],title:"replace a code",prompt:"s = 'OSL-HEL'. Replace HEL with CPH and print.",estimatedMinutes:2,fromScratch:!0,tests:[{id:"t1",expectedStdout:`OSL-CPH
`}],referenceSolution:`s = "OSL-HEL"
print(s.replace("HEL", "CPH"))`,hintLadder:t({nudge:"Stay on this task only: replace a code.",clue:"Apply the lesson idea to “replace a code”. s = 'OSL-HEL'. Replace HEL with CPH and print.",partial:`A line from this solution:
print(s.replace("HEL", "CPH"))`,full:`replace a code
Stay on this task only: replace a code.

Answer:
s = "OSL-HEL"
print(s.replace("HEL", "CPH"))`})}]},levelUp:[{id:"d17-lu",kind:"blank",conceptIds:["str.methods"],title:"split a route",prompt:"route = 'OSL-LIS-NBO'. Split on '-' and print the list of codes.",estimatedMinutes:8,fromScratch:!0,tests:[{id:"t1",expectedStdout:`['OSL', 'LIS', 'NBO']
`}],referenceSolution:`route = "OSL-LIS-NBO"
print(route.split("-"))`,hintLadder:t({nudge:"Stay on this task only: split a route.",clue:"Apply the lesson idea to “split a route”. route = 'OSL-LIS-NBO'. Split on '-' and print the list of codes.",partial:`A line from this solution:
print(route.split("-"))`,full:`split a route
Stay on this task only: split a route.

Answer:
route = "OSL-LIS-NBO"
print(route.split("-"))`})}],tutor:{simpler:"upper does not tattoo the string. It hands you a new one. Save it if you care.",anotherExample:{id:"d17-ex2",title:"Playlist cleanup",code:`title = "  night bus  "
print(title.strip().title())`,subgoals:[{lineStart:1,lineEnd:1,label:"messy title"},{lineStart:2,lineEnd:2,label:"trim and title-case in one chain"}],whyItMatters:"Same immutability, music instead of tickets.",precomputedOutput:"Night Bus"},reviewYesterday:"Scope taught you that assignment makes a new local name. String methods assign a new object on purpose."}};export{n as day17};
