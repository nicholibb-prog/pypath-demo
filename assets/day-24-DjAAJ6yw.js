import{l as t}from"./ladder-ceRaOLKc.js";const n={id:24,week:4,kind:"lesson",title:"Comprehensions and sorted keys",subtitle:"Build a playlist, then order by rating",skills:["list-comprehensions","sorted","lambda-key"],conceptIds:["list.comp","sorted.key"],estimatedMinutes:{core:44,levelUp:12},warmup:[{id:"d24-w1",kind:"predict",conceptIds:["nest.dict"],title:"Yesterday",prompt:"What does this index or slice print? Read every line, then pick the matching output.",estimatedMinutes:1,hintLadder:t({nudge:"Stay on this task only: Yesterday.",clue:"Apply the lesson idea to “Yesterday”. Not this: b; tracks.",partial:`The matching choice for “Yesterday” is:
a`,full:`Yesterday
Stay on this task only: Yesterday.

Answer:
a`}),predict:{code:`album = {"tracks": ["a", "b"]}
print(album["tracks"][0])`,choices:[{id:"a",text:"a",correct:!0},{id:"b",text:"b",misconceptionId:"dict.order.index"},{id:"c",text:"tracks",misconceptionId:"dict.order.index"}]}},{id:"d24-w2",kind:"mcq",conceptIds:["sort.inplace"],title:"sorted vs sort",prompt:"What is r after r = nums.sort()?",estimatedMinutes:1,hintLadder:t({nudge:"list.sort() changes the list and returns None. sorted(xs) returns a new list.",clue:"If you need the list back, use sorted. sort() itself returns None. Not this: the sorted list, and nums is unchanged.; Error.",partial:`The matching choice for “sorted vs sort” is:
None, and nums is sorted in place.`,full:`sorted vs sort
If you need the list back, use sorted. sort() itself returns None.

Answer:
None, and nums is sorted in place.`}),choices:[{id:"a",text:"None, and nums is sorted in place.",correct:!0},{id:"b",text:"the sorted list, and nums is unchanged.",misconceptionId:"sort.inplace"},{id:"c",text:"Error",misconceptionId:"sort.inplace"}]},{id:"d24-w3",kind:"mcq",conceptIds:["list.comp"],title:"Read a comprehension",prompt:"What is [n * 2 for n in [1, 2, 3]]?",estimatedMinutes:1,hintLadder:t({nudge:"A comprehension builds a new list: [expr for item in items if test].",clue:"Keep the if test next to the item you want to keep. Not this: [1, 2, 3]; 6.",partial:`The matching choice for “Read a comprehension” is:
[2, 4, 6]`,full:`Read a comprehension
Keep the if test next to the item you want to keep.

Answer:
[2, 4, 6]`}),choices:[{id:"a",text:"[2, 4, 6]",correct:!0},{id:"b",text:"[1, 2, 3]",misconceptionId:"loop.body.print"},{id:"c",text:"6",misconceptionId:"loop.body.print"}]},{id:"d24-w4",kind:"predict",conceptIds:["list.comp"],title:"Filter",prompt:"What does this for loop print? Read every line, then pick the matching output.",estimatedMinutes:1,hintLadder:t({nudge:"A comprehension builds a new list: [expr for item in items if test].",clue:"Keep the if test next to the item you want to keep. Not this: [1, -2, 3]; [-2].",partial:`The matching choice for “Filter” is:
[1, 3]`,full:`Filter
Keep the if test next to the item you want to keep.

Answer:
[1, 3]`}),predict:{code:"print([n for n in [1, -2, 3] if n > 0])",choices:[{id:"a",text:"[1, 3]",correct:!0},{id:"b",text:"[1, -2, 3]",misconceptionId:"loop.body.print"},{id:"c",text:"[-2]",misconceptionId:"loop.body.print"}]}}],learn:{bigIdea:"A comprehension is a loop that builds a list. sorted(..., key=...) orders by a tiny function without mutating.",plainEnglish:"Playlists are often list of (title, rating) pairs. Keep the loud ones with [t for t in tracks if t[1] >= 5]. Double ratings with [t[1] * 2 for t in tracks]. To order quietly, ordered = sorted(tracks, key=lambda t: t[1]) — lambda t: t[1] means “use the rating slot.” tracks.sort() would rewrite the original and hand back None, which is the week-2 trap again.",analogy:{setup:"A crate of records. You pick a new crate of only the five-star discs, then you sort that crate by rating without scrambling the original crate.",mapping:"The pick is the comprehension. sorted is the new crate. sort() would dump the original crate on the floor."},whyItMatters:"Filters and rankings show up in every capstone: longest hike, top expense, best track.",workedExample:{id:"d24-ex",title:"Loud tracks, then by rating",code:`tracks = [("intro", 3), ("city", 8), ("night", 9)]
loud = [t[0] for t in tracks if t[1] >= 8]
print(loud)
ordered = sorted(tracks, key=lambda t: t[1])
print(ordered[0][0])`,subgoals:[{lineStart:1,lineEnd:1,label:"title-rating pairs"},{lineStart:2,lineEnd:3,label:"comprehension keeps high ratings"},{lineStart:4,lineEnd:5,label:"sorted by rating; print the quietest title"}],whyItMatters:"loud is ['city', 'night']. The quietest after sort is intro.",precomputedOutput:`['city', 'night']
intro`}},see:{predict:{id:"d24-pred",kind:"predict",conceptIds:["sorted.key"],title:"Predict before you run",prompt:"What is the first title after sorting by the number?",estimatedMinutes:2,hintLadder:t({nudge:"Stay on this task only: Predict before you run.",clue:"Apply the lesson idea to “Predict before you run”. Not this: b; None.",partial:`The matching choice for “Predict before you run” is:
a`,full:`Predict before you run
Stay on this task only: Predict before you run.

Answer:
a`}),predict:{code:`xs = [("b", 2), ("a", 1)]
ys = sorted(xs, key=lambda t: t[1])
print(ys[0][0])`,choices:[{id:"a",text:"a",correct:!0},{id:"b",text:"b",misconceptionId:"sort.inplace"},{id:"c",text:"None",misconceptionId:"sort.inplace"}]}},investigate:[{id:"d24-inv",kind:"mcq",conceptIds:["sort.inplace"],title:"Did the crate move?",prompt:"After ordered = sorted(tracks, key=lambda t: t[1]), tracks is…",estimatedMinutes:2,hintLadder:t({nudge:"list.sort() changes the list and returns None. sorted(xs) returns a new list.",clue:"If you need the list back, use sorted. sort() itself returns None. Not this: sorted too, because sorted mutates.; None.",partial:`The matching choice for “Did the crate move?” is:
unchanged; ordered is a new list.`,full:`Did the crate move?
If you need the list back, use sorted. sort() itself returns None.

Answer:
unchanged; ordered is a new list.`}),choices:[{id:"a",text:"unchanged; ordered is a new list.",correct:!0},{id:"b",text:"sorted too, because sorted mutates.",misconceptionId:"sort.inplace"},{id:"c",text:"None",misconceptionId:"func.print.return"}]}]},try:[{id:"d24-parsons",kind:"parsons",conceptIds:["list.comp"],title:"Titles of loud tracks",prompt:"Build a comprehension that prints titles whose rating is at least 5.",estimatedMinutes:5,hintLadder:t({nudge:"A comprehension builds a new list: [expr for item in items if test].",clue:"Keep the if test next to the item you want to keep. Build a comprehension that prints titles whose rating is at least 5.",partial:`A line from this solution:
print([t[0] for t in tracks if t[1] >= 5])`,full:`Titles of loud tracks
Keep the if test next to the item you want to keep.

Answer:
tracks = [("a", 2), ("b", 9)]
print([t[0] for t in tracks if t[1] >= 5])`}),parsons:{blocks:[{id:"p1",text:'tracks = [("a", 2), ("b", 9)]',indent:0},{id:"p2",text:"print([t[0] for t in tracks if t[1] >= 5])",indent:0},{id:"p3",text:"print(tracks.sort())",indent:0,distractor:!0,misconceptionId:"sort.inplace"},{id:"p4",text:"print([t[0] for t in tracks if t[1] = 5])",indent:0,distractor:!0,misconceptionId:"assign.eq"}],solution:["p1","p2"]}},{id:"d24-fix",kind:"fix-bug",conceptIds:["sort.inplace"],title:"sort returned None",prompt:"Print the titles in rating order: intro then city. Do not use the None from .sort().",estimatedMinutes:5,starterCode:`tracks = [("city", 8), ("intro", 3)]
ordered = tracks.sort(key=lambda t: t[1])
print(ordered[0][0])
print(ordered[1][0])`,bugDescription:"sort.inplace: .sort returns None. Use sorted(...) or sort then use tracks.",tests:[{id:"t1",expectedStdout:`intro
city
`}],referenceSolution:`tracks = [("city", 8), ("intro", 3)]
ordered = sorted(tracks, key=lambda t: t[1])
print(ordered[0][0])
print(ordered[1][0])`,hintLadder:t({nudge:"list.sort() changes the list and returns None. sorted(xs) returns a new list.",clue:"If you need the list back, use sorted. sort() itself returns None. Print the titles in rating order: intro then city. Do not use the None from .sort().",partial:`A line from this solution:
ordered = sorted(tracks, key=lambda t: t[1])`,full:`sort returned None
If you need the list back, use sorted. sort() itself returns None.

Answer:
tracks = [("city", 8), ("intro", 3)]
ordered = sorted(tracks, key=lambda t: t[1])
print(ordered[0][0])
print(ordered[1][0])`})},{id:"d24-blank",kind:"blank",conceptIds:["list.comp"],title:"From scratch: even lengths",prompt:"words = ['night', 'bus', 'city']. Print a list of those whose len is greater than 3 (a comprehension).",estimatedMinutes:6,fromScratch:!0,starterCode:"",tests:[{id:"t1",expectedStdout:`['night', 'city']
`}],referenceSolution:`words = ["night", "bus", "city"]
print([w for w in words if len(w) > 3])`,hintLadder:t({nudge:"A comprehension builds a new list: [expr for item in items if test].",clue:"Keep the if test next to the item you want to keep. words = ['night', 'bus', 'city']. Print a list of those whose len is greater than 3 (a comprehension).",partial:`A line from this solution:
print([w for w in words if len(w) > 3])`,full:`From scratch: even lengths
Keep the if test next to the item you want to keep.

Answer:
words = ["night", "bus", "city"]
print([w for w in words if len(w) > 3])`})},{id:"d24-x",kind:"blank",conceptIds:["sorted.key"],title:"Transfer: hikes by miles",prompt:"hikes = [('oslo', 4), ('nbo', 9), ('lis', 2)]. Print the name of the shortest using sorted and a lambda key.",estimatedMinutes:6,fromScratch:!0,isTransfer:!0,transferOf:"d24-blank",tests:[{id:"t1",expectedStdout:`lis
`}],referenceSolution:`hikes = [("oslo", 4), ("nbo", 9), ("lis", 2)]
ordered = sorted(hikes, key=lambda t: t[1])
print(ordered[0][0])`,hintLadder:t({nudge:"Stay on this task only: Transfer: hikes by miles.",clue:"Apply the lesson idea to “Transfer: hikes by miles”. hikes = [('oslo', 4), ('nbo', 9), ('lis', 2)]. Print the name of the shortest using sorted and a lambda key.",partial:`A line from this solution:
print(ordered[0][0])`,full:`Transfer: hikes by miles
Stay on this task only: Transfer: hikes by miles.

Answer:
hikes = [("oslo", 4), ("nbo", 9), ("lis", 2)]
ordered = sorted(hikes, key=lambda t: t[1])
print(ordered[0][0])`})}],makeItYours:{id:"d24-make",kind:"blank",conceptIds:["list.comp"],title:"Your keep-list",prompt:"Make a list of at least three integers. Print a comprehension of those greater than 0.",estimatedMinutes:5,fromScratch:!0,contextTag:"music",tests:[{id:"t1",expectedStdoutContains:["["]}],referenceSolution:`nums = [1, -3, 4]
print([n for n in nums if n > 0])`,hintLadder:t({nudge:"A comprehension builds a new list: [expr for item in items if test].",clue:"Keep the if test next to the item you want to keep. Make a list of at least three integers. Print a comprehension of those greater than 0.",partial:`A line from this solution:
print([n for n in nums if n > 0])`,full:`Your keep-list
Keep the if test next to the item you want to keep.

Answer:
nums = [1, -3, 4]
print([n for n in nums if n > 0])`}),explainBack:{prompt:"Why is r = xs.sort() a bad way to get a ranked list?",keyIdeas:["None","sorted","mutate"]}},recap:{bullets:["[expr for x in xs if cond] builds a new list.","sorted(xs, key=lambda ...) returns a new ordered list.","xs.sort() mutates and returns None."],explainBack:{prompt:"What does key=lambda t: t[1] tell sorted to use?",keyIdeas:["second","slot","rating"]},masteryCheck:[{id:"d24-c1",kind:"predict",conceptIds:["list.comp"],title:"Predict",prompt:"What does this for loop print? Choose the output that matches a careful trace.",estimatedMinutes:1,hintLadder:t({nudge:"A comprehension builds a new list: [expr for item in items if test].",clue:"Keep the if test next to the item you want to keep. Not this: [0, 1]; 1.",partial:`The matching choice for “Predict” is:
[1, 2]`,full:`Predict
Keep the if test next to the item you want to keep.

Answer:
[1, 2]`}),predict:{code:"print([n + 1 for n in [0, 1]])",choices:[{id:"a",text:"[1, 2]",correct:!0},{id:"b",text:"[0, 1]",misconceptionId:"loop.body.print"},{id:"c",text:"1",misconceptionId:"loop.body.print"}]}},{id:"d24-c2",kind:"mcq",conceptIds:["sort.inplace"],title:"Pick the tool",prompt:"You must keep the original playlist order AND have a ranked copy.",estimatedMinutes:1,hintLadder:t({nudge:"list.sort() changes the list and returns None. sorted(xs) returns a new list.",clue:"If you need the list back, use sorted. sort() itself returns None. Not this: tracks.sort() and also use tracks as the original.; lambda alone sorts..",partial:`The matching choice for “Pick the tool” is:
sorted(tracks, key=...)`,full:`Pick the tool
If you need the list back, use sorted. sort() itself returns None.

Answer:
sorted(tracks, key=...)`}),choices:[{id:"a",text:"sorted(tracks, key=...)",correct:!0},{id:"b",text:"tracks.sort() and also use tracks as the original.",misconceptionId:"sort.inplace"},{id:"c",text:"lambda alone sorts.",misconceptionId:"sort.inplace"}]},{id:"d24-c3",kind:"blank",conceptIds:["list.comp"],title:"Squares",prompt:"Print [1, 4, 9] using a comprehension over range(1, 4).",estimatedMinutes:3,fromScratch:!0,tests:[{id:"t1",expectedStdout:`[1, 4, 9]
`}],referenceSolution:"print([n * n for n in range(1, 4)])",hintLadder:t({nudge:"A comprehension builds a new list: [expr for item in items if test].",clue:"Keep the if test next to the item you want to keep. Print [1, 4, 9] using a comprehension over range(1, 4).",partial:`A line from this solution:
print([n * n for n in range(1, 4)])`,full:`Squares
Keep the if test next to the item you want to keep.

Answer:
print([n * n for n in range(1, 4)])`})}]},levelUp:[{id:"d24-lu",kind:"blank",conceptIds:["sorted.key"],title:"Longest title last",prompt:"titles = ['a', 'night', 'to']. Print them sorted by len, shortest first, using key=len or a lambda.",estimatedMinutes:8,fromScratch:!0,tests:[{id:"t1",expectedStdout:`['a', 'to', 'night']
`}],referenceSolution:`titles = ["a", "night", "to"]
print(sorted(titles, key=len))`,hintLadder:t({nudge:"Stay on this task only: Longest title last.",clue:"Apply the lesson idea to “Longest title last”. titles = ['a', 'night', 'to']. Print them sorted by len, shortest first, using key=len or a lambda.",partial:`A line from this solution:
print(sorted(titles, key=len))`,full:`Longest title last
Stay on this task only: Longest title last.

Answer:
titles = ["a", "night", "to"]
print(sorted(titles, key=len))`})}],tutor:{simpler:"Write [new for old in list if test]. For ranking, ordered = sorted(list, key=lambda item: item[1]).",anotherExample:{id:"d24-ex2",title:"Recipe ratings",code:`dishes = [("dal", 9), ("toast", 4)]
print([d[0] for d in dishes if d[1] >= 8])`,subgoals:[{lineStart:1,lineEnd:1,label:"pairs"},{lineStart:2,lineEnd:2,label:"keep high ratings"}],whyItMatters:"Same comprehension, kitchen instead of crates of vinyl.",precomputedOutput:"['dal']"},reviewYesterday:"Nested pairs like (title, rating) are what comprehensions and sorted keys feed on."}};export{n as day24};
