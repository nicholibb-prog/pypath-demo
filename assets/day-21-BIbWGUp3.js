import{l as e}from"./ladder-ceRaOLKc.js";const t=e({nudge:"Split work into small functions that return values. Catch FileNotFoundError. Fix three planted bugs in the long file.",clue:"clean(line) returns stripped text. load(path) returns a list. count(rows, word) returns an int. report(n) prints.",partial:`def load(path):
    try:
        with open(path) as f:
            return [line.strip() for line in f if line.strip()]
    except FileNotFoundError:
        return []`,full:"Checkpoint d21: five predicts, a 3–5 function decomposition, a playlist transfer of the same decompose pattern, and a ~30-line debug with off-by-one, print-vs-return, and a bare except."}),r={id:21,week:3,kind:"checkpoint",checkpoint:"d21",title:"Checkpoint: functions, files, debug",subtitle:"Five predicts, a decomposition, three bugs",skills:["checkpoint","functions","files","debugging"],conceptIds:["checkpoint.d21","func.return","except.handle"],estimatedMinutes:{core:45,levelUp:10},warmup:[{id:"d21-p1",kind:"predict",conceptIds:["func.print.return"],title:"Predict 1: print vs return",prompt:"What does the second print show?",estimatedMinutes:1,hintLadder:t,predict:{code:`def inc(n):
    print(n + 1)
x = inc(3)
print(x)`,choices:[{id:"a",text:"4 then None",correct:!0},{id:"b",text:"4 then 4",misconceptionId:"func.print.return"},{id:"c",text:"only None",misconceptionId:"print.sep.concat"}]}},{id:"d21-p2",kind:"predict",conceptIds:["func.scope.global"],title:"Predict 2: scope",prompt:"What prints?",estimatedMinutes:1,hintLadder:t,predict:{code:`n = 5
def bump():
    n = 6
bump()
print(n)`,choices:[{id:"a",text:"5",correct:!0},{id:"b",text:"6",misconceptionId:"func.scope.global"},{id:"c",text:"Error",misconceptionId:"func.scope.global"}]}},{id:"d21-p3",kind:"predict",conceptIds:["str.immutable"],title:"Predict 3: strings",prompt:"What prints?",estimatedMinutes:1,hintLadder:t,predict:{code:`s = "walk"
s.upper()
print(s)`,choices:[{id:"a",text:"walk",correct:!0},{id:"b",text:"WALK",misconceptionId:"str.immutable"},{id:"c",text:"Walk",misconceptionId:"str.immutable"}]}},{id:"d21-p4",kind:"predict",conceptIds:["except.handle"],title:"Predict 4: missing file",prompt:"ghost.txt does not exist. Output?",estimatedMinutes:1,hintLadder:t,predict:{code:`try:
    open("ghost.txt").read()
except FileNotFoundError:
    print("nope")`,choices:[{id:"a",text:"nope",correct:!0},{id:"b",text:"crash",misconceptionId:"except.bare"},{id:"c",text:"None",misconceptionId:"dict.key.missing"}]}}],learn:{bigIdea:"A checkpoint asks you to decompose, to catch a missing file, and to repair three realistic bugs.",plainEnglish:"You already have the tools: functions that return, with open, FileNotFoundError, range that stops before len+1, and print that is not return. Today they share one screen. The long debug file has three planted mistakes tagged to week-3 misconceptions. Read it like a detective: what should each function hand back?",analogy:{setup:"A studio session: click track (predicts), then record the song in sections (functions), then fix three bad takes.",mapping:"Predicts are listening. Decomposition is tracking. Debug is the punch-in."},whyItMatters:"Week 4 is nested data, JSON, tests, and a capstone. Leaky returns will haunt all of it.",workedExample:{id:"d21-ex",title:"The shape of a four-function loader",code:`def clean(line):
    return line.strip()

def load(path):
    try:
        with open(path) as f:
            return [clean(l) for l in f if clean(l)]
    except FileNotFoundError:
        return []

def count(rows, word):
    n = 0
    for row in rows:
        if row == word:
            n = n + 1
    return n

def report(n):
    print("walks", n)`,subgoals:[{lineStart:1,lineEnd:2,label:"clean returns text"},{lineStart:4,lineEnd:9,label:"load returns a list or []"},{lineStart:11,lineEnd:16,label:"count returns an int"},{lineStart:18,lineEnd:19,label:"report prints"}],whyItMatters:"Four jobs, four functions. Only report prints.",precomputedOutput:""}},see:{predict:{id:"d21-p5",kind:"predict",conceptIds:["offby.len"],title:"Predict 5: extra index",prompt:"xs has two items. What happens?",estimatedMinutes:2,hintLadder:t,predict:{code:`xs = ["a", "b"]
for i in range(len(xs) + 1):
    print(xs[i])`,choices:[{id:"a",text:"prints a, b, then IndexError",correct:!0},{id:"b",text:"prints a and b only",misconceptionId:"offby.len"},{id:"c",text:"prints nothing",misconceptionId:"offby.len"}]}},investigate:[{id:"d21-inv",kind:"mcq",conceptIds:["func.call.paren"],title:"Did you call it?",prompt:"print(load) versus print(load('habits.txt'))",estimatedMinutes:2,hintLadder:t,choices:[{id:"a",text:"First shows the function; second runs it.",correct:!0},{id:"b",text:"Same output.",misconceptionId:"func.call.paren"},{id:"c",text:"print(load) reads the file.",misconceptionId:"func.call.paren"}]}]},try:[{id:"d21-decomp",kind:"blank",conceptIds:["checkpoint.d21"],title:"Decompose into 3–5 functions",prompt:"habits.txt has one word per line. Write at least three functions: clean(line) returns stripped lower text; load(path) returns a list of cleaned nonempty lines, or [] on FileNotFoundError; count_walks(rows) returns how many equal walk. Then load habits.txt, count, and print the integer only.",estimatedMinutes:12,fromScratch:!0,tests:[{id:"t1",files:{"habits.txt":`Walk
tea
walk
`},expectedStdout:`2
`},{id:"t2",expectedStdout:`0
`}],referenceSolution:`def clean(line):
    return line.strip().lower()

def load(path):
    rows = []
    try:
        with open(path) as f:
            for line in f:
                text = clean(line)
                if text:
                    rows.append(text)
        return rows
    except FileNotFoundError:
        return []

def count_walks(rows):
    n = 0
    for row in rows:
        if row == "walk":
            n = n + 1
    return n

rows = load("habits.txt")
print(count_walks(rows))`,hintLadder:t},{id:"d21-x-playlist",kind:"blank",conceptIds:["checkpoint.d21","except.handle"],title:"Transfer: playlist loop count",prompt:"Same skill as the habits decompose, new story. songs.txt has one word per line. Write clean(line), load(path) (return [] on FileNotFoundError), and count_loops(rows) for how many equal loop. Load songs.txt, count, print the integer only.",estimatedMinutes:8,fromScratch:!0,isTransfer:!0,transferOf:"d21-decomp",tests:[{id:"t1",files:{"songs.txt":`Loop
verse
loop
`},expectedStdout:`2
`},{id:"t2",expectedStdout:`0
`}],referenceSolution:`def clean(line):
    return line.strip().lower()

def load(path):
    rows = []
    try:
        with open(path) as f:
            for line in f:
                text = clean(line)
                if text:
                    rows.append(text)
        return rows
    except FileNotFoundError:
        return []

def count_loops(rows):
    n = 0
    for row in rows:
        if row == "loop":
            n = n + 1
    return n

rows = load("songs.txt")
print(count_loops(rows))`,hintLadder:t},{id:"d21-debug",kind:"fix-bug",conceptIds:["except.bare","offby.len","func.print.return"],title:"Debug: ~30 lines, three bugs",prompt:"habits.txt will contain walk and tea lines. The program should print exactly walks 2. Three bugs are planted, one each: name FileNotFoundError instead of a bare except; stop the loop at len(habits), not len+1; return the count from count_walks instead of printing it. Keep load, count, and report as three functions.",estimatedMinutes:12,bugDescription:"except.bare; offby.len (range last+1); func.print.return (count_walks prints and returns None).",starterCode:`def load_habits(path):
    rows = []
    try:
        with open(path) as f:
            for line in f:
                text = line.strip().lower()
                if text:
                    rows.append(text)
        return rows
    except:
        return []


def count_walks(habits):
    total = 0
    last = len(habits) + 1
    for i in range(last):
        if habits[i] == "walk":
            total = total + 1
    print(total)


def report(n):
    print("walks", n)


habits = load_habits("habits.txt")
n = count_walks(habits)
report(n)
`,tests:[{id:"t1",files:{"habits.txt":`walk
tea
walk
`},expectedStdout:`walks 2
`}],referenceSolution:`def load_habits(path):
    rows = []
    try:
        with open(path) as f:
            for line in f:
                text = line.strip().lower()
                if text:
                    rows.append(text)
        return rows
    except FileNotFoundError:
        return []


def count_walks(habits):
    total = 0
    for i in range(len(habits)):
        if habits[i] == "walk":
            total = total + 1
    return total


def report(n):
    print("walks", n)


habits = load_habits("habits.txt")
n = count_walks(habits)
report(n)
`,hintLadder:e({nudge:"Three bugs, one each: the except line, the range stop, and count_walks ending in print.",clue:"except FileNotFoundError. range(len(habits)) with no + 1. return total instead of print(total).",partial:`except FileNotFoundError:
    return []
for i in range(len(habits)):
    return total`,full:"Catch FileNotFoundError, loop with range(len(habits)), and return total from count_walks so report can print walks 2. Keep the three functions split."})}],makeItYours:{id:"d21-make",kind:"blank",conceptIds:["checkpoint.d21"],title:"Your word counter",prompt:"Same loader idea: a file words.txt (tests provide it) and a function that returns how many lines equal tea. Print that integer. Use FileNotFoundError → 0 if you like (not required here).",estimatedMinutes:6,fromScratch:!0,contextTag:"recipes",tests:[{id:"t1",files:{"words.txt":`tea
mint
tea
`},expectedStdout:`2
`}],referenceSolution:`def load(path):
    rows = []
    with open(path) as f:
        for line in f:
            rows.append(line.strip())
    return rows

def count_tea(rows):
    n = 0
    for row in rows:
        if row == "tea":
            n = n + 1
    return n

print(count_tea(load("words.txt")))`,hintLadder:t,explainBack:{prompt:"Name the three bugs from the long file.",keyIdeas:["except","range","return"]}},recap:{bullets:["Return values; print at the edges.","FileNotFoundError, not except:.","range(len(xs)+1) is an IndexError waiting."],explainBack:{prompt:"Why did count_walks printing total break report(n)?",keyIdeas:["None","return","print"]},masteryCheck:[{id:"d21-c1",kind:"mcq",conceptIds:["func.print.return"],title:"None on the scoreboard",prompt:"n = count_walks(rows) is None. Likely cause?",estimatedMinutes:1,hintLadder:t,choices:[{id:"a",text:"The function printed and never returned.",correct:!0},{id:"b",text:"print always returns the number.",misconceptionId:"func.print.return"},{id:"c",text:"None means the file was empty only.",misconceptionId:"func.print.return"}]},{id:"d21-c2",kind:"mcq",conceptIds:["except.bare"],title:"except:",prompt:"Bare except: is bad because…",estimatedMinutes:1,hintLadder:t,choices:[{id:"a",text:"it swallows bugs and interrupts.",correct:!0},{id:"b",text:"it is required for files.",misconceptionId:"except.bare"},{id:"c",text:"it only catches FileNotFoundError.",misconceptionId:"except.bare"}]},{id:"d21-c3",kind:"blank",conceptIds:["func.return"],title:"Tiny return check",prompt:"def twice(n) returns n * 2. Print twice(6).",estimatedMinutes:2,fromScratch:!0,tests:[{id:"t1",expectedStdout:`12
`}],referenceSolution:`def twice(n):
    return n * 2
print(twice(6))`,hintLadder:t}]},levelUp:[{id:"d21-lu",kind:"explain",conceptIds:["checkpoint.d21"],title:"How you hunt three bugs",prompt:"Describe your order: reproduce, locate, fix one, rerun. Two sentences.",estimatedMinutes:8,hintLadder:t,explainBack:{prompt:"Why fix return before celebrating the loop?",keyIdeas:["None","IndexError","except"]}}],tutor:{simpler:"Five quick predicts, then write small returning functions, then catch a missing file, then repair three known bugs in a longer script.",anotherExample:{id:"d21-ex2",title:"count without the bugs",code:`def count_walks(habits):
    total = 0
    for item in habits:
        if item == "walk":
            total = total + 1
    return total
print(count_walks(["walk", "tea"]))`,subgoals:[{lineStart:1,lineEnd:6,label:"loop items, not extra indexes"},{lineStart:7,lineEnd:7,label:"print the returned 1"}],whyItMatters:"Iterating the list directly avoids range(len+1).",precomputedOutput:"1"},reviewYesterday:"The expense file project was the dress rehearsal. Today you split it and debug it."}};export{r as day21};
