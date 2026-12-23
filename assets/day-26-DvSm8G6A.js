import{l as t}from"./ladder-ceRaOLKc.js";const n={id:26,week:4,kind:"lesson",title:"assert as tiny tests",subtitle:"Contracts for a tax helper, in cents",skills:["assert","test-functions","integer-money"],conceptIds:["assert.test","func.return"],estimatedMinutes:{core:42,levelUp:12},warmup:[{id:"d26-w1",kind:"predict",conceptIds:["json.loads"],title:"Yesterday",prompt:"What does this index or slice print? Read every line, then pick the matching output.",estimatedMinutes:1,hintLadder:t({nudge:"Stay on this task only: Yesterday.",clue:"Apply the lesson idea to “Yesterday”. Not this: {; n.",partial:`The matching choice for “Yesterday” is:
1`,full:`Yesterday
Stay on this task only: Yesterday.

Answer:
1`}),predict:{code:`import json
print(json.loads('{"n": 1}')["n"])`,choices:[{id:"a",text:"1",correct:!0},{id:"b",text:"{",misconceptionId:"json.str.vs.obj"},{id:"c",text:"n",misconceptionId:"json.str.vs.obj"}]}},{id:"d26-w2",kind:"mcq",conceptIds:["assert.test"],title:"What assert does",prompt:"assert tax(100) == 10 means…",estimatedMinutes:1,hintLadder:t({nudge:"Stay on this task only: What assert does.",clue:"Apply the lesson idea to “What assert does”. Not this: print the value 10.; always skip the function..",partial:`The matching choice for “What assert does” is:
crash if tax(100) is not 10; stay quiet if it is.`,full:`What assert does
Stay on this task only: What assert does.

Answer:
crash if tax(100) is not 10; stay quiet if it is.`}),choices:[{id:"a",text:"crash if tax(100) is not 10; stay quiet if it is.",correct:!0},{id:"b",text:"print the value 10.",misconceptionId:"func.print.return"},{id:"c",text:"always skip the function.",misconceptionId:"func.print.return"}]},{id:"d26-w3",kind:"mcq",conceptIds:["float.eq"],title:"Why cents?",prompt:"Why might 0.1 + 0.2 == 0.3 be False?",estimatedMinutes:1,hintLadder:t({nudge:"Stay on this task only: Why cents?.",clue:"Apply the lesson idea to “Why cents?”. Not this: It is always True.; assert cannot compare numbers..",partial:`The matching choice for “Why cents?” is:
Binary floats are approximations; == wants identical bits.`,full:`Why cents?
Stay on this task only: Why cents?.

Answer:
Binary floats are approximations; == wants identical bits.`}),choices:[{id:"a",text:"Binary floats are approximations; == wants identical bits.",correct:!0},{id:"b",text:"It is always True.",misconceptionId:"float.eq"},{id:"c",text:"assert cannot compare numbers.",misconceptionId:"float.eq"}]},{id:"d26-w4",kind:"predict",conceptIds:["assert.test"],title:"Passing assert",prompt:"What does this code print? Read every line, then pick the matching output.",estimatedMinutes:1,hintLadder:t({nudge:"Stay on this task only: Passing assert.",clue:"Apply the lesson idea to “Passing assert”. Not this: AssertionError; 4.",partial:`The matching choice for “Passing assert” is:
ok`,full:`Passing assert
Stay on this task only: Passing assert.

Answer:
ok`}),predict:{code:`assert 2 + 2 == 4
print("ok")`,choices:[{id:"a",text:"ok",correct:!0},{id:"b",text:"AssertionError",misconceptionId:"none.eq"},{id:"c",text:"4",misconceptionId:"func.print.return"}]}}],learn:{bigIdea:"assert is a one-line test. If the contract breaks, the program dies on purpose.",plainEnglish:"A budget helper is easy to break silently. def tax(cents): return cents // 10 should turn 100 cents into 10. assert tax(100) == 10 is a tripwire. When it passes, nothing prints — so we add print('ok') for the sandbox. Work in integer cents; 0.1 + 0.2 == 0.3 is a famous float trap. Tomorrow you plan a capstone; these asserts will guard its helpers.",analogy:{setup:"A cashier drawer that beeps if the counted coins disagree with the tape.",mapping:"The tape is the assert. The beep is AssertionError. The coins are your function's return value."},whyItMatters:"Tests let you change a function later without guessing.",workedExample:{id:"d26-ex",title:"Ten percent in cents",code:`def tax(cents):
    return cents // 10
assert tax(100) == 10
assert tax(0) == 0
print("ok")`,subgoals:[{lineStart:1,lineEnd:2,label:"helper returns an int"},{lineStart:3,lineEnd:4,label:"two contracts"},{lineStart:5,lineEnd:5,label:"visible success line"}],whyItMatters:"If someone later writes cents / 10, tax(100) becomes 10.0 and the assert can still pass — so we keep //.",precomputedOutput:"ok"}},see:{predict:{id:"d26-pred",kind:"predict",conceptIds:["assert.test"],title:"Predict before you run",prompt:"What happens?",estimatedMinutes:2,hintLadder:t({nudge:"Stay on this task only: Predict before you run.",clue:"Apply the lesson idea to “Predict before you run”. Not this: ok; prints False.",partial:`The matching choice for “Predict before you run” is:
AssertionError; ok never prints`,full:`Predict before you run
Stay on this task only: Predict before you run.

Answer:
AssertionError; ok never prints`}),predict:{code:`assert 1 == 2
print("ok")`,choices:[{id:"a",text:"AssertionError; ok never prints",correct:!0},{id:"b",text:"ok",misconceptionId:"func.print.return"},{id:"c",text:"prints False",misconceptionId:"func.print.return"}]}},investigate:[{id:"d26-inv",kind:"mcq",conceptIds:["none.eq"],title:"assert not None",prompt:"assert result is not None is useful because None…",estimatedMinutes:2,hintLadder:t({nudge:"None is a value. Use is None, and remember print returns None.",clue:"Apply the lesson idea to “assert not None”. Not this: equals 0, so assert result != 0 is enough.; cannot be compared..",partial:`The matching choice for “assert not None” is:
is a missing value, not 0.`,full:`assert not None
None is a value. Use is None, and remember print returns None.

Answer:
is a missing value, not 0.`}),choices:[{id:"a",text:"is a missing value, not 0.",correct:!0},{id:"b",text:"equals 0, so assert result != 0 is enough.",misconceptionId:"none.eq"},{id:"c",text:"cannot be compared.",misconceptionId:"none.eq"}]}]},try:[{id:"d26-parsons",kind:"parsons",conceptIds:["assert.test"],title:"Function then contracts",prompt:"Define discount that returns cents // 5, assert 50 → 10, print ok.",estimatedMinutes:5,hintLadder:t({nudge:"Stay on this task only: Function then contracts.",clue:"Apply the lesson idea to “Function then contracts”. Define discount that returns cents // 5, assert 50 → 10, print ok.",partial:`A line from this solution:
print("ok")`,full:`Function then contracts
Stay on this task only: Function then contracts.

Answer:
def discount(cents):
    return cents // 5
assert discount(50) == 10
print("ok")`}),parsons:{blocks:[{id:"p1",text:"def discount(cents):",indent:0},{id:"p2",text:"return cents // 5",indent:1},{id:"p3",text:"assert discount(50) == 10",indent:0},{id:"p4",text:'print("ok")',indent:0},{id:"p5",text:"return print(cents // 5)",indent:1,distractor:!0,misconceptionId:"func.print.return"},{id:"p6",text:"assert 0.1 + 0.2 == 0.3",indent:0,distractor:!0,misconceptionId:"float.eq"}],solution:["p1","p2","p3","p4"]}},{id:"d26-fix",kind:"fix-bug",conceptIds:["func.print.return"],title:"assert compared to None",prompt:"tax(100) must equal 10. The helper currently prints and returns None, so the assert fails.",estimatedMinutes:5,starterCode:`def tax(cents):
    print(cents // 10)
assert tax(100) == 10
print("ok")`,bugDescription:"func.print.return: assert needs a returned 10, not a printed 10.",tests:[{id:"t1",expectedStdout:`ok
`}],referenceSolution:`def tax(cents):
    return cents // 10
assert tax(100) == 10
print("ok")`,hintLadder:t({nudge:"print shows a value and gives back None. return hands the value to the caller.",clue:"If the function prints, the caller receives None. If it returns, the caller receives the value. tax(100) must equal 10. The helper currently prints and returns None, so the assert fails.",partial:`A line from this solution:
return cents // 10`,full:`assert compared to None
If the function prints, the caller receives None. If it returns, the caller receives the value.

Answer:
def tax(cents):
    return cents // 10
assert tax(100) == 10
print("ok")`})},{id:"d26-blank",kind:"blank",conceptIds:["assert.test"],title:"From scratch: tip helper",prompt:"def tip(cents) returns cents // 5 (20%). Assert tip(100) == 20 and tip(0) == 0. Print ok.",estimatedMinutes:6,fromScratch:!0,starterCode:"",tests:[{id:"t1",expectedStdout:`ok
`}],referenceSolution:`def tip(cents):
    return cents // 5
assert tip(100) == 20
assert tip(0) == 0
print("ok")`,hintLadder:t({nudge:"Stay on this task only: From scratch: tip helper.",clue:"Apply the lesson idea to “From scratch: tip helper”. def tip(cents) returns cents // 5 (20%). Assert tip(100) == 20 and tip(0) == 0. Print ok.",partial:`A line from this solution:
print("ok")`,full:`From scratch: tip helper
Stay on this task only: From scratch: tip helper.

Answer:
def tip(cents):
    return cents // 5
assert tip(100) == 20
assert tip(0) == 0
print("ok")`})},{id:"d26-x",kind:"blank",conceptIds:["assert.test"],title:"Transfer: trail miles",prompt:"def to_km(miles) returns miles * 2 (rough). Assert to_km(3) == 6. Print ok.",estimatedMinutes:5,fromScratch:!0,isTransfer:!0,transferOf:"d26-blank",tests:[{id:"t1",expectedStdout:`ok
`}],referenceSolution:`def to_km(miles):
    return miles * 2
assert to_km(3) == 6
print("ok")`,hintLadder:t({nudge:"Stay on this task only: Transfer: trail miles.",clue:"Apply the lesson idea to “Transfer: trail miles”. def to_km(miles) returns miles * 2 (rough). Assert to_km(3) == 6. Print ok.",partial:`A line from this solution:
print("ok")`,full:`Transfer: trail miles
Stay on this task only: Transfer: trail miles.

Answer:
def to_km(miles):
    return miles * 2
assert to_km(3) == 6
print("ok")`})}],makeItYours:{id:"d26-make",kind:"blank",conceptIds:["assert.test"],title:"Contract your own helper",prompt:"Write any function that returns a number. Assert one correct example. Print ok.",estimatedMinutes:5,fromScratch:!0,contextTag:"budgeting",tests:[{id:"t1",expectedStdout:`ok
`}],referenceSolution:`def double(n):
    return n * 2
assert double(4) == 8
print("ok")`,hintLadder:t({nudge:"Stay on this task only: Contract your own helper.",clue:"Apply the lesson idea to “Contract your own helper”. Write any function that returns a number. Assert one correct example. Print ok.",partial:`A line from this solution:
print("ok")`,full:`Contract your own helper
Stay on this task only: Contract your own helper.

Answer:
def double(n):
    return n * 2
assert double(4) == 8
print("ok")`}),explainBack:{prompt:"What is the point of an assert that passes silently?",keyIdeas:["contract","fail","change"]}},recap:{bullets:["assert expr stops the program if expr is False.","Test return values, not prints inside helpers.","Prefer integer cents over float ==."],explainBack:{prompt:"Why did we print ok after the asserts?",keyIdeas:["stdout","pass","visible"]},masteryCheck:[{id:"d26-c1",kind:"predict",conceptIds:["assert.test"],title:"Predict",prompt:"What does this code print? Choose the output that matches a careful trace.",estimatedMinutes:1,hintLadder:t({nudge:"Stay on this task only: Predict.",clue:"Apply the lesson idea to “Predict”. Not this: 2; AssertionError.",partial:`The matching choice for “Predict” is:
ok`,full:`Predict
Stay on this task only: Predict.

Answer:
ok`}),predict:{code:`assert len("hi") == 2
print("ok")`,choices:[{id:"a",text:"ok",correct:!0},{id:"b",text:"2",misconceptionId:"func.print.return"},{id:"c",text:"AssertionError",misconceptionId:"none.eq"}]}},{id:"d26-c2",kind:"mcq",conceptIds:["float.eq"],title:"Money",prompt:"Best way to test a $0.10 + $0.20 total?",estimatedMinutes:1,hintLadder:t({nudge:"Stay on this task only: Money.",clue:"Apply the lesson idea to “Money”. Not this: assert 0.1 + 0.2 == 0.3; Never test money..",partial:`The matching choice for “Money” is:
assert 10 + 20 == 30 in cents.`,full:`Money
Stay on this task only: Money.

Answer:
assert 10 + 20 == 30 in cents.`}),choices:[{id:"a",text:"assert 10 + 20 == 30 in cents.",correct:!0},{id:"b",text:"assert 0.1 + 0.2 == 0.3",misconceptionId:"float.eq"},{id:"c",text:"Never test money.",misconceptionId:"float.eq"}]},{id:"d26-c3",kind:"blank",conceptIds:["assert.test"],title:"len contract",prompt:"Assert len('abc') == 3 then print ok.",estimatedMinutes:2,fromScratch:!0,tests:[{id:"t1",expectedStdout:`ok
`}],referenceSolution:`assert len("abc") == 3
print("ok")`,hintLadder:t({nudge:"Stay on this task only: len contract.",clue:"Apply the lesson idea to “len contract”. Assert len('abc') == 3 then print ok.",partial:`A line from this solution:
print("ok")`,full:`len contract
Stay on this task only: len contract.

Answer:
assert len("abc") == 3
print("ok")`})}]},levelUp:[{id:"d26-lu",kind:"blank",conceptIds:["assert.test"],title:"Table of cases",prompt:"def clamp(n): return 0 if n < 0 else n. Assert clamp(-2)==0, clamp(5)==5. Print ok.",estimatedMinutes:10,fromScratch:!0,tests:[{id:"t1",expectedStdout:`ok
`}],referenceSolution:`def clamp(n):
    if n < 0:
        return 0
    return n
assert clamp(-2) == 0
assert clamp(5) == 5
print("ok")`,hintLadder:t({nudge:"Stay on this task only: Table of cases.",clue:"Apply the lesson idea to “Table of cases”. def clamp(n): return 0 if n < 0 else n. Assert clamp(-2)==0, clamp(5)==5. Print ok.",partial:`A line from this solution:
print("ok")`,full:`Table of cases
Stay on this task only: Table of cases.

Answer:
def clamp(n):
    if n < 0:
        return 0
    return n
assert clamp(-2) == 0
assert clamp(5) == 5
print("ok")`})}],tutor:{simpler:"Write the function. Under it, assert call == expected. If you were wrong, Python yells. Print ok when the contracts hold.",anotherExample:{id:"d26-ex2",title:"Sports plus-minus",code:`def plus(a, b):
    return a + b
assert plus(2, 5) == 7
print("ok")`,subgoals:[{lineStart:1,lineEnd:2,label:"helper"},{lineStart:3,lineEnd:4,label:"contract plus success line"}],whyItMatters:"Same assert pattern, scoreboard instead of tax.",precomputedOutput:"ok"},reviewYesterday:"JSON gave you structures. Asserts prove the helpers that chew those structures still work."}};export{n as day26};
