import type { DayContent } from "../../interfaces/content";
import { ladder } from "../ladder";

export const day05: DayContent = {
  id: 5,
  week: 1,
  kind: "lesson",
  title: "Yes, no, and which path",
  subtitle: "Comparisons, True/False, and if/else",
  skills: ["booleans", "comparisons", "if-else", "and-or"],
  conceptIds: ["bool.compare", "assign.eq", "bool.truthy", "and.or.chain", "if.else"],
  estimatedMinutes: { core: 44, levelUp: 12 },
  warmup: [
    {
      id: "d5-w1",
      kind: "mcq",
      conceptIds: ["input.str"],
      title: "Yesterday still true",
      prompt: "After n = input() with the person typing 4, n is…",
      estimatedMinutes: 1,
      hintLadder: ladder({
        nudge: "Yesterday: n = input() and the person typed 4. What is n?",
        clue: "It is text until int(). It is not yet True or False.",
        partial: "the string '4'",
        full: "n is the string '4'. int(n) would make 4. The name existing does not make it True.",
      }),
      choices: [
        { id: "a", text: "the string '4' until you int() it.", correct: true },
        { id: "b", text: "the integer 4.", misconceptionId: "input.str", whyWrong: "input() still returns text when someone types 4. The integer 4 appears only after int()." },
        { id: "c", text: "True.", misconceptionId: "bool.truthy", whyWrong: "n is not True or False yet. It is the string '4' until you convert or compare it." },
      ],
    },
    {
      id: "d5-w2",
      kind: "mcq",
      conceptIds: ["assign.eq"],
      title: "Equals that asks",
      prompt: "Inside if, which symbol asks “are these the same?”",
      estimatedMinutes: 1,
      hintLadder: ladder({
        nudge: "Inside if, which symbol asks “same?”",
        clue: "== asks. = stores. ** is power.",
        partial: "Use ==, the two-character question.",
        full: "Use == inside if. = would try to store, and ** is not a comparison.",
      }),
      choices: [
        { id: "a", text: "==", correct: true },
        { id: "b", text: "=", misconceptionId: "assign.eq", whyWrong: "A single = stores a value. Inside if, the question symbol is ==." },
        { id: "c", text: "**", whyWrong: "** means power, as in 2 ** 3. It does not ask whether two values are equal." },
      ],
    },
    {
      id: "d5-w3",
      kind: "mcq",
      conceptIds: ["and.or.chain"],
      title: "1 or 2?",
      prompt: "What does if n == 1 or 2: actually test?",
      estimatedMinutes: 1,
      hintLadder: ladder({
        nudge: "Look at the leftover 2 after or. Is that a second comparison?",
        clue: "The safe spelling repeats the name: n == 1 or n == 2.",
        partial: "The leftover 2 is always truthy.",
        full: "if n == 1 or 2: is (n == 1) or 2. It is not “n is 1 or n is 2,” and it is not a string.",
      }),
      choices: [
        { id: "a", text: "(n == 1) or 2 — and 2 is always truthy.", correct: true },
        { id: "b", text: "whether n is 1 or n is 2.", misconceptionId: "and.or.chain", whyWrong: "That reading would be n == 1 or n == 2. As written, the leftover 2 is always true." },
        { id: "c", text: "whether n is the string '1 or 2'.", misconceptionId: "and.or.chain", whyWrong: "or does not build the string '1 or 2'. It combines two questions, and here the second one is the number 2." },
      ],
    },
    {
      id: "d5-w4",
      kind: "predict",
      conceptIds: ["bool.truthy"],
      title: "A zero in if",
      prompt: "The condition is the number 0. Which word prints?",
      estimatedMinutes: 1,
      hintLadder: ladder({
        nudge: "The condition is the number 0. Is that true or false?",
        clue: "0 is falsy, so else runs. It is not an error.",
        partial: "The else path prints no.",
        full: "if 0: skips the body. else prints no.",
      }),
      predict: {
        code: "if 0:\n    print(\"yes\")\nelse:\n    print(\"no\")",
        choices: [
          { id: "a", text: "no", correct: true },
          { id: "b", text: "yes — 0 exists, so it is True.", misconceptionId: "bool.truthy", whyWrong: "0 is not True just because it exists. if 0: skips the body, so the else prints no." },
          { id: "c", text: "Error", misconceptionId: "truthy.zero", whyWrong: "if 0 is legal. 0 is simply false, so the program prints no instead of crashing." },
        ],
      },
    },
  ],
  learn: {
    bigIdea: "if chooses a path using a True/False question. = stores; == compares.",
    plainEnglish:
      "Comparisons like == != < > <= >= produce True or False — those two words are capitalized. if question: runs the indented body only when the question is true; else: is the other path. A single = still means “point this name at that value,” so if score = 10 is illegal. Empty text '' and the number 0 are falsy: if bag: skips an empty bag without writing == True. And/or chain the long way: n == 1 or n == 2. Writing n == 1 or 2 leaves a leftover 2, which is always truthy, so the if almost never fails. This chapter is a known drop-off — we will fade from a filled line, to shuffled lines, to a blank editor.",
    analogy: {
      setup: "A climbing gym gate: a clipboard question, then one of two hallways.",
      mapping:
        "The clipboard is == or >=. The true hallway is the indented if body. The other hallway is else. Writing = on the clipboard tries to relabel the score instead of asking.",
    },
    whyItMatters:
      "Boot.dev’s comparison chapter is a drop-off point. Tomorrow’s story project and Friday’s checkpoint both fork with if.",
    workedExample: {
      id: "d5-ex",
      title: "Advance or keep training",
      code: "score = 12\nprint(score >= 10)\nif score >= 10:\n    print(\"advance\")\nelse:\n    print(\"practice\")",
      subgoals: [
        { lineStart: 1, lineEnd: 1, label: "a climb score" },
        { lineStart: 2, lineEnd: 2, label: "see the True/False value" },
        { lineStart: 3, lineEnd: 6, label: "take one hallway" },
      ],
      whyItMatters: "The print of the comparison is optional; if uses that same True/False behind the scenes.",
      precomputedOutput: "True\nadvance",
      precomputedTrace: [
        { line: 1, locals: { score: "12" }, stdout: "" },
        { line: 2, locals: { score: "12" }, stdout: "True\n" },
        { line: 3, locals: { score: "12" }, stdout: "True\n", note: "12 >= 10 is True, so the if body runs." },
        { line: 4, locals: { score: "12" }, stdout: "True\nadvance\n" },
      ],
    },
  },
  see: {
    predict: {
      id: "d5-pred",
      kind: "predict",
      conceptIds: ["if.else"],
      title: "Predict before you run",
      prompt: "grade is 8. Which message prints? Choose before Run unlocks.",
      estimatedMinutes: 2,
      hintLadder: ladder({
        nudge: "grade is 8. Is 8 >= 10?",
        clue: "Only one branch runs. The else is practice.",
        partial: "practice",
        full: "grade = 8 fails >= 10, so the program prints practice and not advance.",
      }),
      predict: {
        code: "grade = 8\nif grade >= 10:\n    print(\"advance\")\nelse:\n    print(\"practice\")",
        choices: [
          { id: "a", text: "practice", correct: true },
          { id: "b", text: "advance", whyWrong: "grade is 8, which is not >= 10, so advance does not run. The else prints practice." },
          { id: "c", text: "advance\npractice", whyWrong: "if/else runs one path, not both. You will not see advance and practice together." },
        ],
      },
    },
    investigate: [
      {
        id: "d5-inv",
        kind: "predict",
        conceptIds: ["and.or.chain"],
        title: "The leftover 2",
        prompt: "n is 3. What does print(n == 1 or 2) show?",
        estimatedMinutes: 3,
        hintLadder: ladder({
        nudge: "n == 1 is false. What is sitting on the other side of or?",
        clue: "or can hand back that leftover value instead of True or False.",
        partial: "You should see the number 2.",
        full: "print(n == 1 or 2) shows 2. It is not False and not True.",
      }),
        predict: {
          code: "n = 3\nprint(n == 1 or 2)",
          choices: [
            { id: "a", text: "2", correct: true },
            { id: "b", text: "False, because n is not 1 or 2.", misconceptionId: "and.or.chain", whyWrong: "It does not answer False. or stops on the leftover 2, which is truthy, so the result is 2." },
            { id: "c", text: "True", misconceptionId: "and.or.chain", whyWrong: "The result is not the word True. or hands back the first truthy piece, which is the number 2." },
          ],
        },
      },
      {
        id: "d5-inv2",
        kind: "mcq",
        conceptIds: ["bool.truthy"],
        title: "Empty name",
        prompt: "name = \"\". What does if name: do?",
        estimatedMinutes: 2,
        hintLadder: ladder({
        nudge: "name points at empty text. Does if name: enter the body?",
        clue: "Empty text is falsy. The name existing is not enough.",
        partial: "Skips the body.",
        full: "if name: skips when name is \"\". It does not crash, and you do not need == True.",
      }),
        choices: [
          { id: "a", text: "Skips the body — empty text is falsy.", correct: true },
          { id: "b", text: "Runs the body, because the name exists.", misconceptionId: "bool.truthy", whyWrong: "An empty string is a value, and it is falsy. if name: skips the body even though the name exists." },
          { id: "c", text: "Crashes unless you write if name == True.", misconceptionId: "bool.truthy", whyWrong: "if name: does not crash on empty text. It simply skips. You do not need == True." },
        ],
      },
    ],
  },
  try: [
    {
      id: "d5-comp",
      kind: "completion",
      conceptIds: ["assign.eq"],
      title: "Fade: fill the question",
      prompt: "Fill the missing whole condition line so the program prints match when n is 0. Use ==, not =.",
      estimatedMinutes: 4,
      starterCode: "n = 0\n# missing: if n == 0:\n    print(\"match\")",
      blanks: [{ id: "b1", answer: "if n == 0:", label: "comparison, then colon" }],
      hintLadder: ladder({
        nudge: "The body should run when n is 0. Write the question with ==.",
        clue: "Colon at the end. Compare n to 0.",
        partial: "if n == 0:",
        full: "if n == 0:\n    print(\"match\")\nA single = here would be illegal.",
      }),
    },
    {
      id: "d5-parsons",
      kind: "parsons",
      conceptIds: ["if.else", "assign.eq"],
      title: "Fade: assemble the fork",
      prompt:
        "Build the common-shape program: if score is at least 10 print advance, else print practice. Indent the two print bodies. One distractor uses =.",
      estimatedMinutes: 5,
      hintLadder: ladder({
        nudge: "One if, one else. The prints have to be indented under the right header.",
        clue: "Reject if score = 10. That stores instead of asking.",
        partial: "if score >= 10:\n    print(\"advance\")\nelse:\n    print(\"practice\")",
        full: "Use if score >= 10: then print(\"advance\"), else print(\"practice\"). Leave out if score = 10:.",
      }),
      parsons: {
        blocks: [
          { id: "p1", text: "score = 8", indent: 0 },
          { id: "p2", text: "if score >= 10:", indent: 0 },
          { id: "p3", text: "print(\"advance\")", indent: 1 },
          { id: "p4", text: "else:", indent: 0 },
          { id: "p5", text: "print(\"practice\")", indent: 1 },
          {
            id: "p6",
            text: "if score = 10:",
            indent: 0,
            distractor: true,
            misconceptionId: "assign.eq",
          },
          {
            id: "p7",
            text: "print(\"practice\")",
            indent: 0,
            distractor: true,
            misconceptionId: "indent.decor",
          },
        ],
        solution: ["p1", "p2", "p3", "p4", "p5"],
      },
    },
    {
      id: "d5-blank",
      kind: "blank",
      conceptIds: ["if.else"],
      title: "Fade: blank editor, gym gate",
      prompt:
        "From scratch: holds = 7. If holds is greater than 5 print plenty, else print restock. Indent the bodies.",
      estimatedMinutes: 6,
      fromScratch: true,
      starterCode: "",
      contextTag: "sports",
      tests: [{ id: "t1", expectedStdout: "plenty\n" }],
      referenceSolution:
        "holds = 7\nif holds > 5:\n    print(\"plenty\")\nelse:\n    print(\"restock\")",
      hintLadder: ladder({
        nudge: "holds is 7. The question is whether that is greater than 5.",
        clue: "Indent both prints. else is the other word.",
        partial: "holds = 7\nif holds > 5:\n    print(\"plenty\")",
        full: "holds = 7\nif holds > 5:\n    print(\"plenty\")\nelse:\n    print(\"restock\")",
      }),
    },
    {
      id: "d5-x",
      kind: "blank",
      conceptIds: ["if.else", "and.or.chain"],
      title: "Transfer: kettle temperature",
      prompt:
        "Same fork, kitchen story: temp = 90. If temp is 100 or temp is 90 (write both comparisons), print ready, else print wait.",
      estimatedMinutes: 5,
      fromScratch: true,
      isTransfer: true,
      transferOf: "d5-blank",
      contextTag: "recipes",
      tests: [{ id: "t1", expectedStdout: "ready\n" }],
      referenceSolution:
        "temp = 90\nif temp == 100 or temp == 90:\n    print(\"ready\")\nelse:\n    print(\"wait\")",
      hintLadder: ladder({
        nudge: "temp is 90. The ready path needs both comparisons, joined with or.",
        clue: "Write temp == 100 or temp == 90, not temp == 100 or 90.",
        partial: "if temp == 100 or temp == 90:\n    print(\"ready\")",
        full: "temp = 90\nif temp == 100 or temp == 90:\n    print(\"ready\")\nelse:\n    print(\"wait\")",
      }),
    },
  ],
  makeItYours: {
    id: "d5-make",
    kind: "blank",
    conceptIds: ["if.else"],
    title: "Your pass mark",
    prompt:
      "Store a whole-number rating in rating. If it is at least 8 print keep, else print skip. Pick a movie, snack, or climb — tests only need one of those two words.",
    estimatedMinutes: 5,
    fromScratch: true,
    contextTag: "personal",
    tests: [{ id: "t1", expectedStdoutContains: ["\n"] }],
    referenceSolution:
      "rating = 9\nif rating >= 8:\n    print(\"keep\")\nelse:\n    print(\"skip\")",
    hintLadder: ladder({
        nudge: "Store a whole number in rating. keep when it is at least 8.",
        clue: "if rating >= 8: print keep, else print skip.",
        partial: "if rating >= 8:\n    print(\"keep\")",
        full: "rating = 9\nif rating >= 8:\n    print(\"keep\")\nelse:\n    print(\"skip\")\nYour rating number can differ if the branch is honest.",
      }),
    explainBack: {
      prompt: "Why is if n = 3 illegal?",
      keyIdeas: ["assign", "compare", "=="],
    },
  },
  recap: {
    bullets: [
      "= points a name; == asks whether two values match.",
      "if/else: colon, then indent the body. else is the other hallway.",
      "0 and '' are falsy; you do not need == True.",
      "Write n == 1 or n == 2 — never n == 1 or 2.",
    ],
    explainBack: {
      prompt: "Why does if n == 1 or 2 almost always take the True path?",
      keyIdeas: ["or", "2", "truthy"],
    },
    masteryCheck: [
      {
        id: "d5-c1",
        kind: "predict",
        conceptIds: ["and.or.chain"],
        title: "Chain check",
        prompt: "n is 3, and the if asks whether n is 1 or n is 2. What prints?",
        estimatedMinutes: 1,
        hintLadder: ladder({
        nudge: "n is 3. The if asks n == 1 or n == 2, which repeats the name correctly.",
        clue: "3 matches neither, so else runs.",
        partial: "The else branch prints other.",
        full: "The program prints other. small would need n to be 1 or 2.",
      }),
        predict: {
          code: "n = 3\nif n == 1 or n == 2:\n    print(\"small\")\nelse:\n    print(\"other\")",
          choices: [
            { id: "a", text: "other", correct: true },
            { id: "b", text: "small", misconceptionId: "and.or.chain", whyWrong: "n is 3, not 1 or 2, so the if body does not run. else prints other." },
            { id: "c", text: "True", misconceptionId: "and.or.chain", whyWrong: "The program prints a word from print(), not the word True. The condition failed, so you see other." },
          ],
        },
      },
      {
        id: "d5-c2",
        kind: "mcq",
        conceptIds: ["assign.eq"],
        title: "The illegal if",
        prompt: "if score = 10: fails because…",
        estimatedMinutes: 1,
        hintLadder: ladder({
        nudge: "if score = 10 fails. Is the problem the symbol, or that 10 cannot be stored?",
        clue: "score = 10 alone is legal. if needs a question, which is ==.",
        partial: "= assigns. == asks.",
        full: "The line fails because = stores. if needs ==. 10 can be stored in score outside of if.",
      }),
        choices: [
          { id: "a", text: "= assigns; if needs a True/False question, which is ==.", correct: true },
          { id: "b", text: "= is how Python spells equals in conditions.", misconceptionId: "assign.eq", whyWrong: "= inside if does not mean “equals.” It tries to store, and if needs == to get True or False." },
          { id: "c", text: "10 cannot be stored in score.", whyWrong: "score = 10 by itself is legal. The failure is putting that = inside if, where a question is required." },
        ],
      },
      {
        id: "d5-c3",
        kind: "mcq",
        conceptIds: ["bool.truthy"],
        title: "Truthy leftover",
        prompt: "if \"\": print(\"hi\")  — does hi appear?",
        estimatedMinutes: 1,
        hintLadder: ladder({
        nudge: "if \"\": has an empty string as the condition.",
        clue: "Empty text is falsy, so hi does not appear.",
        partial: "No. Empty text is falsy.",
        full: "hi does not print. You do not fix that by writing == False. The empty string is already false.",
      }),
        choices: [
          { id: "a", text: "No. Empty text is falsy.", correct: true },
          { id: "b", text: "Yes, the string object exists.", misconceptionId: "bool.truthy", whyWrong: "An empty string exists and is still falsy. hi does not appear." },
          { id: "c", text: "Only if you also write == False.", misconceptionId: "bool.truthy", whyWrong: "You do not add == False to make empty text skip. if \"\": already skips." },
        ],
      },
      {
        id: "d5-c4",
        kind: "blank",
        conceptIds: ["if.else"],
        title: "Tiny fork",
        prompt: "n = 2. If n == 2 print yes, else print no.",
        estimatedMinutes: 3,
        fromScratch: true,
        tests: [{ id: "t1", expectedStdout: "yes\n" }],
        referenceSolution: "n = 2\nif n == 2:\n    print(\"yes\")\nelse:\n    print(\"no\")",
        hintLadder: ladder({
        nudge: "n is 2. Ask n == 2, then print yes or no.",
        clue: "Indent the two prints under if and else.",
        partial: "if n == 2:\n    print(\"yes\")",
        full: "n = 2\nif n == 2:\n    print(\"yes\")\nelse:\n    print(\"no\")",
      }),
      },
    ],
  },
  levelUp: [
    {
      id: "d5-lu",
      kind: "blank",
      conceptIds: ["and.or.chain"],
      title: "Both doors with and",
      prompt:
        "heat = 90 and lid = \"on\". Print brew only if heat is at least 90 and lid equals on; otherwise print wait. Use and.",
      estimatedMinutes: 8,
      fromScratch: true,
      tests: [{ id: "t1", expectedStdout: "brew\n" }],
      referenceSolution:
        "heat = 90\nlid = \"on\"\nif heat >= 90 and lid == \"on\":\n    print(\"brew\")\nelse:\n    print(\"wait\")",
      hintLadder: ladder({
        nudge: "and needs both questions true. Compare lid with ==.",
        clue: "if heat >= 90 and lid == \"on\":",
        partial: "if heat >= 90 and lid == \"on\":\n    print(\"brew\")",
        full: "heat = 90\nlid = \"on\"\nif heat >= 90 and lid == \"on\":\n    print(\"brew\")\nelse:\n    print(\"wait\")",
      }),
    },
  ],
  tutor: {
    simpler:
      "Ask a yes/no question with == or >=. Put a colon. Indent the yes path. else is the no path. Never put a lone 2 after or.",
    anotherExample: {
      id: "d5-ex2",
      title: "Rain or ridge",
      code: "sky = \"rain\"\nif sky == \"rain\":\n    print(\"cabin\")\nelse:\n    print(\"ridge\")",
      subgoals: [
        { lineStart: 1, lineEnd: 1, label: "name the weather" },
        { lineStart: 2, lineEnd: 5, label: "one path prints" },
      ],
      whyItMatters: "Same if/else, a trail instead of a gym. Tomorrow a project will ask the reader to pick.",
      precomputedOutput: "cabin",
    },
    reviewYesterday: "input() gave text you converted. Today True/False decides which print runs.",
  },
};
