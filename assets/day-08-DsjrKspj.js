import{l as e}from"./ladder-ceRaOLKc.js";const n={id:8,week:2,kind:"lesson",title:"Repeat with for and range",subtitle:"Count laps without copy-pasting print",skills:["for-loops","range","loop-body"],conceptIds:["loop.for","loop.range"],estimatedMinutes:{core:42,levelUp:12},warmup:[{id:"d8-w1",kind:"mcq",conceptIds:["assign.basic"],title:"Week 1 still true",prompt:"Which line stores 4 under the name laps?",estimatedMinutes:1,hintLadder:e({nudge:"Which line stores 4 under the name laps?",clue:"Name on the left of one =. == only asks.",partial:"laps = 4",full:"laps = 4 stores. 4 = laps is backward. laps == 4 does not store."}),choices:[{id:"a",text:"laps = 4",correct:!0},{id:"b",text:"4 = laps",misconceptionId:"assign.direction",whyWrong:"4 = laps points the wrong way. The name goes on the left: laps = 4."},{id:"c",text:"laps == 4",misconceptionId:"assign.eq",whyWrong:"laps == 4 asks a question. It does not store 4. One equals sign stores."}]},{id:"d8-w2",kind:"mcq",conceptIds:["loop.range"],title:"Does range include the stop?",prompt:"What numbers does range(1, 4) actually produce?",estimatedMinutes:1,hintLadder:e({nudge:"range(1, 4): does the stop get included?",clue:"Stop is a wall. Values stay strictly below it.",partial:"The values are 1, 2, 3.",full:"range(1, 4) produces 1, 2, 3. Not 4, and not a 0 at the front."}),choices:[{id:"a",text:"1, 2, 3",correct:!0},{id:"b",text:"1, 2, 3, 4",misconceptionId:"range.inclusive",whyWrong:"range(1, 4) stops before 4. The values are 1, 2, 3 — not 4."},{id:"c",text:"0, 1, 2, 3, 4",misconceptionId:"range.inclusive",whyWrong:"This range starts at 1, not 0, and it still stops before 4. So 1, 2, 3."}]},{id:"d8-w3",kind:"predict",conceptIds:["loop.for"],title:"How many prints?",prompt:"The indented print says lap once per turn of range(3). How many lines appear?",estimatedMinutes:1,hintLadder:e({nudge:"The print is indented under for n in range(3). How many turns is that?",clue:"range(3) is 0, 1, 2. The body runs each time.",partial:"Three lines, each saying lap.",full:"You see lap three times. Not once, and not four times."}),predict:{code:`for n in range(3):
    print("lap")`,choices:[{id:"a",text:"3 lines, each lap",correct:!0},{id:"b",text:"1 line: lap",misconceptionId:"loop.body.print",whyWrong:"The print is indented, so it repeats. range(3) is three turns, not one."},{id:"c",text:"4 lines, because range includes 3",misconceptionId:"range.inclusive",whyWrong:"range(3) is 0, 1, 2 — three values. It does not include a fourth turn for 3."}]}},{id:"d8-w4",kind:"mcq",conceptIds:["loop.body.print"],title:"What repeats?",prompt:"In a for loop, which lines run more than once?",estimatedMinutes:1,hintLadder:e({nudge:"What is “the body” of a for loop?",clue:"The indented lines. The for line itself is the header.",partial:"Every indented line repeats.",full:"Every indented line runs once per value. The for line does not print by itself."}),choices:[{id:"a",text:"Every indented line under the for.",correct:!0},{id:"b",text:"Only a print line, even if other lines are indented.",misconceptionId:"loop.body.print",whyWrong:"Every indented line repeats, not only a print. The indent is the body."},{id:"c",text:"The for line itself prints each time.",misconceptionId:"loop.body.print",whyWrong:"The for line itself does not print. The indented body is what runs each time."}]}],learn:{bigIdea:"A for loop repeats an indented block once for each value range gives you.",plainEnglish:"When you want the same idea several times — lap 1, lap 2, lap 3 — you do not paste print three times. You write for lap in range(1, 4): and indent the body. range never includes its stop value, so range(1, 4) is three laps, not four. After the loop, names like lap still hold the last value.",analogy:{setup:"A coach clicks a lap counter that stops before the number written on the clipboard.",mapping:"range is the counter. The indented body is the swimmer’s lap. The stop number is the wall they do not pass."},whyItMatters:"Almost every later program — lists, files, quizzes — walks a sequence with for.",workedExample:{id:"d8-ex",title:"Three timed laps",code:`for lap in range(1, 4):
    print("lap", lap)
print("cool down")`,subgoals:[{lineStart:1,lineEnd:1,label:"ask for lap numbers 1, 2, 3"},{lineStart:2,lineEnd:2,label:"announce each lap"},{lineStart:3,lineEnd:3,label:"say cool down once after the loop"}],whyItMatters:"The last print is not indented, so it is not a fourth lap.",precomputedOutput:`lap 1
lap 2
lap 3
cool down`,precomputedTrace:[{line:1,locals:{lap:"1"},stdout:""},{line:2,locals:{lap:"1"},stdout:`lap 1
`},{line:1,locals:{lap:"2"},stdout:`lap 1
`},{line:2,locals:{lap:"2"},stdout:`lap 1
lap 2
`},{line:1,locals:{lap:"3"},stdout:`lap 1
lap 2
`},{line:2,locals:{lap:"3"},stdout:`lap 1
lap 2
lap 3
`},{line:3,locals:{lap:"3"},stdout:`lap 1
lap 2
lap 3
cool down
`}]}},see:{predict:{id:"d8-pred",kind:"predict",conceptIds:["loop.range"],title:"Predict before you run",prompt:"range(2) prints n, then an unindented whistle. What appears? Choose before Run unlocks.",estimatedMinutes:2,hintLadder:e({nudge:"Which lines are indented, and what values does range(2) give?",clue:"0 then 1, then the unindented whistle once.",partial:`0
1
whistle`,full:"Output is 0, then 1, then whistle. 2 is not included, and whistle does not repeat."}),predict:{code:`for n in range(2):
    print(n)
print("whistle")`,choices:[{id:"a",text:`0
1
whistle`,correct:!0},{id:"b",text:`0
1
2
whistle`,misconceptionId:"range.inclusive",whyWrong:"range(2) is 0 then 1, not 0, 1, 2. whistle is outside the loop, so it prints once."},{id:"c",text:`0
1
whistle
whistle`,misconceptionId:"loop.body.print",whyWrong:"whistle is not indented, so it does not repeat with the loop. It prints once, after 0 and 1."}]}},investigate:[{id:"d8-inv",kind:"trace",conceptIds:["loop.var.scope"],title:"The loop name stays",prompt:"After the loop, what is n? Fill the final locals.",estimatedMinutes:3,hintLadder:e({nudge:"After the loop finishes, the name n still exists. What was its last value?",clue:"range(1, 3) hands out 1 then 2. 2 is the last.",partial:"The final value of n is 2.",full:"Final local n is 2. The loop variable does not vanish and does not become the stop."}),trace:{code:`for n in range(1, 3):
    print(n)`,finalLocals:{n:"2"}}},{id:"d8-inv2",kind:"mcq",conceptIds:["offby.len"],title:"Five shouts",prompt:"You want to print go five times. Which range is right?",estimatedMinutes:2,hintLadder:e({nudge:"You want five prints of go. Which range runs five times?",clue:"range(5) is five values. range(1, 5) is only four.",partial:"range(5)",full:"range(5) prints five times. You do not write range(5 + 1) to “include the last.”"}),choices:[{id:"a",text:"range(5)",correct:!0},{id:"b",text:"range(1, 5)",misconceptionId:"range.inclusive",whyWrong:"range(1, 5) is 1, 2, 3, 4 — four shouts, not five. range(5) is five turns."},{id:"c",text:"range(5 + 1) is required or you miss the last",misconceptionId:"offby.len",whyWrong:"You do not add 1 to get the last shout. range(5) already runs five times: 0 through 4."}]}]},try:[{id:"d8-parsons",kind:"parsons",conceptIds:["loop.for","loop.range"],title:"Laps then rest",prompt:"Build a program that prints 0 then 1 then 2, then the word rest. Indent the repeating print.",estimatedMinutes:5,hintLadder:e({nudge:"The numbers should be 0, 1, 2, then the word rest once.",clue:"Indent the repeating print. Leave rest lined up with for.",partial:`for n in range(3):
    print(n)
print("rest")`,full:'Use for n in range(3):, indent print(n), then print("rest"). Skip the unindented print(n) and range(1, 3).'}),parsons:{blocks:[{id:"p1",text:"for n in range(3):",indent:0},{id:"p2",text:"print(n)",indent:1},{id:"p3",text:'print("rest")',indent:0},{id:"p4",text:"print(n)",indent:0,distractor:!0,misconceptionId:"loop.body.print"},{id:"p5",text:"for n in range(1, 3):",indent:0,distractor:!0,misconceptionId:"range.inclusive"}],solution:["p1","p2","p3"]}},{id:"d8-fix",kind:"fix-bug",conceptIds:["range.inclusive"],title:"Coach wanted 1 through 5",prompt:"This should print 1, 2, 3, 4, 5 each on its own line. The range currently stops too early.",estimatedMinutes:4,starterCode:`for lap in range(1, 5):
    print(lap)`,bugDescription:"range.inclusive: range(1, 5) is 1–4. Need range(1, 6) to include 5.",tests:[{id:"t1",expectedStdout:`1
2
3
4
5
`}],referenceSolution:`for lap in range(1, 6):
    print(lap)`,hintLadder:e({nudge:"The coach wanted 1 through 5. The stop is currently too small.",clue:"To include 5, the stop has to be 6.",partial:"for lap in range(1, 6):",full:`for lap in range(1, 6):
    print(lap)`})},{id:"d8-blank",kind:"blank",conceptIds:["loop.for"],title:"From scratch: bib numbers",prompt:"From a blank editor, use for and range to print 10, then 11, then 12, each on its own line.",estimatedMinutes:6,fromScratch:!0,starterCode:"",tests:[{id:"t1",expectedStdout:`10
11
12
`}],referenceSolution:`for n in range(10, 13):
    print(n)`,hintLadder:e({nudge:"Print 10, then 11, then 12. Where does range stop?",clue:"Start at 10. Stop before 13.",partial:`for n in range(10, 13):
    print(n)`,full:`for n in range(10, 13):
    print(n)`})},{id:"d8-x",kind:"blank",conceptIds:["loop.for"],title:"Transfer: recipe stirs",prompt:`Same loop idea, kitchen story: print exactly:
stir 1
stir 2
stir 3
stir 4`,estimatedMinutes:5,fromScratch:!0,isTransfer:!0,transferOf:"d8-blank",tests:[{id:"t1",expectedStdout:`stir 1
stir 2
stir 3
stir 4
`}],referenceSolution:`for n in range(1, 5):
    print("stir", n)`,hintLadder:e({nudge:"Print stir and a number, four times, starting at 1.",clue:'range(1, 5) and print("stir", n) inside the loop.',partial:`for n in range(1, 5):
    print("stir", n)`,full:`for n in range(1, 5):
    print("stir", n)`})}],makeItYours:{id:"d8-make",kind:"blank",conceptIds:["loop.for"],title:"Your warm-up set",prompt:"Pick a sport you like. Print that sport's name, then use a for loop to print the numbers 1 through 4 (each on its own line).",estimatedMinutes:5,fromScratch:!0,contextTag:"sports",tests:[{id:"t1",expectedStdoutContains:["1","2","3","4"]}],referenceSolution:`print("rowing")
for n in range(1, 5):
    print(n)`,hintLadder:e({nudge:"Print one sport name, then the numbers 1 through 4 on their own lines.",clue:"The name is a single print. The numbers are a loop whose stop is 5.",partial:`print("rowing")
for n in range(1, 5):
    print(n)`,full:`print("rowing")
for n in range(1, 5):
    print(n)
Swap rowing for your sport.`}),explainBack:{prompt:"Why does range(1, 5) print four numbers, not five?",keyIdeas:["stop","exclusive","before"]}},recap:{bullets:["for name in range(...): repeats the indented body.","range(start, stop) does not include stop.","A line aligned with for runs once after the loop."],explainBack:{prompt:"Explain range(1, 4) to someone who thinks it includes 4.",keyIdeas:["stop","before","1 2 3"]},masteryCheck:[{id:"d8-c1",kind:"predict",conceptIds:["loop.range"],title:"Predict",prompt:"range starts at 1 and stops before 3. What prints?",estimatedMinutes:1,hintLadder:e({nudge:"Start is 1. Stop is 3. Which numbers get printed?",clue:"Stop is excluded, and the start is not zero.",partial:"Output is 1 then 2.",full:"The output is 1 then 2. Not 3, and not 0, 1, 2."}),predict:{code:`for n in range(1, 3):
    print(n)`,choices:[{id:"a",text:`1
2`,correct:!0},{id:"b",text:`1
2
3`,misconceptionId:"range.inclusive",whyWrong:"range(1, 3) stops before 3. You see 1 then 2, not 3."},{id:"c",text:`0
1
2`,whyWrong:"The start is 1, not 0. This loop prints 1 then 2."}]}},{id:"d8-c2",kind:"mcq",conceptIds:["loop.var.scope"],title:"After the whistle",prompt:"After for i in range(3): pass  — what is i?",estimatedMinutes:1,hintLadder:e({nudge:"for i in range(3) finishes. What does i still point at?",clue:"The last value below the stop. range(3) ends on 2.",partial:"You should see the number 2.",full:"i is 2. It does not vanish, and it is not 3."}),choices:[{id:"a",text:"2, the last value range gave.",correct:!0},{id:"b",text:"i vanishes; using it crashes.",misconceptionId:"loop.var.scope",whyWrong:"The loop name i is still there afterward. It keeps the last value range handed out."},{id:"c",text:"3, because range includes the stop.",misconceptionId:"range.inclusive",whyWrong:"i is 2, the last value below 3. range does not include the stop, so i is not 3."}]},{id:"d8-c3",kind:"blank",conceptIds:["loop.for"],title:"Tiny coding check",prompt:"Print the word beep three times, each on its own line, using for and range.",estimatedMinutes:3,fromScratch:!0,tests:[{id:"t1",expectedStdout:`beep
beep
beep
`}],referenceSolution:`for n in range(3):
    print("beep")`,hintLadder:e({nudge:"beep on three lines. range(3) is enough.",clue:'Indent print("beep") under the for.',partial:`for n in range(3):
    print("beep")`,full:`for n in range(3):
    print("beep")`})}]},levelUp:[{id:"d8-lu",kind:"blank",conceptIds:["loop.range"],title:"Count by twos",prompt:"range can take a third step. Print 0, 2, 4, 6 each on its own line using one for loop.",estimatedMinutes:8,fromScratch:!0,tests:[{id:"t1",expectedStdout:`0
2
4
6
`}],referenceSolution:`for n in range(0, 7, 2):
    print(n)`,hintLadder:e({nudge:"range(start, stop, step) jumps by step.",clue:"You want evens from 0 up to 6. Stop must be past 6.",partial:"for n in range(0, 7, 2):",full:`for n in range(0, 7, 2):
    print(n)
# 0, 2, 4, 6 — 8 is not less than 7.`})}],tutor:{simpler:"Write for n in range(how_many): then indent print. range(3) means 0, 1, 2 — three turns, stop not included.",anotherExample:{id:"d8-ex2",title:"Free-throw attempts",code:`for shot in range(1, 4):
    print("shot", shot)`,subgoals:[{lineStart:1,lineEnd:1,label:"three shot numbers"},{lineStart:2,lineEnd:2,label:"announce each attempt"}],whyItMatters:"Same range idea, basketball instead of swimming.",precomputedOutput:`shot 1
shot 2
shot 3`},reviewYesterday:"Week 1 taught if to choose a path. Today for walks a path several times on purpose."}};export{n as day08};
