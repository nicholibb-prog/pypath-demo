import{l as e}from"./ladder-ceRaOLKc.js";const n={id:9,week:2,kind:"lesson",title:"while and how to leave",subtitle:"Repeat until the condition flips",skills:["while-loops","loop-exit","updating-a-counter"],conceptIds:["loop.while","loop.exit"],estimatedMinutes:{core:43,levelUp:12},warmup:[{id:"d9-w1",kind:"predict",conceptIds:["loop.range"],title:"Yesterday's range",prompt:"What does this for loop print? Read every line, then pick the matching output.",estimatedMinutes:1,hintLadder:e({nudge:"Stay on this task only: Yesterday's range.",clue:"Apply the lesson idea to “Yesterday's range”. Not this: 1 2 3 4; 0 1 2 3.",partial:`The matching choice for “Yesterday's range” is:
1
2
3`,full:`Yesterday's range
Stay on this task only: Yesterday's range.

Answer:
1
2
3`}),predict:{code:`for n in range(1, 4):
    print(n)`,choices:[{id:"a",text:`1
2
3`,correct:!0},{id:"b",text:`1
2
3
4`,misconceptionId:"range.inclusive"},{id:"c",text:`0
1
2
3`,misconceptionId:"range.inclusive"}]}},{id:"d9-w2",kind:"mcq",conceptIds:["loop.while"],title:"When does while stop?",prompt:"A while loop stops when…",estimatedMinutes:1,hintLadder:e({nudge:"The body runs only while the test is still true. Watch the line that updates the test.",clue:"Include a line only if the condition is still true when that print runs. Not this: the condition becomes true for the first time.; Python gets bored after 3 turns..",partial:`The matching choice for “When does while stop?” is:
the condition is no longer true.`,full:`When does while stop?
Include a line only if the condition is still true when that print runs.

Answer:
the condition is no longer true.`}),choices:[{id:"a",text:"the condition is no longer true.",correct:!0},{id:"b",text:"the condition becomes true for the first time.",misconceptionId:"while.exit"},{id:"c",text:"Python gets bored after 3 turns.",misconceptionId:"while.exit"}]},{id:"d9-w3",kind:"mcq",conceptIds:["while.exit"],title:"The stuck playlist",prompt:"n starts at 0. Why does while n < 10: print(n) never finish?",estimatedMinutes:1,hintLadder:e({nudge:"The body runs only while the test is still true. Watch the line that updates the test.",clue:"Include a line only if the condition is still true when that print runs. Not this: print automatically adds 1 to n.; while stops as soon as n < 10 is True..",partial:`The matching choice for “The stuck playlist” is:
n never changes, so n < 10 stays True.`,full:`The stuck playlist
Include a line only if the condition is still true when that print runs.

Answer:
n never changes, so n < 10 stays True.`}),choices:[{id:"a",text:"n never changes, so n < 10 stays True.",correct:!0},{id:"b",text:"print automatically adds 1 to n.",misconceptionId:"while.exit"},{id:"c",text:"while stops as soon as n < 10 is True.",misconceptionId:"while.exit"}]},{id:"d9-w4",kind:"predict",conceptIds:["loop.while"],title:"A tiny countdown",prompt:"What does this while loop print? Read every line, then pick the matching output.",estimatedMinutes:1,hintLadder:e({nudge:"The body runs only while the test is still true. Watch the line that updates the test.",clue:"Include a line only if the condition is still true when that print runs. Not this: 2 1 0; it never stops.",partial:`The matching choice for “A tiny countdown” is:
2
1`,full:`A tiny countdown
Include a line only if the condition is still true when that print runs.

Answer:
2
1`}),predict:{code:`n = 2
while n > 0:
    print(n)
    n = n - 1`,choices:[{id:"a",text:`2
1`,correct:!0},{id:"b",text:`2
1
0`,misconceptionId:"while.exit"},{id:"c",text:"it never stops",misconceptionId:"while.exit"}]}}],learn:{bigIdea:"while repeats as long as a question stays True. You must change something so the question can become False.",plainEnglish:"for is great when you know how many turns you want. while is for “keep playing the track until bars hits zero.” Each cycle Python checks the condition. If it is True, the indented body runs. If you forget to update the name the condition uses, the loop never exits. Zero is falsy, but while n: still needs n to change.",analogy:{setup:"A DJ watches a volume slider. The track keeps going while the slider is above mute.",mapping:"The condition is the slider. The body is one more bar. Turning the slider down is n = n - 1."},whyItMatters:"Menus, “type quit to stop,” and reading files until empty are while-shaped problems.",workedExample:{id:"d9-ex",title:"Bars left in the chorus",code:`bars = 3
while bars > 0:
    print("bar", bars)
    bars = bars - 1
print("end")`,subgoals:[{lineStart:1,lineEnd:1,label:"start with 3 bars"},{lineStart:2,lineEnd:4,label:"play a bar, then turn the count down"},{lineStart:5,lineEnd:5,label:"print end once the condition is False"}],whyItMatters:"The update line is not optional decoration — it is the exit door.",precomputedOutput:`bar 3
bar 2
bar 1
end`,precomputedTrace:[{line:1,locals:{bars:"3"},stdout:""},{line:2,locals:{bars:"3"},stdout:"",note:"3 > 0 is True"},{line:3,locals:{bars:"3"},stdout:`bar 3
`},{line:4,locals:{bars:"2"},stdout:`bar 3
`},{line:2,locals:{bars:"2"},stdout:`bar 3
`},{line:3,locals:{bars:"2"},stdout:`bar 3
bar 2
`},{line:4,locals:{bars:"1"},stdout:`bar 3
bar 2
`},{line:2,locals:{bars:"1"},stdout:`bar 3
bar 2
`},{line:3,locals:{bars:"1"},stdout:`bar 3
bar 2
bar 1
`},{line:4,locals:{bars:"0"},stdout:`bar 3
bar 2
bar 1
`},{line:2,locals:{bars:"0"},stdout:`bar 3
bar 2
bar 1
`,note:"0 > 0 is False"},{line:5,locals:{bars:"0"},stdout:`bar 3
bar 2
bar 1
end
`}]}},see:{predict:{id:"d9-pred",kind:"predict",conceptIds:["loop.while"],title:"Predict before you run",prompt:"What does this while loop print? Read every line, then pick the matching output.",estimatedMinutes:2,hintLadder:e({nudge:"The body runs only while the test is still true. Watch the line that updates the test.",clue:"Include a line only if the condition is still true when that print runs. Not this: hit forever; nothing, because n < 3 starts False.",partial:`The matching choice for “Predict before you run” is:
hit three times`,full:`Predict before you run
Include a line only if the condition is still true when that print runs.

Answer:
hit three times`}),predict:{code:`n = 0
while n < 3:
    print("hit")
    n = n + 1`,choices:[{id:"a",text:"hit three times",correct:!0},{id:"b",text:"hit forever",misconceptionId:"while.exit"},{id:"c",text:"nothing, because n < 3 starts False",misconceptionId:"while.exit"}]}},investigate:[{id:"d9-inv",kind:"trace",conceptIds:["loop.while"],title:"Trace the fade-out",prompt:"Fill the final value of volume after the loop.",estimatedMinutes:3,hintLadder:e({nudge:"The body runs only while the test is still true. Watch the line that updates the test.",clue:"Include a line only if the condition is still true when that print runs. Fill the final value of volume after the loop.",partial:"When this trace ends, one binding is: volume = 0",full:`Trace the fade-out
Include a line only if the condition is still true when that print runs.

Answer:
volume = 0`}),trace:{code:`volume = 2
while volume > 0:
    volume = volume - 1`,finalLocals:{volume:"0"}}}]},try:[{id:"d9-parsons",kind:"parsons",conceptIds:["loop.while"],title:"Count down the intro",prompt:"Print 2 then 1, then the word drop. Update the counter inside the loop.",estimatedMinutes:5,hintLadder:e({nudge:"The body runs only while the test is still true. Watch the line that updates the test.",clue:"Include a line only if the condition is still true when that print runs. Print 2 then 1, then the word drop. Update the counter inside the loop.",partial:`A line from this solution:
print(n)`,full:`Count down the intro
Include a line only if the condition is still true when that print runs.

Answer:
n = 2
while n > 0:
    print(n)
    n = n - 1
print("drop")`}),parsons:{blocks:[{id:"p1",text:"n = 2",indent:0},{id:"p2",text:"while n > 0:",indent:0},{id:"p3",text:"print(n)",indent:1},{id:"p4",text:"n = n - 1",indent:1},{id:"p5",text:'print("drop")',indent:0},{id:"p6",text:"n = n - 1",indent:0,distractor:!0,misconceptionId:"loop.body.print"},{id:"p7",text:"while n < 0:",indent:0,distractor:!0,misconceptionId:"while.exit"}],solution:["p1","p2","p3","p4","p5"]}},{id:"d9-fix",kind:"fix-bug",conceptIds:["while.exit"],title:"The encore that never starts",prompt:"This should print encore once, then lights. The while condition is inverted, so the body never runs.",estimatedMinutes:5,starterCode:`playing = True
while playing == False:
    print("encore")
    playing = False
print("lights")`,bugDescription:"while.exit: while playing == False never enters. Use while playing: and set playing = False after the print.",tests:[{id:"t1",expectedStdout:`encore
lights
`}],referenceSolution:`playing = True
while playing:
    print("encore")
    playing = False
print("lights")`,hintLadder:e({nudge:"The body runs only while the test is still true. Watch the line that updates the test.",clue:"Include a line only if the condition is still true when that print runs. This should print encore once, then lights. The while condition is inverted, so the body never runs.",partial:`A line from this solution:
while playing:`,full:`The encore that never starts
Include a line only if the condition is still true when that print runs.

Answer:
playing = True
while playing:
    print("encore")
    playing = False
print("lights")`})},{id:"d9-blank",kind:"blank",conceptIds:["loop.while"],title:"From scratch: venue countdown",prompt:"Start n at 3. While n is greater than 0, print n, then subtract 1. After the loop print go.",estimatedMinutes:6,fromScratch:!0,starterCode:"",tests:[{id:"t1",expectedStdout:`3
2
1
go
`}],referenceSolution:`n = 3
while n > 0:
    print(n)
    n = n - 1
print("go")`,hintLadder:e({nudge:"The body runs only while the test is still true. Watch the line that updates the test.",clue:"Include a line only if the condition is still true when that print runs. Start n at 3. While n is greater than 0, print n, then subtract 1. After the loop print go.",partial:`A line from this solution:
print(n)`,full:`From scratch: venue countdown
Include a line only if the condition is still true when that print runs.

Answer:
n = 3
while n > 0:
    print(n)
    n = n - 1
print("go")`})},{id:"d9-x",kind:"blank",conceptIds:["loop.while"],title:"Transfer: luggage scans",prompt:"Travel version: start left at 2. While left > 0, print scan then subtract 1. Then print belt.",estimatedMinutes:5,fromScratch:!0,isTransfer:!0,transferOf:"d9-blank",tests:[{id:"t1",expectedStdout:`scan
scan
belt
`}],referenceSolution:`left = 2
while left > 0:
    print("scan")
    left = left - 1
print("belt")`,hintLadder:e({nudge:"The body runs only while the test is still true. Watch the line that updates the test.",clue:"Include a line only if the condition is still true when that print runs. Travel version: start left at 2. While left > 0, print scan then subtract 1. Then print belt.",partial:`A line from this solution:
print("scan")`,full:`Transfer: luggage scans
Include a line only if the condition is still true when that print runs.

Answer:
left = 2
while left > 0:
    print("scan")
    left = left - 1
print("belt")`})}],makeItYours:{id:"d9-make",kind:"blank",conceptIds:["loop.while"],title:"Your track fade",prompt:"Name a song in a print, then use while to print the numbers 3, 2, 1 (each on its own line).",estimatedMinutes:5,fromScratch:!0,contextTag:"music",tests:[{id:"t1",expectedStdoutContains:["3","2","1"]}],referenceSolution:`print("tiny desk")
n = 3
while n > 0:
    print(n)
    n = n - 1`,hintLadder:e({nudge:"The body runs only while the test is still true. Watch the line that updates the test.",clue:"Include a line only if the condition is still true when that print runs. Name a song in a print, then use while to print the numbers 3, 2, 1 (each on its own line).",partial:`A line from this solution:
print("tiny desk")`,full:`Your track fade
Include a line only if the condition is still true when that print runs.

Answer:
print("tiny desk")
n = 3
while n > 0:
    print(n)
    n = n - 1`}),explainBack:{prompt:"What would happen if you deleted the n = n - 1 line?",keyIdeas:["never","True","update"]}},recap:{bullets:["while condition: repeats while the condition is True.","The body must update something the condition cares about.","When the check fails, Python continues after the loop."],explainBack:{prompt:"How is while different from for n in range(3)?",keyIdeas:["condition","unknown count","update"]},masteryCheck:[{id:"d9-c1",kind:"predict",conceptIds:["loop.while"],title:"Predict",prompt:"What does this while loop print? Choose the output that matches a careful trace.",estimatedMinutes:1,hintLadder:e({nudge:"The body runs only while the test is still true. Watch the line that updates the test.",clue:"Include a line only if the condition is still true when that print runs. Not this: 1 2 3; 0 1 2.",partial:`The matching choice for “Predict” is:
1
2`,full:`Predict
Include a line only if the condition is still true when that print runs.

Answer:
1
2`}),predict:{code:`n = 1
while n < 3:
    print(n)
    n = n + 1`,choices:[{id:"a",text:`1
2`,correct:!0},{id:"b",text:`1
2
3`,misconceptionId:"while.exit"},{id:"c",text:`0
1
2`,misconceptionId:"while.exit"}]}},{id:"d9-c2",kind:"mcq",conceptIds:["truthy.zero"],title:"while n with n at 0",prompt:"If n is 0, does while n: print('x') run the body?",estimatedMinutes:1,hintLadder:e({nudge:"0 is false in a test. A countdown that should stop at 0 needs a comparison, not just the number.",clue:"Apply the lesson idea to “while n with n at 0”. Not this: Yes — 0 exists, so it is True.; It crashes because while needs a comparison..",partial:`The matching choice for “while n with n at 0” is:
No — 0 is falsy.`,full:`while n with n at 0
0 is false in a test. A countdown that should stop at 0 needs a comparison, not just the number.

Answer:
No — 0 is falsy.`}),choices:[{id:"a",text:"No — 0 is falsy.",correct:!0},{id:"b",text:"Yes — 0 exists, so it is True.",misconceptionId:"truthy.zero"},{id:"c",text:"It crashes because while needs a comparison.",misconceptionId:"while.exit"}]},{id:"d9-c3",kind:"fix-bug",conceptIds:["assign.eq"],title:"Condition used =",prompt:"This should print ok once if lives starts at 1, then print done. Fix the condition.",estimatedMinutes:3,starterCode:`lives = 1
while lives = 1:
    print("ok")
    lives = 0
print("done")`,bugDescription:"assign.eq: while needs == for comparison, not =.",tests:[{id:"t1",expectedStdout:`ok
done
`}],referenceSolution:`lives = 1
while lives == 1:
    print("ok")
    lives = 0
print("done")`,hintLadder:e({nudge:"One = stores a value. Two == asks whether two values match.",clue:"Apply the lesson idea to “Condition used =”. This should print ok once if lives starts at 1, then print done. Fix the condition.",partial:`A line from this solution:
while lives == 1:`,full:`Condition used =
One = stores a value. Two == asks whether two values match.

Answer:
lives = 1
while lives == 1:
    print("ok")
    lives = 0
print("done")`})}]},levelUp:[{id:"d9-lu",kind:"blank",conceptIds:["loop.while"],title:"Sentinel: type stop",prompt:"Read lines with input() until the user types stop. Print each other line as echo: LINE. Do not print the stop line.",estimatedMinutes:10,fromScratch:!0,tests:[{id:"t1",stdin:`hi
stop
`,expectedStdout:`echo: hi
`},{id:"t2",stdin:`a
b
stop
`,expectedStdout:`echo: a
echo: b
`}],referenceSolution:`word = input()
while word != "stop":
    print("echo:", word)
    word = input()`,hintLadder:e({nudge:"Read first, loop while it is not the sentinel, then read again at the bottom.",clue:"The next input() belongs inside the loop or you only ever see one line.",partial:`word = input()
while word != "stop":`,full:`word = input()
while word != "stop":
    print("echo:", word)
    word = input()`})}],tutor:{simpler:"while is a repeating if. Ask a yes/no question. If yes, run the body. Change the name so the answer can become no.",anotherExample:{id:"d9-ex2",title:"Queue at the merch table",code:`queue = 2
while queue > 0:
    print("next")
    queue = queue - 1`,subgoals:[{lineStart:1,lineEnd:1,label:"two people waiting"},{lineStart:2,lineEnd:4,label:"serve one, shorten the queue"}],whyItMatters:"Same while pattern, concert crowd instead of bars of music.",precomputedOutput:`next
next`},reviewYesterday:"for plus range counted a known number of laps. while is for when you stop because a condition flips."}};export{n as day09};
