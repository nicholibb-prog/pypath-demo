import{l as e}from"./ladder-ceRaOLKc.js";const n={id:16,week:3,kind:"lesson",title:"Scope: frames, not mind-reading",subtitle:"The mixer knob inside the function is a different knob",skills:["scope","local-names","return-to-update"],conceptIds:["func.scope","func.return"],estimatedMinutes:{core:43,levelUp:12},warmup:[{id:"d16-w1",kind:"predict",conceptIds:["func.print.return"],title:"Yesterday",prompt:"What does this code print? Read every line, then pick the matching output.",estimatedMinutes:1,hintLadder:e({nudge:"print shows a value and gives back None. return hands the value to the caller.",clue:"If the function prints, the caller receives None. If it returns, the caller receives the value. Not this: None; 2.",partial:`The matching choice for “Yesterday” is:
3`,full:`Yesterday
If the function prints, the caller receives None. If it returns, the caller receives the value.

Answer:
3`}),predict:{code:`def inc(n):
    return n + 1
print(inc(2))`,choices:[{id:"a",text:"3",correct:!0},{id:"b",text:"None",misconceptionId:"func.print.return"},{id:"c",text:"2",misconceptionId:"loop.body.print"}]}},{id:"d16-w2",kind:"mcq",conceptIds:["func.scope.global"],title:"Does inner assignment edit outer?",prompt:"volume = 10, then def mute(): volume = 0 then mute() — what is volume after the call?",estimatedMinutes:1,hintLadder:e({nudge:"A name assigned inside a function stays inside that function unless you pass it back.",clue:"Apply the lesson idea to “Does inner assignment edit outer?”. Not this: 0 — functions always edit outer names.; Error every time you define mute..",partial:`The matching choice for “Does inner assignment edit outer?” is:
10 — mute assigned a local volume.`,full:`Does inner assignment edit outer?
A name assigned inside a function stays inside that function unless you pass it back.

Answer:
10 — mute assigned a local volume.`}),choices:[{id:"a",text:"10 — mute assigned a local volume.",correct:!0},{id:"b",text:"0 — functions always edit outer names.",misconceptionId:"func.scope.global"},{id:"c",text:"Error every time you define mute.",misconceptionId:"func.scope.global"}]},{id:"d16-w3",kind:"mcq",conceptIds:["func.scope.global"],title:"UnboundLocalError",prompt:"Why might count = count + 1 inside a function crash even if count exists outside?",estimatedMinutes:1,hintLadder:e({nudge:"A name assigned inside a function stays inside that function unless you pass it back.",clue:"Apply the lesson idea to “UnboundLocalError”. Not this: Python forbids + inside functions.; You must print count first..",partial:`The matching choice for “UnboundLocalError” is:
The assignment makes count local, then the right-hand read happens too soon.`,full:`UnboundLocalError
A name assigned inside a function stays inside that function unless you pass it back.

Answer:
The assignment makes count local, then the right-hand read happens too soon.`}),choices:[{id:"a",text:"The assignment makes count local, then the right-hand read happens too soon.",correct:!0},{id:"b",text:"Python forbids + inside functions.",misconceptionId:"func.scope.global"},{id:"c",text:"You must print count first.",misconceptionId:"func.print.return"}]},{id:"d16-w4",kind:"predict",conceptIds:["func.scope"],title:"Read vs write",prompt:"What does this code print? Read every line, then pick the matching output.",estimatedMinutes:1,hintLadder:e({nudge:"Stay on this task only: Read vs write.",clue:"Apply the lesson idea to “Read vs write”. Not this: Error because mood is outer; None.",partial:`The matching choice for “Read vs write” is:
loud`,full:`Read vs write
Stay on this task only: Read vs write.

Answer:
loud`}),predict:{code:`mood = "loud"
def label():
    print(mood)
label()`,choices:[{id:"a",text:"loud",correct:!0},{id:"b",text:"Error because mood is outer",misconceptionId:"func.scope.global"},{id:"c",text:"None",misconceptionId:"func.print.return"}]}}],learn:{bigIdea:"Each call has its own sticky-note pad. Assignment inside the function writes on that pad.",plainEnglish:"You may read an outer name from inside a function. The moment you assign to that name, Python treats it as local for the whole function. That is why count = count + 1 can raise UnboundLocalError: the name is local, but it has no value yet on the right-hand side. The beginner-friendly repair is not the global keyword. Pass the value in, return the new value, and rebind outside: volume = fade(volume).",analogy:{setup:"A studio has a hallway volume knob and a booth volume knob that look identical.",mapping:"The hallway knob is the outer name. The booth knob is local. Turning the booth knob does not twist the hallway."},whyItMatters:"Scope bugs feel like Python 'ignored' your function. It didn't — it wrote on a different pad.",workedExample:{id:"d16-ex",title:"Fade the hallway knob correctly",code:`def fade(level):
    return level - 1
volume = 3
volume = fade(volume)
print(volume)`,subgoals:[{lineStart:1,lineEnd:2,label:"local level; return a new number"},{lineStart:3,lineEnd:4,label:"outer volume rebound to the returned value"},{lineStart:5,lineEnd:5,label:"print 2"}],whyItMatters:"fade never assigns to volume. The caller decides the outer name.",precomputedOutput:"2",precomputedTrace:[{line:3,locals:{volume:"3"},stdout:"",stack:["<module>"]},{line:2,locals:{level:"3"},stdout:"",stack:["fade"]},{line:4,locals:{volume:"2"},stdout:"",stack:["<module>"]},{line:5,locals:{volume:"2"},stdout:`2
`,stack:["<module>"]}]}},see:{predict:{id:"d16-pred",kind:"predict",conceptIds:["func.scope.global"],title:"Predict before you run",prompt:"What does this code print? Read every line, then pick the matching output.",estimatedMinutes:2,hintLadder:e({nudge:"A name assigned inside a function stays inside that function unless you pass it back.",clue:"Apply the lesson idea to “Predict before you run”. Not this: 0; Error.",partial:`The matching choice for “Predict before you run” is:
5`,full:`Predict before you run
A name assigned inside a function stays inside that function unless you pass it back.

Answer:
5`}),predict:{code:`volume = 5
def mute():
    volume = 0
mute()
print(volume)`,choices:[{id:"a",text:"5",correct:!0},{id:"b",text:"0",misconceptionId:"func.scope.global"},{id:"c",text:"Error",misconceptionId:"str.immutable"}]}},investigate:[{id:"d16-inv",kind:"trace",conceptIds:["func.scope"],title:"Two volumes",prompt:"After mute(), what is the outer volume?",estimatedMinutes:3,hintLadder:e({nudge:"Stay on this task only: Two volumes.",clue:"Apply the lesson idea to “Two volumes”. After mute(), what is the outer volume?",partial:"When this trace ends, one binding is: volume = 9",full:`Two volumes
Stay on this task only: Two volumes.

Answer:
volume = 9
inner = 0`}),trace:{code:`volume = 9
def mute():
    volume = 0
    return volume
inner = mute()`,finalLocals:{volume:"9",inner:"0"}}}]},try:[{id:"d16-parsons",kind:"parsons",conceptIds:["func.scope"],title:"Return the new BPM",prompt:"Drop BPM by 10 via a function and rebind outside.",estimatedMinutes:5,hintLadder:e({nudge:"Stay on this task only: Return the new BPM.",clue:"Apply the lesson idea to “Return the new BPM”. Drop BPM by 10 via a function and rebind outside.",partial:`A line from this solution:
print(bpm)`,full:`Return the new BPM
Stay on this task only: Return the new BPM.

Answer:
def slower(bpm):
    return bpm - 10
bpm = 120
bpm = slower(bpm)
print(bpm)`}),parsons:{blocks:[{id:"p1",text:"def slower(bpm):",indent:0},{id:"p2",text:"return bpm - 10",indent:1},{id:"p3",text:"bpm = 120",indent:0},{id:"p4",text:"bpm = slower(bpm)",indent:0},{id:"p5",text:"print(bpm)",indent:0},{id:"p6",text:"bpm = bpm - 10",indent:1,distractor:!0,misconceptionId:"func.scope.global"},{id:"p7",text:"print(slower)",indent:0,distractor:!0,misconceptionId:"func.call.paren"}],solution:["p1","p2","p3","p4","p5"]}},{id:"d16-fix",kind:"fix-bug",conceptIds:["func.scope.global"],title:"The mute that didn't",prompt:"After calling fade, volume should print 2. The function currently assigns volume inside and returns nothing useful.",estimatedMinutes:5,starterCode:`volume = 3
def fade():
    volume = volume - 1
fade()
print(volume)`,bugDescription:"func.scope.global: volume = volume - 1 is local and UnboundLocalError. Take a parameter, return, rebind.",tests:[{id:"t1",expectedStdout:`2
`}],referenceSolution:`volume = 3
def fade(level):
    return level - 1
volume = fade(volume)
print(volume)`,hintLadder:e({nudge:"A name assigned inside a function stays inside that function unless you pass it back.",clue:"Apply the lesson idea to “The mute that didn't”. After calling fade, volume should print 2. The function currently assigns volume inside and returns nothing useful.",partial:`A line from this solution:
return level - 1`,full:`The mute that didn't
A name assigned inside a function stays inside that function unless you pass it back.

Answer:
volume = 3
def fade(level):
    return level - 1
volume = fade(volume)
print(volume)`})},{id:"d16-blank",kind:"blank",conceptIds:["func.scope"],title:"From scratch: boost the gain",prompt:"gain starts at 4. Write def boost(level) that returns level + 2. Rebind gain to boost(gain). Print gain.",estimatedMinutes:6,fromScratch:!0,starterCode:"",tests:[{id:"t1",expectedStdout:`6
`}],referenceSolution:`def boost(level):
    return level + 2
gain = 4
gain = boost(gain)
print(gain)`,hintLadder:e({nudge:"Stay on this task only: From scratch: boost the gain.",clue:"Apply the lesson idea to “From scratch: boost the gain”. gain starts at 4. Write def boost(level) that returns level + 2. Rebind gain to boost(gain). Print gain.",partial:`A line from this solution:
print(gain)`,full:`From scratch: boost the gain
Stay on this task only: From scratch: boost the gain.

Answer:
def boost(level):
    return level + 2
gain = 4
gain = boost(gain)
print(gain)`})},{id:"d16-x",kind:"blank",conceptIds:["func.scope"],title:"Transfer: luggage kg",prompt:"Travel version: kg = 18. def add_book(weight) returns weight + 1. Rebind kg and print it.",estimatedMinutes:5,fromScratch:!0,isTransfer:!0,transferOf:"d16-blank",tests:[{id:"t1",expectedStdout:`19
`}],referenceSolution:`def add_book(weight):
    return weight + 1
kg = 18
kg = add_book(kg)
print(kg)`,hintLadder:e({nudge:"Stay on this task only: Transfer: luggage kg.",clue:"Apply the lesson idea to “Transfer: luggage kg”. Travel version: kg = 18. def add_book(weight) returns weight + 1. Rebind kg and print it.",partial:`A line from this solution:
print(kg)`,full:`Transfer: luggage kg
Stay on this task only: Transfer: luggage kg.

Answer:
def add_book(weight):
    return weight + 1
kg = 18
kg = add_book(kg)
print(kg)`})}],makeItYours:{id:"d16-make",kind:"blank",conceptIds:["func.scope"],title:"Your volume story",prompt:"Start a number at 5. Write a function that returns it minus 1. Rebind and print. Name the function after a song or artist if you like.",estimatedMinutes:5,fromScratch:!0,contextTag:"music",tests:[{id:"t1",expectedStdout:`4
`}],referenceSolution:`def dip(n):
    return n - 1
n = 5
n = dip(n)
print(n)`,hintLadder:e({nudge:"Stay on this task only: Your volume story.",clue:"Apply the lesson idea to “Your volume story”. Start a number at 5. Write a function that returns it minus 1. Rebind and print. Name the function after a song or artist if you like.",partial:`A line from this solution:
print(n)`,full:`Your volume story
Stay on this task only: Your volume story.

Answer:
def dip(n):
    return n - 1
n = 5
n = dip(n)
print(n)`}),explainBack:{prompt:"Why didn't mute() change the outer volume when it assigned volume = 0?",keyIdeas:["local","frame","return"]}},recap:{bullets:["Assignment inside a function creates a local name.","Reading an outer name is fine; updating it needs return + rebind.","global exists; beginners should pass and return instead."],explainBack:{prompt:"Fix this design in words: def add_one(): count = count + 1",keyIdeas:["parameter","return","rebind"]},masteryCheck:[{id:"d16-c1",kind:"predict",conceptIds:["func.scope.global"],title:"Predict",prompt:"What does this code print? Choose the output that matches a careful trace.",estimatedMinutes:1,hintLadder:e({nudge:"A name assigned inside a function stays inside that function unless you pass it back.",clue:"Apply the lesson idea to “Predict”. Not this: 2; 3.",partial:`The matching choice for “Predict” is:
1`,full:`Predict
A name assigned inside a function stays inside that function unless you pass it back.

Answer:
1`}),predict:{code:`x = 1
def f():
    x = 2
f()
print(x)`,choices:[{id:"a",text:"1",correct:!0},{id:"b",text:"2",misconceptionId:"func.scope.global"},{id:"c",text:"3",misconceptionId:"func.scope.global"}]}},{id:"d16-c2",kind:"mcq",conceptIds:["mut.default"],title:"Level-up peek: default lists",prompt:"Why is def f(xs=[]): dangerous?",estimatedMinutes:1,hintLadder:e({nudge:"Stay on this task only: Level-up peek: default lists.",clue:"Apply the lesson idea to “Level-up peek: default lists”. Not this: Default lists are fresh each call.; [] is a syntax error in defaults..",partial:`The matching choice for “Level-up peek: default lists” is:
The default list is created once and reused across calls.`,full:`Level-up peek: default lists
Stay on this task only: Level-up peek: default lists.

Answer:
The default list is created once and reused across calls.`}),choices:[{id:"a",text:"The default list is created once and reused across calls.",correct:!0},{id:"b",text:"Default lists are fresh each call.",misconceptionId:"mut.default"},{id:"c",text:"[] is a syntax error in defaults.",misconceptionId:"mut.default"}]},{id:"d16-c3",kind:"blank",conceptIds:["func.scope"],title:"Return 10",prompt:"n = 7. Function adds 3, rebind, print n.",estimatedMinutes:3,fromScratch:!0,tests:[{id:"t1",expectedStdout:`10
`}],referenceSolution:`def add3(n):
    return n + 3
n = 7
n = add3(n)
print(n)`,hintLadder:e({nudge:"Stay on this task only: Return 10.",clue:"Apply the lesson idea to “Return 10”. n = 7. Function adds 3, rebind, print n.",partial:`A line from this solution:
print(n)`,full:`Return 10
Stay on this task only: Return 10.

Answer:
def add3(n):
    return n + 3
n = 7
n = add3(n)
print(n)`})}]},levelUp:[{id:"d16-lu",kind:"fix-bug",conceptIds:["mut.default"],title:"The sticky setlist",prompt:"Two calls should not share a list. Use None as the default and create [] inside.",estimatedMinutes:10,starterCode:`def add_track(title, bag=[]):
    bag.append(title)
    return bag
print(add_track("intro"))
print(add_track("verse"))`,bugDescription:"mut.default: the default list is one object. bag=None, then if bag is None: bag = [].",tests:[{id:"t1",expectedStdout:`['intro']
['verse']
`}],referenceSolution:`def add_track(title, bag=None):
    if bag is None:
        bag = []
    bag.append(title)
    return bag
print(add_track("intro"))
print(add_track("verse"))`,hintLadder:e({nudge:"Stay on this task only: The sticky setlist.",clue:"Apply the lesson idea to “The sticky setlist”. Two calls should not share a list. Use None as the default and create [] inside.",partial:`A line from this solution:
if bag is None:`,full:`The sticky setlist
Stay on this task only: The sticky setlist.

Answer:
def add_track(title, bag=None):
    if bag is None:
        bag = []
    bag.append(title)
    return bag
print(add_track("intro"))
print(add_track("verse"))`})}],tutor:{simpler:"Functions cannot rewrite your outer names by assigning. Give them a value, get a value back, store it yourself.",anotherExample:{id:"d16-ex2",title:"Recipe servings",code:`def double(servings):
    return servings * 2
n = 2
n = double(n)
print(n)`,subgoals:[{lineStart:1,lineEnd:2,label:"return a new servings count"},{lineStart:3,lineEnd:5,label:"rebind n to 4"}],whyItMatters:"Same scope rule, kitchen instead of studio.",precomputedOutput:"4"},reviewYesterday:"You learned return vs print. Today return is how the outer world hears about a local change."}};export{n as day16};
