import{l as e}from"./ladder-ceRaOLKc.js";const n={id:23,week:4,kind:"lesson",title:"Nested collections",subtitle:"A roster is a dict with a list inside",skills:["nested-lists","list-of-dicts","unpacking"],conceptIds:["nest.list","nest.dict"],estimatedMinutes:{core:45,levelUp:12},warmup:[{id:"d23-w1",kind:"predict",conceptIds:["func.decompose"],title:"Yesterday",prompt:"What does this code print? Read every line, then pick the matching output.",estimatedMinutes:1,hintLadder:e({nudge:"Stay on this task only: Yesterday.",clue:"Apply the lesson idea to “Yesterday”. Not this: None; 5.",partial:`The matching choice for “Yesterday” is:
10`,full:`Yesterday
Stay on this task only: Yesterday.

Answer:
10`}),predict:{code:`def double(n):
    return n * 2
print(double(5))`,choices:[{id:"a",text:"10",correct:!0},{id:"b",text:"None",misconceptionId:"func.print.return"},{id:"c",text:"5",misconceptionId:"func.print.return"}]}},{id:"d23-w2",kind:"mcq",conceptIds:["nest.dict"],title:"First player",prompt:"team = {'name': 'foxes', 'players': ['Ada', 'Linus']}. How do you get Ada?",estimatedMinutes:1,hintLadder:e({nudge:"Stay on this task only: First player.",clue:"Apply the lesson idea to “First player”. Not this: team[0]; team['Ada'].",partial:`The matching choice for “First player” is:
team['players'][0]`,full:`First player
Stay on this task only: First player.

Answer:
team['players'][0]`}),choices:[{id:"a",text:"team['players'][0]",correct:!0},{id:"b",text:"team[0]",misconceptionId:"dict.order.index"},{id:"c",text:"team['Ada']",misconceptionId:"dict.order.index"}]},{id:"d23-w3",kind:"mcq",conceptIds:["unpack.mismatch"],title:"Unpack a row",prompt:"a, b = [1, 2, 3] …",estimatedMinutes:1,hintLadder:e({nudge:"Stay on this task only: Unpack a row.",clue:"Apply the lesson idea to “Unpack a row”. Not this: a is 1, b is [2, 3]; It always works..",partial:`The matching choice for “Unpack a row” is:
ValueError — too many values to unpack.`,full:`Unpack a row
Stay on this task only: Unpack a row.

Answer:
ValueError — too many values to unpack.`}),choices:[{id:"a",text:"ValueError — too many values to unpack.",correct:!0},{id:"b",text:"a is 1, b is [2, 3]",misconceptionId:"unpack.mismatch"},{id:"c",text:"It always works.",misconceptionId:"unpack.mismatch"}]},{id:"d23-w4",kind:"predict",conceptIds:["nest.list"],title:"Grid cell",prompt:"What does this code print? Read every line, then pick the matching output.",estimatedMinutes:1,hintLadder:e({nudge:"Stay on this task only: Grid cell.",clue:"Apply the lesson idea to “Grid cell”. Not this: 1; 2.",partial:`The matching choice for “Grid cell” is:
3`,full:`Grid cell
Stay on this task only: Grid cell.

Answer:
3`}),predict:{code:`grid = [[1, 2], [3, 4]]
print(grid[1][0])`,choices:[{id:"a",text:"3",correct:!0},{id:"b",text:"1",misconceptionId:"index.one"},{id:"c",text:"2",misconceptionId:"index.one"}]}}],learn:{bigIdea:"Values can contain values. You walk inward with extra [key] or [index] steps.",plainEnglish:"A sports team is not a flat list. It is a dict with a name and a players list. team['players'][0] is the first jersey. A season can be a list of those dicts. Unpacking name, score = row needs exactly two items. Copying with season[:] copies the outer list only — inner dicts stay shared (the shallow-copy lesson from week 2, now nested).",analogy:{setup:"A binder of teams. Each tab is a dict. Inside a tab, a page of player names is a list.",mapping:"Binder = outer list. Tab = dict. Page = inner list. Opening tab then line 0 is [0]['players'][0]."},whyItMatters:"JSON, CSVs of rows, and your capstone trips will all be nested. Tuples (immutable sequences) and sets (unique hashable items) show up in real Python next to these shapes; PyPath keeps them as Reference + misconception notes for now, not a separate day — unpacking a two-item row is the closest drill today.",workedExample:{id:"d23-ex",title:"Foxes roster",code:`team = {"name": "foxes", "players": ["Ada", "Linus"]}
print(team["name"])
print(team["players"][0])
for p in team["players"]:
    print(p)`,subgoals:[{lineStart:1,lineEnd:1,label:"dict holding a list"},{lineStart:2,lineEnd:3,label:"outer key, then inner index"},{lineStart:4,lineEnd:5,label:"walk the inner list"}],whyItMatters:"You never need team[0] — there is no positional first pair.",precomputedOutput:`foxes
Ada
Ada
Linus`,precomputedTrace:[{line:1,locals:{team:"{'name': 'foxes', 'players': ['Ada', 'Linus']}"},stdout:""},{line:2,locals:{team:"{'name': 'foxes', 'players': ['Ada', 'Linus']}"},stdout:`foxes
`},{line:3,locals:{team:"{'name': 'foxes', 'players': ['Ada', 'Linus']}"},stdout:`foxes
Ada
`}]}},see:{predict:{id:"d23-pred",kind:"predict",conceptIds:["nest.dict"],title:"Predict before you run",prompt:"What does this index or slice print? Read every line, then pick the matching output.",estimatedMinutes:2,hintLadder:e({nudge:"Stay on this task only: Predict before you run.",clue:"Apply the lesson idea to “Predict before you run”. Not this: oslo; KeyError.",partial:`The matching choice for “Predict before you run” is:
4`,full:`Predict before you run
Stay on this task only: Predict before you run.

Answer:
4`}),predict:{code:`trips = [{"name": "oslo", "miles": 4}]
print(trips[0]["miles"])`,choices:[{id:"a",text:"4",correct:!0},{id:"b",text:"oslo",misconceptionId:"func.print.return"},{id:"c",text:"KeyError",misconceptionId:"dict.key.missing"}]}},investigate:[{id:"d23-w5",kind:"mcq",conceptIds:["nest.list"],title:"One-item tuple?",prompt:"Which value is a one-item tuple?",estimatedMinutes:1,hintLadder:e({nudge:"Stay on this task only: One-item tuple?.",clue:"Apply the lesson idea to “One-item tuple?”. Not this: (3); [3,].",partial:`The matching choice for “One-item tuple?” is:
(3,)`,full:`One-item tuple?
Stay on this task only: One-item tuple?.

Answer:
(3,)`}),choices:[{id:"a",text:"(3,)",correct:!0},{id:"b",text:"(3)",misconceptionId:"tuple.comma"},{id:"c",text:"[3,]",misconceptionId:"tuple.comma"}]},{id:"d23-w6",kind:"mcq",conceptIds:["nest.list"],title:"What can a set hold?",prompt:"Which line runs without TypeError?",estimatedMinutes:1,hintLadder:e({nudge:"Stay on this task only: What can a set hold?.",clue:"Apply the lesson idea to “What can a set hold?”. Not this: s = {[1, 2], [3]}; s = {{1: 2}}.",partial:`The matching choice for “What can a set hold?” is:
s = {1, 2, 3}`,full:`What can a set hold?
Stay on this task only: What can a set hold?.

Answer:
s = {1, 2, 3}`}),choices:[{id:"a",text:"s = {1, 2, 3}",correct:!0},{id:"b",text:"s = {[1, 2], [3]}",misconceptionId:"set.unhashable"},{id:"c",text:"s = {{1: 2}}",misconceptionId:"set.unhashable"}]},{id:"d23-inv",kind:"trace",conceptIds:["copy.slice.shallow"],title:"Shallow copy of a grid",prompt:"After b = a[:] and b[0].append(9), what is a?",estimatedMinutes:3,hintLadder:e({nudge:"Stay on this task only: Shallow copy of a grid.",clue:"Apply the lesson idea to “Shallow copy of a grid”. After b = a[:] and b[0].append(9), what is a?",partial:"When this trace ends, one binding is: a = [[1, 9], [2]]",full:`Shallow copy of a grid
Stay on this task only: Shallow copy of a grid.

Answer:
a = [[1, 9], [2]]
b = [[1, 9], [2]]`}),trace:{code:`a = [[1], [2]]
b = a[:]
b[0].append(9)`,finalLocals:{a:"[[1, 9], [2]]",b:"[[1, 9], [2]]"}}}]},try:[{id:"d23-parsons",kind:"parsons",conceptIds:["nest.dict"],title:"Print team then first player",prompt:"Build the foxes dict and print name then players[0].",estimatedMinutes:5,hintLadder:e({nudge:"Stay on this task only: Print team then first player.",clue:"Apply the lesson idea to “Print team then first player”. Build the foxes dict and print name then players[0].",partial:`A line from this solution:
print(team["name"])`,full:`Print team then first player
Stay on this task only: Print team then first player.

Answer:
team = {"name": "foxes", "players": ["Ada"]}
print(team["name"])
print(team["players"][0])`}),parsons:{blocks:[{id:"p1",text:'team = {"name": "foxes", "players": ["Ada"]}',indent:0},{id:"p2",text:'print(team["name"])',indent:0},{id:"p3",text:'print(team["players"][0])',indent:0},{id:"p4",text:"print(team[0])",indent:0,distractor:!0,misconceptionId:"dict.order.index"},{id:"p5",text:"name, extra = team",indent:0,distractor:!0,misconceptionId:"unpack.mismatch"}],solution:["p1","p2","p3"]}},{id:"d23-fix",kind:"fix-bug",conceptIds:["unpack.mismatch"],title:"The row had three cells",prompt:"Print first and last names from a 2-item row. The unpack currently expects three names.",estimatedMinutes:4,starterCode:`row = ["Ada", "Lovelace"]
first, last, extra = row
print(first)
print(last)`,bugDescription:"unpack.mismatch: two items need two names.",tests:[{id:"t1",expectedStdout:`Ada
Lovelace
`}],referenceSolution:`row = ["Ada", "Lovelace"]
first, last = row
print(first)
print(last)`,hintLadder:e({nudge:"Stay on this task only: The row had three cells.",clue:"Apply the lesson idea to “The row had three cells”. Print first and last names from a 2-item row. The unpack currently expects three names.",partial:`A line from this solution:
first, last = row`,full:`The row had three cells
Stay on this task only: The row had three cells.

Answer:
row = ["Ada", "Lovelace"]
first, last = row
print(first)
print(last)`})},{id:"d23-blank",kind:"blank",conceptIds:["nest.dict"],title:"From scratch: two games",prompt:"games is a list of two dicts: {name: foxes, score: 2} and {name: otters, score: 5}. Print foxes' score then otters' score.",estimatedMinutes:7,fromScratch:!0,starterCode:"",tests:[{id:"t1",expectedStdout:`2
5
`}],referenceSolution:`games = [{"name": "foxes", "score": 2}, {"name": "otters", "score": 5}]
print(games[0]["score"])
print(games[1]["score"])`,hintLadder:e({nudge:"Stay on this task only: From scratch: two games.",clue:"Apply the lesson idea to “From scratch: two games”. games is a list of two dicts: {name: foxes, score: 2} and {name: otters, score: 5}. Print foxes' score then otters' score.",partial:`A line from this solution:
print(games[0]["score"])`,full:`From scratch: two games
Stay on this task only: From scratch: two games.

Answer:
games = [{"name": "foxes", "score": 2}, {"name": "otters", "score": 5}]
print(games[0]["score"])
print(games[1]["score"])`})},{id:"d23-x",kind:"blank",conceptIds:["nest.list"],title:"Transfer: pantry grid",prompt:"grid = [['salt', 'pepper'], ['oil', 'vinegar']]. Print vinegar (bottom-right).",estimatedMinutes:5,fromScratch:!0,isTransfer:!0,transferOf:"d23-blank",tests:[{id:"t1",expectedStdout:`vinegar
`}],referenceSolution:`grid = [["salt", "pepper"], ["oil", "vinegar"]]
print(grid[1][1])`,hintLadder:e({nudge:"Stay on this task only: Transfer: pantry grid.",clue:"Apply the lesson idea to “Transfer: pantry grid”. grid = [['salt', 'pepper'], ['oil', 'vinegar']]. Print vinegar (bottom-right).",partial:`A line from this solution:
print(grid[1][1])`,full:`Transfer: pantry grid
Stay on this task only: Transfer: pantry grid.

Answer:
grid = [["salt", "pepper"], ["oil", "vinegar"]]
print(grid[1][1])`})}],makeItYours:{id:"d23-make",kind:"blank",conceptIds:["nest.dict"],title:"Your lineup",prompt:"Make a dict with key players mapped to a list of two names you like. Print the second player.",estimatedMinutes:5,fromScratch:!0,contextTag:"sports",tests:[{id:"t1",expectedStdoutContains:[`
`]}],referenceSolution:`team = {"players": ["Jo", "Mo"]}
print(team["players"][1])`,hintLadder:e({nudge:"Stay on this task only: Your lineup.",clue:"Apply the lesson idea to “Your lineup”. Make a dict with key players mapped to a list of two names you like. Print the second player.",partial:`A line from this solution:
print(team["players"][1])`,full:`Your lineup
Stay on this task only: Your lineup.

Answer:
team = {"players": ["Jo", "Mo"]}
print(team["players"][1])`}),explainBack:{prompt:"How do you reach the first player inside team['players']?",keyIdeas:["key","index","nested"]}},recap:{bullets:["Dicts can hold lists; lists can hold dicts.","Walk inward: [key] then [index] (or the other way).","Unpacking needs matching lengths; outer copy is shallow."],explainBack:{prompt:"Why does b = a[:] still let b[0].append change a?",keyIdeas:["shallow","inner","shared"]},masteryCheck:[{id:"d23-c1",kind:"predict",conceptIds:["nest.dict"],title:"Predict",prompt:"What does this index or slice print? Choose the output that matches a careful trace.",estimatedMinutes:1,hintLadder:e({nudge:"Stay on this task only: Predict.",clue:"Apply the lesson idea to “Predict”. Not this: intro; tracks.",partial:`The matching choice for “Predict” is:
verse`,full:`Predict
Stay on this task only: Predict.

Answer:
verse`}),predict:{code:`album = {"tracks": ["intro", "verse"]}
print(album["tracks"][1])`,choices:[{id:"a",text:"verse",correct:!0},{id:"b",text:"intro",misconceptionId:"dict.order.index"},{id:"c",text:"tracks",misconceptionId:"dict.order.index"}]}},{id:"d23-c2",kind:"mcq",conceptIds:["index.one"],title:"Inner last",prompt:"players has three names. Last is…",estimatedMinutes:1,hintLadder:e({nudge:"The first slot is 0. The last valid slot is len - 1, or -1. len itself is off the end.",clue:"If the first item is what you want, the index is 0, not 1 and not len. Not this: players[len(players)]; players[3] always.",partial:`The matching choice for “Inner last” is:
players[-1]`,full:`Inner last
If the first item is what you want, the index is 0, not 1 and not len.

Answer:
players[-1]`}),choices:[{id:"a",text:"players[-1]",correct:!0},{id:"b",text:"players[len(players)]",misconceptionId:"index.one"},{id:"c",text:"players[3] always",misconceptionId:"index.one"}]},{id:"d23-c3",kind:"blank",conceptIds:["nest.dict"],title:"Miles on trip 0",prompt:"trips = [{'name': 'nbo', 'miles': 8}]. Print miles.",estimatedMinutes:2,fromScratch:!0,tests:[{id:"t1",expectedStdout:`8
`}],referenceSolution:`trips = [{"name": "nbo", "miles": 8}]
print(trips[0]["miles"])`,hintLadder:e({nudge:"Stay on this task only: Miles on trip 0.",clue:"Apply the lesson idea to “Miles on trip 0”. trips = [{'name': 'nbo', 'miles': 8}]. Print miles.",partial:`A line from this solution:
print(trips[0]["miles"])`,full:`Miles on trip 0
Stay on this task only: Miles on trip 0.

Answer:
trips = [{"name": "nbo", "miles": 8}]
print(trips[0]["miles"])`})}]},levelUp:[{id:"d23-lu",kind:"blank",conceptIds:["nest.dict"],title:"Total the season",prompt:"games = [{'score': 2}, {'score': 5}, {'score': 1}]. Loop and print the total of score keys.",estimatedMinutes:10,fromScratch:!0,tests:[{id:"t1",expectedStdout:`8
`}],referenceSolution:`games = [{"score": 2}, {"score": 5}, {"score": 1}]
total = 0
for g in games:
    total = total + g["score"]
print(total)`,hintLadder:e({nudge:"Stay on this task only: Total the season.",clue:"Apply the lesson idea to “Total the season”. games = [{'score': 2}, {'score': 5}, {'score': 1}]. Loop and print the total of score keys.",partial:`A line from this solution:
print(total)`,full:`Total the season
Stay on this task only: Total the season.

Answer:
games = [{"score": 2}, {"score": 5}, {"score": 1}]
total = 0
for g in games:
    total = total + g["score"]
print(total)`})}],tutor:{simpler:"Put a list inside a dict, or a dict inside a list. Use the outer lookup, then the inner one.",anotherExample:{id:"d23-ex2",title:"Album tracks",code:`album = {"title": "Night Bus", "tracks": ["intro", "city"]}
print(album["tracks"][-1])`,subgoals:[{lineStart:1,lineEnd:1,label:"dict with inner list"},{lineStart:2,lineEnd:2,label:"last track"}],whyItMatters:"Same nesting, music instead of sports.",precomputedOutput:"city"},reviewYesterday:"You split programs into functions. Those functions now pass around nested teams and trips."}};export{n as day23};
