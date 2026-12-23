import{l as e}from"./ladder-ceRaOLKc.js";const n={id:19,week:3,kind:"lesson",title:"Files in the sandbox, and exceptions",subtitle:"Journal pages that might not exist yet",skills:["with-open","read-write","FileNotFoundError"],conceptIds:["file.read","file.write","except.handle"],estimatedMinutes:{core:38,levelUp:20},warmup:[{id:"d19-w1",kind:"predict",conceptIds:["mod.math"],title:"Yesterday",prompt:"What does this code print? Read every line, then pick the matching output.",estimatedMinutes:1,hintLadder:e({nudge:"Stay on this task only: Yesterday.",clue:"Apply the lesson idea to “Yesterday”. Not this: 1; 1.2.",partial:`The matching choice for “Yesterday” is:
2`,full:`Yesterday
Stay on this task only: Yesterday.

Answer:
2`}),predict:{code:`import math
print(math.ceil(1.2))`,choices:[{id:"a",text:"2",correct:!0},{id:"b",text:"1",misconceptionId:"int.div"},{id:"c",text:"1.2",misconceptionId:"int.div"}]}},{id:"d19-w2",kind:"mcq",conceptIds:["file.close"],title:"Why with?",prompt:"Why prefer with open(path) as f: over f = open(path)?",estimatedMinutes:1,hintLadder:e({nudge:"with open(...) closes the file for you, even when something inside fails.",clue:"Open the file with with so it closes when the block ends. Not this: open() already closes when you print.; with is only for writing, not reading..",partial:`The matching choice for “Why with?” is:
with closes the file even if an error happens.`,full:`Why with?
Open the file with with so it closes when the block ends.

Answer:
with closes the file even if an error happens.`}),choices:[{id:"a",text:"with closes the file even if an error happens.",correct:!0},{id:"b",text:"open() already closes when you print.",misconceptionId:"file.close"},{id:"c",text:"with is only for writing, not reading.",misconceptionId:"file.close"}]},{id:"d19-w3",kind:"mcq",conceptIds:["except.bare"],title:"Which except?",prompt:"The file might be missing. What should you catch?",estimatedMinutes:1,hintLadder:e({nudge:"Name the error you expect, such as FileNotFoundError. A bare except hides other bugs.",clue:"Catch the specific error the prompt names. Not this: except:; nothing — missing files return None.",partial:`The matching choice for “Which except?” is:
except FileNotFoundError:`,full:`Which except?
Catch the specific error the prompt names.

Answer:
except FileNotFoundError:`}),choices:[{id:"a",text:"except FileNotFoundError:",correct:!0},{id:"b",text:"except:",misconceptionId:"except.bare"},{id:"c",text:"nothing — missing files return None",misconceptionId:"dict.key.missing"}]}],learn:{bigIdea:"Files are extra memory on disk. with open reads or writes; try/except FileNotFoundError handles a missing path.",plainEnglish:"Your journal lives in notes.txt inside the sandbox. with open('notes.txt', 'w') as f: f.write('today: walk\\n') creates or overwrites. with open('notes.txt') as f: print(f.read()) shows it back. If you guess the wrong filename, Python raises FileNotFoundError — catch that specific type and print a friendly line. A bare except: hides bugs you still wanted to see.",analogy:{setup:"A paper notebook in a locker. with is borrowing the notebook and putting it back. FileNotFoundError is an empty locker.",mapping:"The locker is the sandbox path. write is ink. read is looking at the page. except is what you do when the locker is empty."},whyItMatters:"Tomorrow's project saves a habit or expense file. Week 4 capstone will too.",workedExample:{id:"d19-ex",title:"Write a journal line, then read it",code:`with open("notes.txt", "w") as f:
    f.write("today: walk\\n")
with open("notes.txt") as f:
    print(f.read())`,subgoals:[{lineStart:1,lineEnd:2,label:"open for write; ink one line"},{lineStart:3,lineEnd:4,label:"open for read; show the page"}],whyItMatters:"Two with blocks: one to write, one to read. Each closes its handle.",precomputedOutput:`today: walk
`,precomputedTrace:[{line:1,locals:{},stdout:""},{line:2,locals:{},stdout:""},{line:4,locals:{},stdout:`today: walk
`}]}},see:{predict:{id:"d19-pred",kind:"predict",conceptIds:["except.handle"],title:"Predict before you run",prompt:"nope.txt does not exist. What prints?",estimatedMinutes:2,hintLadder:e({nudge:"Stay on this task only: Predict before you run.",clue:"Apply the lesson idea to “Predict before you run”. Not this: crash with a long traceback; empty string.",partial:`The matching choice for “Predict before you run” is:
missing`,full:`Predict before you run
Stay on this task only: Predict before you run.

Answer:
missing`}),predict:{code:`try:
    open("nope.txt").read()
except FileNotFoundError:
    print("missing")`,choices:[{id:"a",text:"missing",correct:!0},{id:"b",text:"crash with a long traceback",misconceptionId:"except.bare"},{id:"c",text:"empty string",misconceptionId:"print.sep.concat"}]}},investigate:[{id:"d19-inv",kind:"mcq",conceptIds:["except.bare"],title:"Bare except is a net",prompt:"Why is except: a poor default?",estimatedMinutes:2,hintLadder:e({nudge:"Name the error you expect, such as FileNotFoundError. A bare except hides other bugs.",clue:"Catch the specific error the prompt names. Not this: It is the recommended sandbox style.; It only catches FileNotFoundError anyway..",partial:`The matching choice for “Bare except is a net” is:
It also catches interrupts and bugs you wanted to see.`,full:`Bare except is a net
Catch the specific error the prompt names.

Answer:
It also catches interrupts and bugs you wanted to see.`}),choices:[{id:"a",text:"It also catches interrupts and bugs you wanted to see.",correct:!0},{id:"b",text:"It is the recommended sandbox style.",misconceptionId:"except.bare"},{id:"c",text:"It only catches FileNotFoundError anyway.",misconceptionId:"except.bare"}]}]},try:[{id:"d19-fix",kind:"fix-bug",conceptIds:["except.bare"],title:"Too wide a net",prompt:"If the file is missing, print missing. Catch FileNotFoundError, not a bare except. Read journal.txt when it exists (tests provide it).",estimatedMinutes:5,starterCode:`try:
    with open("journal.txt") as f:
        print(f.read())
except:
    print("missing")`,bugDescription:"except.bare: name FileNotFoundError so other bugs still surface.",tests:[{id:"t1",files:{"journal.txt":`rain
`},expectedStdout:`rain
`},{id:"t2",expectedStdout:`missing
`}],referenceSolution:`try:
    with open("journal.txt") as f:
        print(f.read())
except FileNotFoundError:
    print("missing")`,hintLadder:e({nudge:"Name the error you expect, such as FileNotFoundError. A bare except hides other bugs.",clue:"Catch the specific error the prompt names. If the file is missing, print missing. Catch FileNotFoundError, not a bare except. Read journal.txt when it exists (tests provide it).",partial:`A line from this solution:
except FileNotFoundError:`,full:`Too wide a net
Catch the specific error the prompt names.

Answer:
try:
    with open("journal.txt") as f:
        print(f.read())
except FileNotFoundError:
    print("missing")`})},{id:"d19-blank",kind:"blank",conceptIds:["file.write"],title:"From scratch: write then read",prompt:"Write the text walk\\n into notes.txt using with open in write mode. Then read it back and print the contents.",estimatedMinutes:7,fromScratch:!0,starterCode:"",tests:[{id:"t1",expectedStdout:`walk
`}],referenceSolution:`with open("notes.txt", "w") as f:
    f.write("walk\\n")
with open("notes.txt") as f:
    print(f.read(), end="")`,hintLadder:e({nudge:"Stay on this task only: From scratch: write then read.",clue:"Apply the lesson idea to “From scratch: write then read”. Write the text walk\\n into notes.txt using with open in write mode. Then read it back and print the contents.",partial:`A line from this solution:
print(f.read(), end="")`,full:`From scratch: write then read
Stay on this task only: From scratch: write then read.

Answer:
with open("notes.txt", "w") as f:
    f.write("walk\\n")
with open("notes.txt") as f:
    print(f.read(), end="")`})},{id:"d19-x",kind:"blank",conceptIds:["except.handle"],title:"Transfer: missing playlist",prompt:"Try to open songs.txt and print its text. If FileNotFoundError, print no-playlist. Tests: one with a file, one without.",estimatedMinutes:6,fromScratch:!0,isTransfer:!0,transferOf:"d19-fix",tests:[{id:"t1",files:{"songs.txt":`night bus
`},expectedStdout:`night bus
`},{id:"t2",expectedStdout:`no-playlist
`}],referenceSolution:`try:
    with open("songs.txt") as f:
        print(f.read())
except FileNotFoundError:
    print("no-playlist")`,hintLadder:e({nudge:"Stay on this task only: Transfer: missing playlist.",clue:"Apply the lesson idea to “Transfer: missing playlist”. Try to open songs.txt and print its text. If FileNotFoundError, print no-playlist. Tests: one with a file, one without.",partial:`A line from this solution:
print(f.read())`,full:`Transfer: missing playlist
Stay on this task only: Transfer: missing playlist.

Answer:
try:
    with open("songs.txt") as f:
        print(f.read())
except FileNotFoundError:
    print("no-playlist")`})}],makeItYours:{id:"d19-make",kind:"blank",conceptIds:["file.write"],title:"One line about today",prompt:"Write a single line of your own into today.txt, then read and print it. Tests only require a newline in the output.",estimatedMinutes:5,fromScratch:!0,contextTag:"journal",tests:[{id:"t1",expectedStdoutContains:[`
`]}],referenceSolution:`with open("today.txt", "w") as f:
    f.write("tea and rain\\n")
with open("today.txt") as f:
    print(f.read())`,hintLadder:e({nudge:"Stay on this task only: One line about today.",clue:"Apply the lesson idea to “One line about today”. Write a single line of your own into today.txt, then read and print it. Tests only require a newline in the output.",partial:`A line from this solution:
print(f.read())`,full:`One line about today
Stay on this task only: One line about today.

Answer:
with open("today.txt", "w") as f:
    f.write("tea and rain\\n")
with open("today.txt") as f:
    print(f.read())`}),explainBack:{prompt:"Why catch FileNotFoundError instead of except:?",keyIdeas:["specific","bugs","interrupt"]}},recap:{bullets:["with open(...) as f: closes the file for you.","Write mode 'w' replaces the file; default open is read.","except FileNotFoundError: is the missing-page handler."],explainBack:{prompt:"What goes wrong if you never close a file and why with helps?",keyIdeas:["handle","cleanup","with"]},masteryCheck:[{id:"d19-c1",kind:"predict",conceptIds:["file.read"],title:"Predict",prompt:"After writing hi\\n and reading, output?",estimatedMinutes:1,hintLadder:e({nudge:"Stay on this task only: Predict.",clue:"Apply the lesson idea to “Predict”. Not this: t.txt; nothing.",partial:`The matching choice for “Predict” is:
hi`,full:`Predict
Stay on this task only: Predict.

Answer:
hi`}),predict:{code:`with open("t.txt", "w") as f:
    f.write("hi\\n")
with open("t.txt") as f:
    print(f.read())`,choices:[{id:"a",text:"hi",correct:!0},{id:"b",text:"t.txt",misconceptionId:"file.close"},{id:"c",text:"nothing",misconceptionId:"except.bare"}]}},{id:"d19-c2",kind:"mcq",conceptIds:["file.close"],title:"print does not close",prompt:"True or false: printing a file object closes it.",estimatedMinutes:1,hintLadder:e({nudge:"with open(...) closes the file for you, even when something inside fails.",clue:"Open the file with with so it closes when the block ends. Not this: True — print is enough.; Only in write mode..",partial:`The matching choice for “print does not close” is:
False — use with or f.close().`,full:`print does not close
Open the file with with so it closes when the block ends.

Answer:
False — use with or f.close().`}),choices:[{id:"a",text:"False — use with or f.close().",correct:!0},{id:"b",text:"True — print is enough.",misconceptionId:"file.close"},{id:"c",text:"Only in write mode.",misconceptionId:"file.close"}]},{id:"d19-c3",kind:"blank",conceptIds:["except.handle"],title:"Friendly miss",prompt:"Try to read ghost.txt. On FileNotFoundError print gone.",estimatedMinutes:3,fromScratch:!0,tests:[{id:"t1",expectedStdout:`gone
`}],referenceSolution:`try:
    with open("ghost.txt") as f:
        print(f.read())
except FileNotFoundError:
    print("gone")`,hintLadder:e({nudge:"Stay on this task only: Friendly miss.",clue:"Apply the lesson idea to “Friendly miss”. Try to read ghost.txt. On FileNotFoundError print gone.",partial:`A line from this solution:
print(f.read())`,full:`Friendly miss
Stay on this task only: Friendly miss.

Answer:
try:
    with open("ghost.txt") as f:
        print(f.read())
except FileNotFoundError:
    print("gone")`})}]},levelUp:[{id:"d19-w4",kind:"predict",conceptIds:["except.handle"],title:"Missing page",prompt:"If notes.txt is absent, what prints?",estimatedMinutes:1,hintLadder:e({nudge:"Stay on this task only: Missing page.",clue:"Apply the lesson idea to “Missing page”. Not this: crash; None.",partial:`The matching choice for “Missing page” is:
empty`,full:`Missing page
Stay on this task only: Missing page.

Answer:
empty`}),predict:{code:`try:
    with open("nope.txt") as f:
        print(f.read())
except FileNotFoundError:
    print("empty")`,choices:[{id:"a",text:"empty",correct:!0},{id:"b",text:"crash",misconceptionId:"except.bare"},{id:"c",text:"None",misconceptionId:"func.print.return"}]}},{id:"d19-parsons",kind:"parsons",conceptIds:["file.read"],title:"Read or say missing",prompt:"Try to read notes.txt with with-open; on FileNotFoundError print missing.",estimatedMinutes:6,hintLadder:e({nudge:"Stay on this task only: Read or say missing.",clue:"Apply the lesson idea to “Read or say missing”. Try to read notes.txt with with-open; on FileNotFoundError print missing.",partial:`A line from this solution:
print(f.read())`,full:`Read or say missing
Stay on this task only: Read or say missing.

Answer:
try:
    with open("notes.txt") as f:
        print(f.read())
except FileNotFoundError:
    print("missing")`}),parsons:{blocks:[{id:"p1",text:"try:",indent:0},{id:"p2",text:'with open("notes.txt") as f:',indent:1},{id:"p3",text:"print(f.read())",indent:2},{id:"p4",text:"except FileNotFoundError:",indent:0},{id:"p5",text:'print("missing")',indent:1},{id:"p6",text:"except:",indent:0,distractor:!0,misconceptionId:"except.bare"},{id:"p7",text:'f = open("notes.txt")',indent:1,distractor:!0,misconceptionId:"file.close"}],solution:["p1","p2","p3","p4","p5"]}},{id:"d19-lu",kind:"blank",conceptIds:["file.write"],title:"Append a second thought",prompt:"Write 'one\\n' with 'w', then append 'two\\n' with 'a', then print the whole file.",estimatedMinutes:10,fromScratch:!0,tests:[{id:"t1",expectedStdout:`one
two
`}],referenceSolution:`with open("log.txt", "w") as f:
    f.write("one\\n")
with open("log.txt", "a") as f:
    f.write("two\\n")
with open("log.txt") as f:
    print(f.read(), end="")`,hintLadder:e({nudge:"Stay on this task only: Append a second thought.",clue:"Apply the lesson idea to “Append a second thought”. Write 'one\\n' with 'w', then append 'two\\n' with 'a', then print the whole file.",partial:`A line from this solution:
print(f.read(), end="")`,full:`Append a second thought
Stay on this task only: Append a second thought.

Answer:
with open("log.txt", "w") as f:
    f.write("one\\n")
with open("log.txt", "a") as f:
    f.write("two\\n")
with open("log.txt") as f:
    print(f.read(), end="")`})}],tutor:{simpler:"with open('name.txt') as f: then f.read() or f.write(...). If it might be missing, try and except FileNotFoundError.",anotherExample:{id:"d19-ex2",title:"Expense scrap",code:`with open("exp.txt", "w") as f:
    f.write("bus 3\\n")
with open("exp.txt") as f:
    print(f.read())`,subgoals:[{lineStart:1,lineEnd:2,label:"save a scrap"},{lineStart:3,lineEnd:4,label:"read it back"}],whyItMatters:"Same with-open, money instead of journal mood.",precomputedOutput:`bus 3
`},reviewYesterday:"Modules were toolboxes you import. Files are pages you open, then must close — with does that."}};export{n as day19};
