import{l as e}from"./ladder-ceRaOLKc.js";const s={id:11,week:2,kind:"lesson",title:"List methods and aliasing",subtitle:"Two names, one pet roster",skills:["list-methods","aliasing","copy-vs-name"],conceptIds:["list.methods","list.alias"],estimatedMinutes:{core:40,levelUp:16},warmup:[{id:"d11-w1",kind:"predict",conceptIds:["list.index"],title:"Yesterday's index",prompt:"pets[0] picks a slot. Which name prints?",estimatedMinutes:1,hintLadder:e({nudge:"pets[0] is the first slot. Who is standing there?",clue:"Counting starts at 0. The last name would be pets[-1].",partial:"The first name, Miso, prints.",full:"print(pets[0]) shows Miso. Nori is 1. Bean is last."}),predict:{code:`pets = ["Miso", "Nori", "Bean"]
print(pets[0])`,choices:[{id:"a",text:"Miso",correct:!0},{id:"b",text:"Nori",misconceptionId:"index.one",whyWrong:"Index 0 is the first name, Miso. Nori is index 1, not the start."},{id:"c",text:"Bean",whyWrong:"Bean is the last name, pets[-1]. pets[0] is the first name, Miso."}]}},{id:"d11-w2",kind:"mcq",conceptIds:["list.alias"],title:"Does assignment copy a list?",prompt:'After team = roster, then team.append("Kai"), does roster change?',estimatedMinutes:1,hintLadder:e({nudge:"team = roster, then team.append. Did roster get a private copy?",clue:"Two names, one list. append is visible through both.",partial:"Yes — both names see Kai.",full:"roster changes too. Assignment did not photocopy, and == is not a copy."}),choices:[{id:"a",text:"Yes — both names point at the same list.",correct:!0},{id:"b",text:"No — assignment photocopies the list.",misconceptionId:"list.alias",whyWrong:"team = roster does not photocopy. Both names see the append."},{id:"c",text:"Only if you use ==",misconceptionId:"assign.eq",whyWrong:"== compares values. It is not how you copy or share a list."}]},{id:"d11-w3",kind:"mcq",conceptIds:["list.concat.inplace"],title:"append a list?",prompt:"What does xs.append([1, 2]) do to xs if xs started as [0]?",estimatedMinutes:1,hintLadder:e({nudge:"append takes one object. What if that object is itself a list?",clue:"Length grows by 1. extend would have unpacked the items.",partial:"xs becomes [0, [1, 2]]",full:"xs.append([1, 2]) nests a list. It does not become [0, 1, 2], and it does not return a new list you must catch."}),choices:[{id:"a",text:"xs becomes [0, [1, 2]] — one new item, which is a list.",correct:!0},{id:"b",text:"xs becomes [0, 1, 2] because append extends.",misconceptionId:"list.concat.inplace",whyWrong:"append adds one item. That item can be a whole list, so you get [0, [1, 2]], not three numbers."},{id:"c",text:"xs stays [0]; append returns the new list.",misconceptionId:"list.concat.inplace",whyWrong:"append changes xs and returns None. The new list is not handed back for you to ignore."}]},{id:"d11-w4",kind:"predict",conceptIds:["sort.inplace"],title:"sort's return value",prompt:"nums.sort() is stored in r. What does print(r) show?",estimatedMinutes:1,hintLadder:e({nudge:"sort() changes nums. What does it give back to r?",clue:"In-place methods often return None.",partial:"r is None, not the list.",full:"print(r) shows None. The sorted order lives in nums, not in r."}),predict:{code:`nums = [3, 1]
r = nums.sort()
print(r)`,choices:[{id:"a",text:"None",correct:!0},{id:"b",text:"[1, 3]",misconceptionId:"sort.inplace",whyWrong:"sort() rearranges nums and returns None. r is None, not the sorted list."},{id:"c",text:"[3, 1]",misconceptionId:"sort.inplace",whyWrong:"sort() does change the order, but the value it returns is None. r is not the old list either."}]}}],learn:{bigIdea:"List methods edit the list in place. A second name for that list sees the edits.",plainEnglish:'pets.append("Nori") grows the same list object. If crew = pets, you did not get a photocopy; you got two sticky notes on one roster. crew.append("Bean") makes pets show Bean too. Take a copy with pets.copy() or pets[:] when you want a separate list. sort() rearranges in place and returns None; sorted(pets) would build a new list.',analogy:{setup:"Two name tags stuck on the same kennel clipboard. Crossing off a name with either tag changes the one clipboard.",mapping:"The clipboard is the list object. The tags are variable names. copy() is photocopying the clipboard."},whyItMatters:"Aliasing bugs look like “my other variable magically changed.” You will spend week 2 learning to see one object, two arrows.",workedExample:{id:"d11-ex",title:"Shared kennel roster",code:`pets = ["Miso"]
crew = pets
crew.append("Nori")
print(pets)
print(crew)`,subgoals:[{lineStart:1,lineEnd:1,label:"one list object"},{lineStart:2,lineEnd:2,label:"second name, same object"},{lineStart:3,lineEnd:5,label:"mutate through crew; both prints match"}],whyItMatters:"Both prints show Miso and Nori because there was never a second list.",precomputedOutput:`['Miso', 'Nori']
['Miso', 'Nori']`,precomputedTrace:[{line:1,locals:{pets:"['Miso']"},stdout:""},{line:2,locals:{pets:"['Miso']",crew:"['Miso']"},stdout:"",aliases:[["pets","crew"]],note:"Two arrows, one list."},{line:3,locals:{pets:"['Miso', 'Nori']",crew:"['Miso', 'Nori']"},stdout:"",aliases:[["pets","crew"]]},{line:4,locals:{pets:"['Miso', 'Nori']",crew:"['Miso', 'Nori']"},stdout:`['Miso', 'Nori']
`,aliases:[["pets","crew"]]},{line:5,locals:{pets:"['Miso', 'Nori']",crew:"['Miso', 'Nori']"},stdout:`['Miso', 'Nori']
['Miso', 'Nori']
`,aliases:[["pets","crew"]]}]}},see:{predict:{id:"d11-pred",kind:"predict",conceptIds:["list.alias"],title:"Predict before you run",prompt:"team is another name for roster, then team.append. What does print(roster) show?",estimatedMinutes:2,hintLadder:e({nudge:'team = roster means one list. team.append("Linus") edits that list.',clue:"Printing roster shows the append.",partial:"['Ada', 'Linus']",full:"print(roster) shows ['Ada', 'Linus']. Ada is still there."}),predict:{code:`roster = ["Ada"]
team = roster
team.append("Linus")
print(roster)`,choices:[{id:"a",text:"['Ada', 'Linus']",correct:!0},{id:"b",text:"['Ada']",misconceptionId:"list.alias",whyWrong:"team.append changes the one shared list. roster shows Linus too, not only Ada."},{id:"c",text:"['Linus']",misconceptionId:"list.alias",whyWrong:"append adds Linus. It does not delete Ada. Both names are still in the one list."}]}},investigate:[{id:"d11-inv",kind:"trace",conceptIds:["list.alias"],title:"Two names, one list",prompt:"Fill the final values. Both names should show the same list after append.",estimatedMinutes:4,hintLadder:e({nudge:"Both names should show the same list after the append.",clue:"roster and team are one object: Ada then Linus.",partial:`roster = ['Ada', 'Linus']
team = ['Ada', 'Linus']`,full:"Final locals: roster and team are both ['Ada', 'Linus']."}),trace:{code:`roster = ["Ada"]
team = roster
team.append("Linus")`,finalLocals:{roster:"['Ada', 'Linus']",team:"['Ada', 'Linus']"},frames:[{line:1,locals:{roster:"['Ada']"},stdout:""},{line:2,locals:{roster:"['Ada']",team:"['Ada']"},stdout:"",aliases:[["roster","team"]]},{line:3,locals:{roster:"['Ada', 'Linus']",team:"['Ada', 'Linus']"},stdout:"",aliases:[["roster","team"]],note:"One list object, two names."}]}},{id:"d11-inv2",kind:"mcq",conceptIds:["list.mutate.iter"],title:"Remove while looping",prompt:"Why is for x in xs: xs.remove(x) a bad idea?",estimatedMinutes:2,hintLadder:e({nudge:"Deleting from the list you are walking shifts the later items.",clue:"The loop does not snapshot the list for you. remove is real.",partial:"Items slide left and some get skipped.",full:"for x in xs: xs.remove(x) skips values. Build a new list, or loop over a copy."}),choices:[{id:"a",text:"Deleting slides later items left, so the loop skips some.",correct:!0},{id:"b",text:"It is fine; the loop copies the list first.",misconceptionId:"list.mutate.iter",whyWrong:"The loop does not copy first. Removing from the same list slides items and skips some."},{id:"c",text:"remove does not exist on lists.",misconceptionId:"list.mutate.iter",whyWrong:"remove exists. The danger is using it on the list you are currently looping."}]}]},try:[{id:"d11-parsons",kind:"parsons",conceptIds:["list.alias"],title:"Copy, then adopt",prompt:"Copy the roster, append Kai only to the copy, print original then copy.",estimatedMinutes:5,hintLadder:e({nudge:"Kai should join only the copy. The original roster stays Ada.",clue:"team = roster.copy() before the append. Do not append to roster.",partial:`team = roster.copy()
team.append("Kai")`,full:`roster = ["Ada"]
team = roster.copy()
team.append("Kai")
print(roster)
print(team)
Skip team = roster and roster.append("Kai").`}),parsons:{blocks:[{id:"p1",text:'roster = ["Ada"]',indent:0},{id:"p2",text:"team = roster.copy()",indent:0},{id:"p3",text:'team.append("Kai")',indent:0},{id:"p4",text:"print(roster)",indent:0},{id:"p5",text:"print(team)",indent:0},{id:"p6",text:"team = roster",indent:0,distractor:!0,misconceptionId:"list.alias"},{id:"p7",text:'roster.append("Kai")',indent:0,distractor:!0,misconceptionId:"list.alias"}],solution:["p1","p2","p3","p4","p5"]}},{id:"d11-blank",kind:"blank",conceptIds:["list.methods"],title:"From scratch: adopt then sort",prompt:'Start with pets = ["Bean", "Ada"]. Append Miso, sort the list in place, then print pets.',estimatedMinutes:6,fromScratch:!0,starterCode:"",tests:[{id:"t1",expectedStdout:`['Ada', 'Bean', 'Miso']
`}],referenceSolution:`pets = ["Bean", "Ada"]
pets.append("Miso")
pets.sort()
print(pets)`,hintLadder:e({nudge:"Start from Bean, Ada. Append Miso, sort in place, print pets.",clue:"append then sort. sort returns None, so print pets, not the sort call.",partial:`pets = ["Bean", "Ada"]
pets.append("Miso")
pets.sort()
print(pets)`,full:`pets = ["Bean", "Ada"]
pets.append("Miso")
pets.sort()
print(pets)`})},{id:"d11-x",kind:"blank",conceptIds:["list.alias"],title:"Transfer: bench copy",prompt:'Sports version: starters = ["Jo"]. Make bench a real copy, append "Mo" to bench only, print starters then bench.',estimatedMinutes:5,fromScratch:!0,isTransfer:!0,transferOf:"d11-fix",tests:[{id:"t1",expectedStdout:`['Jo']
['Jo', 'Mo']
`}],referenceSolution:`starters = ["Jo"]
bench = starters.copy()
bench.append("Mo")
print(starters)
print(bench)`,hintLadder:e({nudge:"starters must stay ['Jo']. Mo belongs only on the copy.",clue:"bench = starters.copy() before append.",partial:`bench = starters.copy()
bench.append("Mo")`,full:`starters = ["Jo"]
bench = starters.copy()
bench.append("Mo")
print(starters)
print(bench)`})}],makeItYours:{id:"d11-make",kind:"blank",conceptIds:["list.methods"],title:"Your pet lineup",prompt:"Make a list of two pet names (real or invented). Append a third. Print the list.",estimatedMinutes:5,fromScratch:!0,contextTag:"pets",tests:[{id:"t1",expectedStdoutContains:["["]}],referenceSolution:`pets = ["Miso", "Nori"]
pets.append("Puddle")
print(pets)`,hintLadder:e({nudge:"A list of two pet names, append a third, print the list.",clue:"Square brackets, then append, then print the name of the list.",partial:`pets = ["Miso", "Nori"]
pets.append("Puddle")
print(pets)`,full:`pets = ["Miso", "Nori"]
pets.append("Puddle")
print(pets)
Your names can differ.`}),explainBack:{prompt:"Why does team = roster; team.append('Kai') change roster?",keyIdeas:["same","object","copy"]}},recap:{bullets:["append / pop / sort mutate the list and mostly return None.","b = a aliases; b = a.copy() (or a[:]) copies the outer list.","Do not remove items from a list you are currently looping."],explainBack:{prompt:"Draw two arrows into one list. What happens when either name appends?",keyIdeas:["one object","both names","copy()"]},masteryCheck:[{id:"d11-c1",kind:"predict",conceptIds:["list.alias"],title:"Predict",prompt:"b = a, then b.append(2). What does print(a) show?",estimatedMinutes:1,hintLadder:e({nudge:"b = a, then b.append(2). print(a) follows the same list.",clue:"You should see both numbers.",partial:"print(a) shows [1, 2].",full:"print(a) shows [1, 2]. Not [1] and not [2]."}),predict:{code:`a = [1]
b = a
b.append(2)
print(a)`,choices:[{id:"a",text:"[1, 2]",correct:!0},{id:"b",text:"[1]",misconceptionId:"list.alias",whyWrong:"b = a is a second name, not a copy. append through b is visible on a."},{id:"c",text:"[2]",misconceptionId:"list.alias",whyWrong:"append adds 2 beside 1. It does not replace the list with only 2."}]}},{id:"d11-c2",kind:"mcq",conceptIds:["copy.slice.shallow"],title:"Slice copy depth",prompt:"a = [[1]]; b = a[:]; b[0].append(2) — does a change?",estimatedMinutes:1,hintLadder:e({nudge:"a[:] copies the outer list. The inner list is still shared.",clue:"b[0].append(2) edits that shared inner list.",partial:"Yes — a changes too.",full:"a becomes [[1, 2]] as well. A slice is shallow. It does not crash."}),choices:[{id:"a",text:"Yes — the inner list is still shared.",correct:!0},{id:"b",text:"No — a[:] copies nested lists too.",misconceptionId:"copy.slice.shallow",whyWrong:"a[:] copies the outer list only. The inner list is still shared, so a changes too."},{id:"c",text:"It crashes.",misconceptionId:"copy.slice.shallow",whyWrong:"This does not crash. Both names show [[1, 2]] because the inner list was never copied."}]},{id:"d11-c3",kind:"fix-bug",conceptIds:["list.concat.inplace"],title:"Extend, not nest",prompt:"xs should become [10, 20, 30]. It currently nests a list because of append.",estimatedMinutes:3,starterCode:`xs = [10]
xs.append([20, 30])
print(xs)`,bugDescription:"list.concat.inplace: append adds one item. Use extend or +=.",tests:[{id:"t1",expectedStdout:`[10, 20, 30]
`}],referenceSolution:`xs = [10]
xs.extend([20, 30])
print(xs)`,hintLadder:e({nudge:"You want [10, 20, 30], not [10, [20, 30]]. Which method unpacks?",clue:"extend adds each item. append would nest.",partial:"xs.extend([20, 30])",full:`xs = [10]
xs.extend([20, 30])
print(xs)`})}]},levelUp:[{id:"d11-fix",kind:"fix-bug",conceptIds:["list.alias"],title:"Level-up: the extra hamster",prompt:"backup should stay ['Miso'] while kennel gains 'Nori'. Fix the copy.",estimatedMinutes:5,starterCode:`kennel = ["Miso"]
backup = kennel
kennel.append("Nori")
print(backup)
print(kennel)`,bugDescription:"list.alias: backup = kennel aliases. Use kennel.copy() or kennel[:].",tests:[{id:"t1",expectedStdout:`['Miso']
['Miso', 'Nori']
`}],referenceSolution:`kennel = ["Miso"]
backup = kennel.copy()
kennel.append("Nori")
print(backup)
print(kennel)`,hintLadder:e({nudge:"backup should stay ['Miso'] after kennel appends Nori.",clue:"backup = kennel shares the list. Copy first.",partial:"backup = kennel.copy()",full:`kennel = ["Miso"]
backup = kennel.copy()
kennel.append("Nori")
print(backup)
print(kennel)`})},{id:"d11-lu",kind:"trace",conceptIds:["copy.slice.shallow"],title:"Shallow copy kennel rows",prompt:"After b = a[:] and mutating the inner list, what are a and b?",estimatedMinutes:10,hintLadder:e({nudge:"a[:] copied the outer list only. Then the inner list grew.",clue:"Both names still point at that same inner list.",partial:`a = [[1, 2]]
b = [[1, 2]]`,full:"Final locals: a and b are both [[1, 2]]. The slice did not clone the inner list."}),trace:{code:`a = [[1]]
b = a[:]
b[0].append(2)`,finalLocals:{a:"[[1, 2]]",b:"[[1, 2]]"}}}],tutor:{simpler:"b = a on lists is two names for one list. append through either name edits both views. Copy when you need a twin.",anotherExample:{id:"d11-ex2",title:"Music queue alias",code:`queue = ["intro"]
now = queue
now.append("verse")
print(queue)`,subgoals:[{lineStart:1,lineEnd:2,label:"alias the queue"},{lineStart:3,lineEnd:4,label:"mutate; original sees it"}],whyItMatters:"Same aliasing story, playlist instead of pets.",precomputedOutput:"['intro', 'verse']"},reviewYesterday:"You picked items with indexes. Today you grow, sort, and accidentally share those lists."}};export{s as day11};
