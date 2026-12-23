import{l as e}from"./ladder-ceRaOLKc.js";const n={id:14,week:2,kind:"checkpoint",checkpoint:"d14",title:"Checkpoint: lists, loops, dicts",subtitle:"Prove week 2 under a light clock",skills:["checkpoint","loops","lists","dicts","aliasing"],conceptIds:["checkpoint.d14","loop.for","list.alias","dict.lookup"],estimatedMinutes:{core:45,levelUp:10},warmup:[{id:"d14-w1",kind:"mcq",conceptIds:["range.inclusive"],title:"range still exclusive",prompt:"How many turns is for n in range(1, 5)?",estimatedMinutes:1,hintLadder:e({nudge:"range(start, stop) starts at start and stops before stop.",clue:"Count the values that are >= start and < stop. Not this: 5 turns including 5; 1 turn.",partial:`The matching choice for “range still exclusive” is:
4 turns: 1, 2, 3, 4`,full:`range still exclusive
Count the values that are >= start and < stop.

Answer:
4 turns: 1, 2, 3, 4`}),choices:[{id:"a",text:"4 turns: 1, 2, 3, 4",correct:!0},{id:"b",text:"5 turns including 5",misconceptionId:"range.inclusive",whyWrong:"range(1, 5) stops before 5. The values are 1, 2, 3, and 4 — four turns, not five."},{id:"c",text:"1 turn",misconceptionId:"range.inclusive",whyWrong:"range(1, 5) is not one step. It visits every integer from 1 up to, but not including, 5."}]},{id:"d14-w2",kind:"mcq",conceptIds:["list.alias"],title:"Copy or alias?",prompt:"You want a second independent list. Which line?",estimatedMinutes:1,hintLadder:e({nudge:"b = a is a second name for the same list. Use .copy() when the copy must stay independent.",clue:"Assignment shares the list. .copy() makes an independent list. Not this: b = a; b == a.",partial:`The matching choice for “Copy or alias?” is:
b = a.copy()`,full:`Copy or alias?
Assignment shares the list. .copy() makes an independent list.

Answer:
b = a.copy()`}),choices:[{id:"a",text:"b = a.copy()",correct:!0},{id:"b",text:"b = a",misconceptionId:"list.alias",whyWrong:"b = a is a second name for the same list. An append on b still changes a. Use .copy() for a separate list."},{id:"c",text:"b == a",misconceptionId:"assign.eq",whyWrong:"== asks whether two values match. It does not build a second list. Assign a copy with b = a.copy()."}]},{id:"d14-w3",kind:"predict",conceptIds:["dict.lookup"],title:"Key vs index",prompt:'prices stores the key tea with the value 3. What does print(prices["tea"]) show?',estimatedMinutes:1,hintLadder:e({nudge:"A dict answers by key. The key you write must be one that was stored.",clue:"Use the key that was stored, spelling and type included. Not this: KeyError if you needed prices[0]; None.",partial:`The matching choice for “Key vs index” is:
3`,full:`Key vs index
Use the key that was stored, spelling and type included.

Answer:
3`}),predict:{code:`prices = {"tea": 3}
print(prices["tea"])`,choices:[{id:"a",text:"3",correct:!0},{id:"b",text:"KeyError if you needed prices[0]",misconceptionId:"dict.order.index",whyWrong:'prices["tea"] uses the stored key tea and prints 3. This line does not look up slot 0, so it does not raise KeyError.'},{id:"c",text:"None",misconceptionId:"dict.key.missing",whyWrong:"The string key tea is in the dict, so brackets return 3. A missing key or the wrong type of key does not print None."}]}}],learn:{bigIdea:"A checkpoint is the same Python, just without a worked example holding your hand.",plainEnglish:"Today you show four skills from the week: write a loop that totals a cart through a dict; trace a loop that mutates a list; fix a program that both walks off the end and aliases when it should copy; snap a short Parsons into the usual form. You get a few attempts — treat distractors as known traps, not new ideas.",analogy:{setup:"A swim meet: same strokes you practiced, now with a whistle and a clipboard.",mapping:"The clipboard is the tests. The whistle is the timer. The strokes are for, lists, dicts, copy."},whyItMatters:"Week 3 adds functions. You want these objects steady before names start living in call frames.",workedExample:{id:"d14-ex",title:"The shape you already know",code:`prices = {"tea": 3, "bun": 2}
cart = ["tea", "bun"]
total = 0
for item in cart:
    total = total + prices[item]
print(total)`,subgoals:[{lineStart:1,lineEnd:2,label:"dict plus list"},{lineStart:3,lineEnd:6,label:"loop, add, print once"}],whyItMatters:"This is part (a). Your job is to write it from a prompt, not from this file.",precomputedOutput:"5"}},see:{predict:{id:"d14-pred",kind:"predict",conceptIds:["list.alias"],title:"Predict a mutation",prompt:"What does this code print? Read every line, then pick the matching output.",estimatedMinutes:2,hintLadder:e({nudge:"b = a is a second name for the same list. Use .copy() when the copy must stay independent.",clue:"Assignment shares the list. .copy() makes an independent list. Not this: [1, 2]; [3].",partial:`The matching choice for “Predict a mutation” is:
[1, 2, 3]`,full:`Predict a mutation
Assignment shares the list. .copy() makes an independent list.

Answer:
[1, 2, 3]`}),predict:{code:`xs = [1, 2]
ys = xs
ys.append(3)
print(xs)`,choices:[{id:"a",text:"[1, 2, 3]",correct:!0},{id:"b",text:"[1, 2]",misconceptionId:"list.alias",whyWrong:"ys = xs does not copy the list. append(3) changes the one list both names point at, so xs is [1, 2, 3]."},{id:"c",text:"[3]",misconceptionId:"list.alias",whyWrong:"append adds 3 onto the existing items. It does not replace the list, so xs prints [1, 2, 3], not [3]."}]}},investigate:[{id:"d14-trace",kind:"trace",conceptIds:["list.mutate.iter"],title:"(b) Trace loop-with-mutation",prompt:"Trace to the end. nums starts [1, 2, 3]. The loop appends 9 once, then stops because of the flag. What is nums?",estimatedMinutes:5,hintLadder:e({nudge:"Appending inside a for loop adds items at the tail. A flag can keep that to one extra item.",clue:"The flag lets the append happen once; then the loop finishes the original items. Trace to the end. nums starts [1, 2, 3]. The loop appends 9 once, then stops because of the flag. What is nums?",partial:"When this trace ends, one binding is: nums = [1, 2, 3, 9]",full:`(b) Trace loop-with-mutation
The flag lets the append happen once; then the loop finishes the original items.

Answer:
nums = [1, 2, 3, 9]
done = True
n = 9`}),trace:{code:`nums = [1, 2, 3]
done = False
for n in nums:
    if not done:
        nums.append(9)
        done = True`,finalLocals:{nums:"[1, 2, 3, 9]",done:"True",n:"9"},frames:[{line:1,locals:{nums:"[1, 2, 3]"},stdout:""},{line:2,locals:{nums:"[1, 2, 3]",done:"False"},stdout:""},{line:5,locals:{nums:"[1, 2, 3, 9]",done:"True",n:"1"},stdout:"",note:"Appending while iterating adds work at the tail; the flag keeps it to one extra item."}]}}]},try:[{id:"d14-prog",kind:"blank",conceptIds:["checkpoint.d14"],title:"(a) Loop + list + dict program",prompt:"prices: water=2, pretzel=5, tea=3. cart: pretzel, water, tea, tea. Print the integer total only.",estimatedMinutes:10,fromScratch:!0,tests:[{id:"t1",expectedStdout:`13
`}],referenceSolution:`prices = {"water": 2, "pretzel": 5, "tea": 3}
cart = ["pretzel", "water", "tea", "tea"]
total = 0
for item in cart:
    total = total + prices[item]
print(total)`,hintLadder:e({nudge:"Loop the cart, look each item up in the price dict, and print the total once after the loop.",clue:"water is 2, pretzel is 5, tea is 3, and tea appears twice. Add those lookups. Do not copy the list.",partial:`A line from this solution:
print(total)`,full:`(a) Loop + list + dict program
Loop the cart, look up each price, and print the total after the loop.

Answer:
prices = {"water": 2, "pretzel": 5, "tea": 3}
cart = ["pretzel", "water", "tea", "tea"]
total = 0
for item in cart:
    total = total + prices[item]
print(total)`})},{id:"d14-fix",kind:"fix-bug",conceptIds:["offby.len","list.alias"],title:"(c) Fix off-by-one AND aliasing",prompt:"backup must stay [2, 4, 6] while laps gains 8. Then print each laps value using a safe index loop. Two bugs: alias copy, and range that walks off the end.",estimatedMinutes:8,starterCode:`laps = [2, 4, 6]
backup = laps
backup.append(8)
print(laps)
print(backup)
for i in range(len(laps) + 1):
    print(laps[i])`,bugDescription:"list.alias: backup = laps shares the list; use copy(). offby.len: range(len(laps)+1) includes a bad index.",tests:[{id:"t1",expectedStdout:`[2, 4, 6]
[2, 4, 6, 8]
2
4
6
`}],referenceSolution:`laps = [2, 4, 6]
backup = laps.copy()
backup.append(8)
print(laps)
print(backup)
for i in range(len(laps)):
    print(laps[i])`,hintLadder:e({nudge:"The last valid index is len - 1. range(len(xs)) stays in bounds; range(len(xs) + 1) does not.",clue:"backup = laps shares the list, so use copy() before append. range(len(laps) + 1) walks off the end; range(len(laps)) stays in bounds.",partial:`A line from this solution:
backup = laps.copy()`,full:`(c) Fix off-by-one AND aliasing
Stop one before len. The last item is xs[-1] or xs[len(xs) - 1].

Answer:
laps = [2, 4, 6]
backup = laps.copy()
backup.append(8)
print(laps)
print(backup)
for i in range(len(laps)):
    print(laps[i])`})},{id:"d14-parsons",kind:"parsons",conceptIds:["checkpoint.d14"],title:"(d) Parsons — few attempts",prompt:"Print each score from scores using indexes. Two distractors are classic traps. Aim to solve in at most three tries: body indent, and range(len) not len+1.",estimatedMinutes:6,hintLadder:e({nudge:"Print each score with an index loop. range(len(scores)) stays in bounds, and the print is indented.",clue:"Use range(len(scores)), not len + 1. Indent print(scores[i]) under the for.",partial:`A line from this solution:
print(scores[i])`,full:`(d) Parsons — few attempts
Use range(len(scores)) and indent the print.

Answer:
scores = [10, 20, 30]
for i in range(len(scores)):
    print(scores[i])`}),parsons:{blocks:[{id:"p1",text:"scores = [10, 20, 30]",indent:0},{id:"p2",text:"for i in range(len(scores)):",indent:0},{id:"p3",text:"print(scores[i])",indent:1},{id:"p4",text:"for i in range(len(scores) + 1):",indent:0,distractor:!0,misconceptionId:"offby.len"},{id:"p5",text:"print(scores[i])",indent:0,distractor:!0,misconceptionId:"loop.body.print"}],solution:["p1","p2","p3"]}},{id:"d14-x",kind:"blank",conceptIds:["checkpoint.d14","loop.for","dict.lookup"],title:"Review transfer: kennel nights",prompt:"Same skills, boarding story. rates: cat=20, dog=30. guests: cat, dog, cat. Print the integer bill only. Tests expect 70.",estimatedMinutes:6,fromScratch:!0,isTransfer:!0,transferOf:"d14-prog",contextTag:"pets",tests:[{id:"t1",expectedStdout:`70
`}],referenceSolution:`rates = {"cat": 20, "dog": 30}
guests = ["cat", "dog", "cat"]
total = 0
for g in guests:
    total = total + rates[g]
print(total)`,hintLadder:e({nudge:"Loop the guest list, look each guest up in rates, and print the bill once after the loop.",clue:"cat is 20 and dog is 30. The guest list is cat, dog, cat. Add those three lookups.",partial:`A line from this solution:
print(total)`,full:`Review transfer: kennel nights
Loop the guests, look up each rate, and print the bill after the loop.

Answer:
rates = {"cat": 20, "dog": 30}
guests = ["cat", "dog", "cat"]
total = 0
for g in guests:
    total = total + rates[g]
print(total)`})}],makeItYours:{id:"d14-make",kind:"blank",conceptIds:["checkpoint.d14"],title:"Your own three-item till",prompt:"One dict with two keys, a cart of three items (repeats ok), print the total. Pick your own product names as long as the math is 12.",estimatedMinutes:6,fromScratch:!0,contextTag:"budgeting",tests:[{id:"t1",expectedStdout:`12
`}],referenceSolution:`prices = {"a": 4, "b": 4}
cart = ["a", "b", "a"]
total = 0
for item in cart:
    total = total + prices[item]
print(total)`,hintLadder:e({nudge:"Use a dict with two keys, a cart of three items, add each lookup into a total, and print that total.",clue:"Repeats are fine. The printed total has to be 12. Copying the cart is not part of this task.",partial:`A line from this solution:
print(total)`,full:`Your own three-item till
Two keys, three cart lookups, then print the total.

Answer:
prices = {"a": 4, "b": 4}
cart = ["a", "b", "a"]
total = 0
for item in cart:
    total = total + prices[item]
print(total)`}),explainBack:{prompt:"Name the two bugs in part (c) in your own words.",keyIdeas:["copy","alias","range","len"]}},recap:{bullets:["Cart total: loop list, look up dict, print after.","Aliasing: two names, one list until you copy.","Valid indexes are 0 through len-1; range(len(xs)+1) falls off."],explainBack:{prompt:"Why does range(len(xs)+1) explode, and why does b = a make append visible on both?",keyIdeas:["off-by-one","same object"]},masteryCheck:[{id:"d14-c1",kind:"predict",conceptIds:["slice.end.exclusive"],title:"Slice check",prompt:"What is [10, 20, 30, 40][0:2]?",estimatedMinutes:1,hintLadder:e({nudge:"The stop index is not included, the same exclusive-stop rule as range.",clue:"Include the start index and drop the stop index. Not this: [10, 20, 30]; [20, 30].",partial:`The matching choice for “Slice check” is:
[10, 20]`,full:`Slice check
Include the start index and drop the stop index.

Answer:
[10, 20]`}),predict:{code:"print([10, 20, 30, 40][0:2])",choices:[{id:"a",text:"[10, 20]",correct:!0},{id:"b",text:"[10, 20, 30]",misconceptionId:"slice.end.exclusive",whyWrong:"A slice stops before the end index. [0:2] keeps indexes 0 and 1 only, so the result is [10, 20]."},{id:"c",text:"[20, 30]",misconceptionId:"slice.end.exclusive",whyWrong:"Index 0 is included. [0:2] starts at 10 and stops before 30, so the slice is [10, 20]."}]}},{id:"d14-c2",kind:"mcq",conceptIds:["while.exit"],title:"while still needs an update",prompt:"while n < 5: print(n)  with n starting at 0 and never changing…",estimatedMinutes:1,hintLadder:e({nudge:"The body runs only while the test is still true. Watch the line that updates the test.",clue:"Include a line only if the condition is still true when that print runs. Not this: stops when the condition is first True.; runs five times automatically.",partial:`The matching choice for “while still needs an update” is:
never ends.`,full:`while still needs an update
Include a line only if the condition is still true when that print runs.

Answer:
never ends.`}),choices:[{id:"a",text:"never ends.",correct:!0},{id:"b",text:"stops when the condition is first True.",misconceptionId:"while.exit",whyWrong:"The body runs while n < 5 is true. That test starts true, and n never changes, so the loop does not stop."},{id:"c",text:"runs five times automatically.",misconceptionId:"while.exit",whyWrong:"Nothing in the body updates n. Python does not count five turns for you, so this while never ends."}]},{id:"d14-c3",kind:"blank",conceptIds:["list.alias"],title:"Independent copy",prompt:"a = [1]. Copy to b. Append 2 to b only. Print a then b.",estimatedMinutes:3,fromScratch:!0,tests:[{id:"t1",expectedStdout:`[1]
[1, 2]
`}],referenceSolution:`a = [1]
b = a.copy()
b.append(2)
print(a)
print(b)`,hintLadder:e({nudge:"b = a is a second name for the same list. Use .copy() when the copy must stay independent.",clue:"Assignment shares the list. .copy() makes an independent list. a = [1]. Copy to b. Append 2 to b only. Print a then b.",partial:`A line from this solution:
print(a)`,full:`Independent copy
Assignment shares the list. .copy() makes an independent list.

Answer:
a = [1]
b = a.copy()
b.append(2)
print(a)
print(b)`})}]},levelUp:[{id:"d14-lu",kind:"explain",conceptIds:["list.alias"],title:"Teach the clipboard",prompt:"In two sentences, explain why team = roster does not protect roster from append.",estimatedMinutes:8,keywordRule:["arrow","object","copy()"],hintLadder:e({nudge:"b = a is a second name for the same list. Use .copy() when the copy must stay independent.",clue:"Assignment shares the list. .copy() makes an independent list. In two sentences, explain why team = roster does not protect roster from append.",partial:"Mention arrow, object, copy() when you explain “Teach the clipboard”.",full:"In two sentences, explain why team = roster does not protect roster from append. A clear answer mentions arrow, object, copy()."}),explainBack:{prompt:"Two names, one list. What copies?",keyIdeas:["arrow","object","copy()"]}}],tutor:{simpler:"Write a till (list + dict + loop). Trace a list that grows. Fix copy and range. Snap three Parsons lines. That is the gate.",anotherExample:{id:"d14-ex2",title:"Pet boarding bill",code:`rates = {"cat": 20, "dog": 30}
guests = ["cat", "dog", "cat"]
total = 0
for g in guests:
    total = total + rates[g]
print(total)`,subgoals:[{lineStart:1,lineEnd:2,label:"rates and guest list"},{lineStart:3,lineEnd:6,label:"total 70"}],whyItMatters:"Same checkpoint skill, kennel instead of snacks.",precomputedOutput:"70"},reviewYesterday:"The shop tracker was the dress rehearsal. Today you run it without the rehearsal notes."}};export{n as day14};
