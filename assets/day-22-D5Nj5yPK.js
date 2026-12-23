import{l as e}from"./ladder-ceRaOLKc.js";const n={id:22,week:4,kind:"lesson",title:"Decompose into functions",subtitle:"One verb per function, kitchen scale edition",skills:["decomposition","helpers","main-script"],conceptIds:["func.decompose","func.return"],estimatedMinutes:{core:43,levelUp:12},warmup:[{id:"d22-w1",kind:"predict",conceptIds:["func.print.return"],title:"Checkpoint leftover",prompt:"What is x?",estimatedMinutes:1,hintLadder:e({nudge:"print shows a value and gives back None. return hands the value to the caller.",clue:"If the function prints, the caller receives None. If it returns, the caller receives the value. Not this: 2 then 2; only 2.",partial:`The matching choice for “Checkpoint leftover” is:
2 then None`,full:`Checkpoint leftover
If the function prints, the caller receives None. If it returns, the caller receives the value.

Answer:
2 then None`}),predict:{code:`def f(n):
    print(n)
x = f(2)
print(x)`,choices:[{id:"a",text:"2 then None",correct:!0},{id:"b",text:"2 then 2",misconceptionId:"func.print.return"},{id:"c",text:"only 2",misconceptionId:"func.print.return"}]}},{id:"d22-w2",kind:"mcq",conceptIds:["func.decompose"],title:"Why split?",prompt:"A 40-line recipe script should become functions because…",estimatedMinutes:1,hintLadder:e({nudge:"Stay on this task only: Why split?.",clue:"Apply the lesson idea to “Why split?”. Not this: Python only allows 10 lines in a file.; print inside every helper is required..",partial:`The matching choice for “Why split?” is:
each verb can be tested and reused.`,full:`Why split?
Stay on this task only: Why split?.

Answer:
each verb can be tested and reused.`}),choices:[{id:"a",text:"each verb can be tested and reused.",correct:!0},{id:"b",text:"Python only allows 10 lines in a file.",misconceptionId:"func.print.return"},{id:"c",text:"print inside every helper is required.",misconceptionId:"func.print.return"}]},{id:"d22-w3",kind:"mcq",conceptIds:["return.breaks.loop"],title:"return in a loop",prompt:"If return sits inside for, it…",estimatedMinutes:1,hintLadder:e({nudge:"Stay on this task only: return in a loop.",clue:"Apply the lesson idea to “return in a loop”. Not this: only skips one item, like continue.; prints the item..",partial:`The matching choice for “return in a loop” is:
leaves the whole function immediately.`,full:`return in a loop
Stay on this task only: return in a loop.

Answer:
leaves the whole function immediately.`}),choices:[{id:"a",text:"leaves the whole function immediately.",correct:!0},{id:"b",text:"only skips one item, like continue.",misconceptionId:"return.breaks.loop"},{id:"c",text:"prints the item.",misconceptionId:"func.print.return"}]},{id:"d22-w4",kind:"predict",conceptIds:["func.decompose"],title:"Two helpers",prompt:"What does this code print? Read every line, then pick the matching output.",estimatedMinutes:1,hintLadder:e({nudge:"Stay on this task only: Two helpers.",clue:"Apply the lesson idea to “Two helpers”. Not this: 12; None.",partial:`The matching choice for “Two helpers” is:
4`,full:`Two helpers
Stay on this task only: Two helpers.

Answer:
4`}),predict:{code:`def scale(cups):
    return cups * 2
def bowls(n):
    return n // 3
print(bowls(scale(6)))`,choices:[{id:"a",text:"4",correct:!0},{id:"b",text:"12",misconceptionId:"func.print.return"},{id:"c",text:"None",misconceptionId:"func.print.return"}]}}],learn:{bigIdea:"A program is a set of verbs. Each verb is a function that returns; the script calls them in order.",plainEnglish:"Yesterday's checkpoint already asked you to split load/count/report. Today we practice on purpose: a recipe scaler that used to be one pile of lines becomes scale, bowls, and maybe label. scale returns the new cup count. bowls returns how many portions fit. The main script prints. If you return inside a loop, you leave the function — use continue to skip one item.",analogy:{setup:"A test kitchen with stations: weigh, portion, ticket. Nobody at weigh shouts the final ticket.",mapping:"Stations are functions. The ticket printer is the main script. Return is the dish passed to the next station."},whyItMatters:"The capstone will be unreadable if it is one 80-line block.",workedExample:{id:"d22-ex",title:"Scale then portion",code:`def scale(cups, factor):
    return cups * factor

def bowls(scaled, size):
    return scaled // size

cooks = scale(4, 2)
print(bowls(cooks, 3))`,subgoals:[{lineStart:1,lineEnd:2,label:"scale returns a number"},{lineStart:4,lineEnd:5,label:"bowls returns whole portions"},{lineStart:7,lineEnd:8,label:"main script prints 2"}],whyItMatters:"4 * 2 is 8 cups; 8 // 3 is 2 bowls.",precomputedOutput:"2",precomputedTrace:[{line:7,locals:{cooks:"8"},stdout:""},{line:8,locals:{cooks:"8"},stdout:`2
`}]}},see:{predict:{id:"d22-pred",kind:"predict",conceptIds:["func.decompose"],title:"Predict before you run",prompt:"What does this code print? Choose the output that matches a careful trace.",estimatedMinutes:2,hintLadder:e({nudge:"Stay on this task only: Predict before you run.",clue:"Apply the lesson idea to “Predict before you run”. Not this: 3; None.",partial:`The matching choice for “Predict before you run” is:
x3`,full:`Predict before you run
Stay on this task only: Predict before you run.

Answer:
x3`}),predict:{code:`def label(n):
    return "x" + str(n)
print(label(3))`,choices:[{id:"a",text:"x3",correct:!0},{id:"b",text:"3",misconceptionId:"func.print.return"},{id:"c",text:"None",misconceptionId:"func.print.return"}]}},investigate:[{id:"d22-inv",kind:"mcq",conceptIds:["return.breaks.loop"],title:"First pinch of salt",prompt:"You want every positive spice gram, skipping negatives. Inside the loop you should…",estimatedMinutes:2,hintLadder:e({nudge:"Stay on this task only: First pinch of salt.",clue:"Apply the lesson idea to “First pinch of salt”. Not this: return on the first negative to skip it.; print instead of collecting..",partial:`The matching choice for “First pinch of salt” is:
continue on negatives; return after the loop.`,full:`First pinch of salt
Stay on this task only: First pinch of salt.

Answer:
continue on negatives; return after the loop.`}),choices:[{id:"a",text:"continue on negatives; return after the loop.",correct:!0},{id:"b",text:"return on the first negative to skip it.",misconceptionId:"return.breaks.loop"},{id:"c",text:"print instead of collecting.",misconceptionId:"func.print.return"}]}]},try:[{id:"d22-parsons",kind:"parsons",conceptIds:["func.decompose"],title:"Two verbs plus a print",prompt:"Define double, define label that returns 'n=' plus the number as text, print label(double(3)).",estimatedMinutes:6,hintLadder:e({nudge:"Stay on this task only: Two verbs plus a print.",clue:"Apply the lesson idea to “Two verbs plus a print”. Define double, define label that returns 'n=' plus the number as text, print label(double(3)).",partial:`A line from this solution:
print(label(double(3)))`,full:`Two verbs plus a print
Stay on this task only: Two verbs plus a print.

Answer:
def double(n):
    return n * 2
def label(n):
    return "n=" + str(n)
print(label(double(3)))`}),parsons:{blocks:[{id:"p1",text:"def double(n):",indent:0},{id:"p2",text:"return n * 2",indent:1},{id:"p3",text:"def label(n):",indent:0},{id:"p4",text:'return "n=" + str(n)',indent:1},{id:"p5",text:"print(label(double(3)))",indent:0},{id:"p6",text:"return print(n * 2)",indent:1,distractor:!0,misconceptionId:"func.print.return"},{id:"p7",text:"print(double)",indent:0,distractor:!0,misconceptionId:"func.call.paren"}],solution:["p1","p2","p3","p4","p5"]}},{id:"d22-fix",kind:"fix-bug",conceptIds:["func.print.return"],title:"Helpers that shouted",prompt:"scale and bowls should return. Print only the final bowls count for 5 cups times 2, size 4 (should be 2).",estimatedMinutes:5,starterCode:`def scale(cups, factor):
    print(cups * factor)

def bowls(scaled, size):
    print(scaled // size)

print(bowls(scale(5, 2), 4))`,bugDescription:"func.print.return: helpers print and return None, so bowls gets None. Return both numbers.",tests:[{id:"t1",expectedStdout:`2
`}],referenceSolution:`def scale(cups, factor):
    return cups * factor

def bowls(scaled, size):
    return scaled // size

print(bowls(scale(5, 2), 4))`,hintLadder:e({nudge:"print shows a value and gives back None. return hands the value to the caller.",clue:"If the function prints, the caller receives None. If it returns, the caller receives the value. scale and bowls should return. Print only the final bowls count for 5 cups times 2, size 4 (should be 2).",partial:`A line from this solution:
return cups * factor`,full:`Helpers that shouted
If the function prints, the caller receives None. If it returns, the caller receives the value.

Answer:
def scale(cups, factor):
    return cups * factor

def bowls(scaled, size):
    return scaled // size

print(bowls(scale(5, 2), 4))`})},{id:"d22-blank",kind:"blank",conceptIds:["func.decompose"],title:"From scratch: three functions",prompt:"Write grams(cups) returning cups * 120, shots(grams) returning grams // 30, and label(n) returning 'shots=' + str(n). Print label(shots(grams(2))).",estimatedMinutes:8,fromScratch:!0,starterCode:"",tests:[{id:"t1",expectedStdout:`shots=8
`}],referenceSolution:`def grams(cups):
    return cups * 120

def shots(grams):
    return grams // 30

def label(n):
    return "shots=" + str(n)

print(label(shots(grams(2))))`,hintLadder:e({nudge:"Stay on this task only: From scratch: three functions.",clue:"Apply the lesson idea to “From scratch: three functions”. Write grams(cups) returning cups * 120, shots(grams) returning grams // 30, and label(n) returning 'shots=' + str(n). Print…",partial:`A line from this solution:
print(label(shots(grams(2))))`,full:`From scratch: three functions
Stay on this task only: From scratch: three functions.

Answer:
def grams(cups):
    return cups * 120

def shots(grams):
    return grams // 30

def label(n):
    return "shots=" + str(n)

print(label(shots(grams(2))))`})},{id:"d22-x",kind:"blank",conceptIds:["func.decompose"],title:"Transfer: trail legs",prompt:"Hiking version: miles(hours) returns hours * 3. days(miles) returns miles // 10. Print days(miles(7)).",estimatedMinutes:5,fromScratch:!0,isTransfer:!0,transferOf:"d22-blank",tests:[{id:"t1",expectedStdout:`2
`}],referenceSolution:`def miles(hours):
    return hours * 3

def days(miles):
    return miles // 10

print(days(miles(7)))`,hintLadder:e({nudge:"Stay on this task only: Transfer: trail legs.",clue:"Apply the lesson idea to “Transfer: trail legs”. Hiking version: miles(hours) returns hours * 3. days(miles) returns miles // 10. Print days(miles(7)).",partial:`A line from this solution:
print(days(miles(7)))`,full:`Transfer: trail legs
Stay on this task only: Transfer: trail legs.

Answer:
def miles(hours):
    return hours * 3

def days(miles):
    return miles // 10

print(days(miles(7)))`})}],makeItYours:{id:"d22-make",kind:"blank",conceptIds:["func.decompose"],title:"Your two-step recipe",prompt:"Write two functions that return numbers, chain them, print a final integer of your choice (tests look for a newline).",estimatedMinutes:5,fromScratch:!0,contextTag:"recipes",tests:[{id:"t1",expectedStdoutContains:[`
`]}],referenceSolution:`def double(n):
    return n * 2

def plus(n):
    return n + 1

print(plus(double(3)))`,hintLadder:e({nudge:"Stay on this task only: Your two-step recipe.",clue:"Apply the lesson idea to “Your two-step recipe”. Write two functions that return numbers, chain them, print a final integer of your choice (tests look for a newline).",partial:`A line from this solution:
print(plus(double(3)))`,full:`Your two-step recipe
Stay on this task only: Your two-step recipe.

Answer:
def double(n):
    return n * 2

def plus(n):
    return n + 1

print(plus(double(3)))`}),explainBack:{prompt:"What belongs in a helper versus the main script?",keyIdeas:["return","print","verb"]}},recap:{bullets:["One job per function; return the result.","Main script calls and prints.","return exits the function; continue skips one loop item."],explainBack:{prompt:"Why is a helper that only prints hard to reuse?",keyIdeas:["None","compose","return"]},masteryCheck:[{id:"d22-c1",kind:"predict",conceptIds:["return.breaks.loop"],title:"Predict",prompt:"What does this for loop print? Choose the output that matches a careful trace.",estimatedMinutes:1,hintLadder:e({nudge:"Stay on this task only: Predict.",clue:"Apply the lesson idea to “Predict”. Not this: 4 then 5; 0.",partial:`The matching choice for “Predict” is:
4`,full:`Predict
Stay on this task only: Predict.

Answer:
4`}),predict:{code:`def first_pos(xs):
    for n in xs:
        if n > 0:
            return n
    return 0
print(first_pos([-1, 4, 5]))`,choices:[{id:"a",text:"4",correct:!0},{id:"b",text:"4 then 5",misconceptionId:"return.breaks.loop"},{id:"c",text:"0",misconceptionId:"func.print.return"}]}},{id:"d22-c2",kind:"mcq",conceptIds:["func.decompose"],title:"Name the verb",prompt:"A function that turns cups into grams should probably be named…",estimatedMinutes:1,hintLadder:e({nudge:"Stay on this task only: Name the verb.",clue:"Apply the lesson idea to “Name the verb”. Not this: do_stuff; print.",partial:`The matching choice for “Name the verb” is:
grams or to_grams — a verb/noun for that job.`,full:`Name the verb
Stay on this task only: Name the verb.

Answer:
grams or to_grams — a verb/noun for that job.`}),choices:[{id:"a",text:"grams or to_grams — a verb/noun for that job.",correct:!0},{id:"b",text:"do_stuff",misconceptionId:"func.print.return"},{id:"c",text:"print",misconceptionId:"func.print.return"}]},{id:"d22-c3",kind:"blank",conceptIds:["func.decompose"],title:"Chain two",prompt:"def add1(n) return n+1; def add2(n) return n+2; print add2(add1(1)) which is 4.",estimatedMinutes:3,fromScratch:!0,tests:[{id:"t1",expectedStdout:`4
`}],referenceSolution:`def add1(n):
    return n + 1

def add2(n):
    return n + 2

print(add2(add1(1)))`,hintLadder:e({nudge:"Stay on this task only: Chain two.",clue:"Apply the lesson idea to “Chain two”. def add1(n) return n+1; def add2(n) return n+2; print add2(add1(1)) which is 4.",partial:`A line from this solution:
print(add2(add1(1)))`,full:`Chain two
Stay on this task only: Chain two.

Answer:
def add1(n):
    return n + 1

def add2(n):
    return n + 2

print(add2(add1(1)))`})}]},levelUp:[{id:"d22-lu",kind:"modify",conceptIds:["return.breaks.loop"],title:"Skip spoiled grams",prompt:"Print every nonnegative spice amount, each on its own line. Use continue, not return, for negatives.",estimatedMinutes:10,starterCode:`def show(xs):
    for n in xs:
        if n < 0:
            return
        print(n)
show([3, -1, 4])`,tests:[{id:"t1",expectedStdout:`3
4
`}],referenceSolution:`def show(xs):
    for n in xs:
        if n < 0:
            continue
        print(n)
show([3, -1, 4])`,hintLadder:e({nudge:"Stay on this task only: Skip spoiled grams.",clue:"Apply the lesson idea to “Skip spoiled grams”. Print every nonnegative spice amount, each on its own line. Use continue, not return, for negatives.",partial:`A line from this solution:
continue`,full:`Skip spoiled grams
Stay on this task only: Skip spoiled grams.

Answer:
def show(xs):
    for n in xs:
        if n < 0:
            continue
        print(n)
show([3, -1, 4])`})}],tutor:{simpler:"Write a tiny function for each step. return the number. Call the next function with that number. Print at the end.",anotherExample:{id:"d22-ex2",title:"Sports possessions",code:`def points(goals):
    return goals * 2

def caption(n):
    return "pts " + str(n)

print(caption(points(5)))`,subgoals:[{lineStart:1,lineEnd:2,label:"points return"},{lineStart:4,lineEnd:7,label:"caption then print"}],whyItMatters:"Same decomposition, scoreboard instead of batter.",precomputedOutput:"pts 10"},reviewYesterday:"Checkpoint functions loaded files. Today any messy script can be cut into verbs the same way."}};export{n as day22};
