import type { DayContent } from "../../interfaces/content";
import { ladder } from "../ladder";

export const day06: DayContent = {
  id: 6,
  week: 1,
  kind: "project",
  title: "Project: a tiny adventure",
  subtitle: "Mad Libs, then a fork in the trail",
  skills: ["project", "input", "variables", "conditionals", "print"],
  conceptIds: ["project.story", "if.else", "input.str"],
  estimatedMinutes: { core: 45, levelUp: 12 },
  warmup: [
    {
      id: "d6-w1",
      kind: "predict",
      conceptIds: ["if.else"],
      title: "Yesterday's fork",
      prompt: "What does this code print? Read every line, then pick the matching output.",
      estimatedMinutes: 1,
      hintLadder: ladder({
        nudge: "if chooses one indented path. == compares; = stores.",
        clue: "Apply the lesson idea to “Yesterday's fork”. Not this: cave; garden cave.",
        partial: "The matching choice for “Yesterday's fork” is:\ngarden",
        full: "Yesterday's fork\nif chooses one indented path. == compares; = stores.\n\nAnswer:\ngarden",
      }),
      predict: {
        code: "door = \"left\"\nif door == \"left\":\n    print(\"garden\")\nelse:\n    print(\"cave\")",
        choices: [
          { id: "a", text: "garden", correct: true },
          { id: "b", text: "cave", misconceptionId: "assign.eq" },
          { id: "c", text: "garden\ncave", misconceptionId: "assign.eq" },
        ],
      },
    },
    {
      id: "d6-w2",
      kind: "mcq",
      conceptIds: ["input.str"],
      title: "A name is text",
      prompt: "hero = input() — if the player types 7, what is hero?",
      estimatedMinutes: 1,
      hintLadder: ladder({
        nudge: "input() always hands you text. int() is what turns that text into a number.",
        clue: "Keep the text as text until you actually need a number, then wrap it in int(). Not this: The integer 7, because it looks numeric.; True.",
        partial: "The matching choice for “A name is text” is:\nThe string '7'. You only int() if you need math.",
        full: "A name is text\nKeep the text as text until you actually need a number, then wrap it in int().\n\nAnswer:\nThe string '7'. You only int() if you need math.",
      }),
      choices: [
        { id: "a", text: "The string '7'. You only int() if you need math.", correct: true },
        { id: "b", text: "The integer 7, because it looks numeric.", misconceptionId: "input.str" },
        { id: "c", text: "True", misconceptionId: "bool.truthy" },
      ],
    },
    {
      id: "d6-w3",
      kind: "mcq",
      conceptIds: ["assign.eq"],
      title: "The fork question",
      prompt: "To ask whether choice is the word left, you write…",
      estimatedMinutes: 1,
      hintLadder: ladder({
        nudge: "One = stores a value. Two == asks whether two values match.",
        clue: "Apply the lesson idea to “The fork question”. Not this: if choice = \"left\":; if choice == left: without quotes.",
        partial: "The matching choice for “The fork question” is:\nif choice == \"left\":",
        full: "The fork question\nOne = stores a value. Two == asks whether two values match.\n\nAnswer:\nif choice == \"left\":",
      }),
      choices: [
        { id: "a", text: "if choice == \"left\":", correct: true },
        { id: "b", text: "if choice = \"left\":", misconceptionId: "assign.eq" },
        { id: "c", text: "if choice == left: without quotes", misconceptionId: "assign.eq" },
      ],
    },
  ],
  learn: {
    bigIdea: "A small project is last week's tools in one story: print, names, input, and one if/else.",
    plainEnglish:
      "Today you build a story machine. First milestone is Mad Libs: read a couple of words, store them, print a sentence that uses those names. Second milestone adds a fork: the reader types left or anything else, and only one ending prints. That is a choose-your-own-adventure with a single junction. You already know every piece. The project is putting them in order — and not converting a hero's name with int(), and not writing = inside if. Tomorrow's checkpoint will ask for the same mix under a light clock.",
    analogy: {
      setup: "A campfire: you collect two shouted words, tell a postcard, then let the group vote on the path.",
      mapping:
        "Shouted words are input(). The postcard is print with those names. The vote is if/else. The two endings are the indented bodies.",
    },
    whyItMatters: "This is the first program that feels like a thing you could show a friend. The checkpoint tomorrow is the same tools, stricter tests.",
    workedExample: {
      id: "d6-ex",
      title: "Postcard, then a fork",
      code: "hero = \"Maya\"\nprint(\"Hello\", hero)\ndoor = \"left\"\nif door == \"left\":\n    print(\"a garden\")\nelse:\n    print(\"a cave\")",
      subgoals: [
        { lineStart: 1, lineEnd: 2, label: "remember a name and greet" },
        { lineStart: 3, lineEnd: 3, label: "stand-in for a typed choice" },
        { lineStart: 4, lineEnd: 7, label: "only one ending prints" },
      ],
      whyItMatters: "Swap the quoted Maya and left for input() and you have the project. The else path exists even when it does not run.",
      precomputedOutput: "Hello Maya\na garden",
      precomputedTrace: [
        { line: 1, locals: { hero: "'Maya'" }, stdout: "" },
        { line: 2, locals: { hero: "'Maya'" }, stdout: "Hello Maya\n" },
        { line: 3, locals: { hero: "'Maya'", door: "'left'" }, stdout: "Hello Maya\n" },
        { line: 4, locals: { hero: "'Maya'", door: "'left'" }, stdout: "Hello Maya\n" },
        { line: 5, locals: { hero: "'Maya'", door: "'left'" }, stdout: "Hello Maya\na garden\n" },
      ],
    },
  },
  see: {
    predict: {
      id: "d6-pred",
      kind: "predict",
      conceptIds: ["project.story"],
      title: "Predict before you run",
      prompt: "The player typed right. What prints?",
      estimatedMinutes: 2,
      hintLadder: ladder({
        nudge: "Read input into a name, then print or branch using that name.",
        clue: "Apply the lesson idea to “Predict before you run”. Not this: You reach the hall a garden; a garden a cave.",
        partial: "The matching choice for “Predict before you run” is:\nYou reach the hall\na cave",
        full: "Predict before you run\nRead input into a name, then print or branch using that name.\n\nAnswer:\nYou reach the hall\na cave",
      }),
      predict: {
        code: "print(\"You reach the hall\")\ndoor = \"right\"\nif door == \"left\":\n    print(\"a garden\")\nelse:\n    print(\"a cave\")",
        choices: [
          { id: "a", text: "You reach the hall\na cave", correct: true },
          { id: "b", text: "You reach the hall\na garden", misconceptionId: "assign.eq" },
          { id: "c", text: "a garden\na cave", misconceptionId: "assign.eq" },
        ],
      },
    },
    investigate: [
      {
        id: "d6-inv",
        kind: "mcq",
        conceptIds: ["indent.decor"],
        title: "Which line is the ending?",
        prompt: "If print(\"a cave\") is lined up with if, not indented…",
        estimatedMinutes: 2,
        hintLadder: ladder({
          nudge: "The body under if, for, while, or def must be indented together.",
          clue: "Apply the lesson idea to “Which line is the ending?”. Not this: indentation is only cosmetic, so nothing changes.; Python sorts the endings alphabetically..",
          partial: "The matching choice for “Which line is the ending?” is:\nit always runs, even on the garden path.",
          full: "Which line is the ending?\nThe body under if, for, while, or def must be indented together.\n\nAnswer:\nit always runs, even on the garden path.",
        }),
        choices: [
          { id: "a", text: "it always runs, even on the garden path.", correct: true },
          { id: "b", text: "indentation is only cosmetic, so nothing changes.", misconceptionId: "indent.decor" },
          { id: "c", text: "Python sorts the endings alphabetically.", misconceptionId: "indent.decor" },
        ],
      },
    ],
  },
  try: [
    {
      id: "d6-parsons",
      kind: "parsons",
      conceptIds: ["project.story"],
      title: "Milestone 1: Mad Libs postcard",
      prompt:
        "Assemble a two-input postcard: read adj then noun (no prompts), then print A, the adjective, the noun. Do not int() a word.",
      estimatedMinutes: 5,
      hintLadder: ladder({
        nudge: "Read input into a name, then print or branch using that name.",
        clue: "Apply the lesson idea to “Milestone 1: Mad Libs postcard”. Assemble a two-input postcard: read adj then noun (no prompts), then print A, the adjective, the noun. Do not int() a word.",
        partial: "A line from this solution:\nprint(\"A\", adj, noun)",
        full: "Milestone 1: Mad Libs postcard\nRead input into a name, then print or branch using that name.\n\nAnswer:\nadj = input()\nnoun = input()\nprint(\"A\", adj, noun)",
      }),
      parsons: {
        blocks: [
          { id: "p1", text: "adj = input()", indent: 0 },
          { id: "p2", text: "noun = input()", indent: 0 },
          { id: "p3", text: "print(\"A\", adj, noun)", indent: 0 },
          {
            id: "p4",
            text: "noun = int(input())",
            indent: 0,
            distractor: true,
            misconceptionId: "input.str",
          },
          {
            id: "p5",
            text: "print(A, adj, noun)",
            indent: 0,
            distractor: true,
            misconceptionId: "quote.mix",
          },
        ],
        solution: ["p1", "p2", "p3"],
      },
    },
    {
      id: "d6-fix",
      kind: "fix-bug",
      conceptIds: ["assign.eq"],
      title: "Milestone 2: the fork will not parse",
      prompt:
        "Read one choice (no prompt). If it equals left print garden, else print cave. Tests type left, then right. One = is sitting where == belongs.",
      estimatedMinutes: 4,
      starterCode:
        "choice = input()\nif choice = \"left\":\n    print(\"garden\")\nelse:\n    print(\"cave\")",
      bugDescription: "assign.eq: if needs ==, not assignment =.",
      tests: [
        { id: "t1", stdin: "left\n", expectedStdout: "garden\n" },
        { id: "t2", stdin: "right\n", expectedStdout: "cave\n", hide: true },
      ],
      referenceSolution:
        "choice = input()\nif choice == \"left\":\n    print(\"garden\")\nelse:\n    print(\"cave\")",
      hintLadder: ladder({
        nudge: "One = stores a value. Two == asks whether two values match.",
        clue: "Apply the lesson idea to “Milestone 2: the fork will not parse”. Read one choice (no prompt). If it equals left print garden, else print cave. Tests type left, then right. One = is sitting where ==…",
        partial: "A line from this solution:\nif choice == \"left\":",
        full: "Milestone 2: the fork will not parse\nOne = stores a value. Two == asks whether two values match.\n\nAnswer:\nchoice = input()\nif choice == \"left\":\n    print(\"garden\")\nelse:\n    print(\"cave\")",
      }),
    },
    {
      id: "d6-blank",
      kind: "blank",
      conceptIds: ["project.story"],
      title: "Milestone 3: hall then fork",
      prompt:
        "From scratch, no prompt text. Read a place, print exactly You reach the <place> using print with a comma. Read a choice. If choice is left print a garden, else print a cave. Tests: bridge then left; bridge then right.",
      estimatedMinutes: 8,
      fromScratch: true,
      starterCode: "",
      contextTag: "stories",
      tests: [
        { id: "t1", stdin: "bridge\nleft\n", expectedStdout: "You reach the bridge\na garden\n" },
        { id: "t2", stdin: "bridge\nright\n", expectedStdout: "You reach the bridge\na cave\n", hide: true },
      ],
      referenceSolution:
        "place = input()\nprint(\"You reach the\", place)\nchoice = input()\nif choice == \"left\":\n    print(\"a garden\")\nelse:\n    print(\"a cave\")",
      hintLadder: ladder({
        nudge: "Read input into a name, then print or branch using that name.",
        clue: "Apply the lesson idea to “Milestone 3: hall then fork”. From scratch, no prompt text. Read a place, print exactly You reach the <place> using print with a comma. Read a choice. If choice is left…",
        partial: "A line from this solution:\nprint(\"You reach the\", place)",
        full: "Milestone 3: hall then fork\nRead input into a name, then print or branch using that name.\n\nAnswer:\nplace = input()\nprint(\"You reach the\", place)\nchoice = input()\nif choice == \"left\":\n    print(\"a garden\")\nelse:\n    print(\"a cave\")",
      }),
    },
    {
      id: "d6-x",
      kind: "blank",
      conceptIds: ["project.story"],
      title: "Transfer: locker room fork",
      prompt:
        "Same shape, sports story. Read a sport, print Today we play <sport>. Read a choice. If choice is home print stay, else print travel.",
      estimatedMinutes: 6,
      fromScratch: true,
      isTransfer: true,
      transferOf: "d6-blank",
      contextTag: "sports",
      tests: [
        { id: "t1", stdin: "rowing\nhome\n", expectedStdout: "Today we play rowing\nstay\n" },
        { id: "t2", stdin: "rowing\naway\n", expectedStdout: "Today we play rowing\ntravel\n", hide: true },
      ],
      referenceSolution:
        "sport = input()\nprint(\"Today we play\", sport)\nchoice = input()\nif choice == \"home\":\n    print(\"stay\")\nelse:\n    print(\"travel\")",
      hintLadder: ladder({
        nudge: "Read input into a name, then print or branch using that name.",
        clue: "Apply the lesson idea to “Transfer: locker room fork”. Same shape, sports story. Read a sport, print Today we play <sport>. Read a choice. If choice is home print stay, else print travel.",
        partial: "A line from this solution:\nprint(\"Today we play\", sport)",
        full: "Transfer: locker room fork\nRead input into a name, then print or branch using that name.\n\nAnswer:\nsport = input()\nprint(\"Today we play\", sport)\nchoice = input()\nif choice == \"home\":\n    print(\"stay\")\nelse:\n    print(\"travel\")",
      }),
    },
  ],
  makeItYours: {
    id: "d6-make",
    kind: "blank",
    conceptIds: ["project.story"],
    title: "Final milestone: your scene",
    prompt:
      "Invent a two-input story: read a word, print a sentence that uses it, read a choice, branch with if/else so two endings exist. Tests type forest then left. At least two lines of output.",
    estimatedMinutes: 6,
    fromScratch: true,
    contextTag: "personal",
    tests: [{ id: "t1", stdin: "forest\nleft\n", expectedStdoutContains: ["\n"] }],
    referenceSolution:
      "place = input()\nprint(\"You enter the\", place)\nchoice = input()\nif choice == \"left\":\n    print(\"moss\")\nelse:\n    print(\"stone\")",
    hintLadder: ladder({
      nudge: "Read input into a name, then print or branch using that name.",
      clue: "Apply the lesson idea to “Final milestone: your scene”. Invent a two-input story: read a word, print a sentence that uses it, read a choice, branch with if/else so two endings exist. Tests type…",
      partial: "A line from this solution:\nprint(\"You enter the\", place)",
      full: "Final milestone: your scene\nRead input into a name, then print or branch using that name.\n\nAnswer:\nplace = input()\nprint(\"You enter the\", place)\nchoice = input()\nif choice == \"left\":\n    print(\"moss\")\nelse:\n    print(\"stone\")",
    }),
    explainBack: {
      prompt: "Which parts of your program print, remember, ask, and choose?",
      keyIdeas: ["print", "input", "if"],
    },
  },
  recap: {
    bullets: [
      "Mad Libs: input words, store names, print them back.",
      "Adventure: one == question, two indented endings.",
      "Do not int() a name. Do not use = inside if.",
      "Order in the file is the order the story happens.",
    ],
    explainBack: {
      prompt: "Walk through what happens when the player types left versus right.",
      keyIdeas: ["compare", "one path", "else"],
    },
    masteryCheck: [
      {
        id: "d6-c1",
        kind: "predict",
        conceptIds: ["project.story"],
        title: "Predict the postcard",
        prompt: "What does this code print? Read every line, then pick the matching output.",
        estimatedMinutes: 1,
        hintLadder: ladder({
          nudge: "Read input into a name, then print or branch using that name.",
          clue: "Apply the lesson idea to “Predict the postcard”. Not this: Abravefox; brave fox.",
          partial: "The matching choice for “Predict the postcard” is:\nA brave fox",
          full: "Predict the postcard\nRead input into a name, then print or branch using that name.\n\nAnswer:\nA brave fox",
        }),
        predict: {
          code: "adj = \"brave\"\nnoun = \"fox\"\nprint(\"A\", adj, noun)",
          choices: [
            { id: "a", text: "A brave fox", correct: true },
            { id: "b", text: "Abravefox", misconceptionId: "print.sep.concat" },
            { id: "c", text: "brave fox", misconceptionId: "print.sep.concat" },
          ],
        },
      },
      {
        id: "d6-c2",
        kind: "mcq",
        conceptIds: ["assign.eq"],
        title: "Still = vs ==",
        prompt: "The adventure fork must use…",
        estimatedMinutes: 1,
        hintLadder: ladder({
          nudge: "One = stores a value. Two == asks whether two values match.",
          clue: "Apply the lesson idea to “Still = vs ==”. Not this: = inside if.; no colon after if..",
          partial: "The matching choice for “Still = vs ==” is:\n== inside if.",
          full: "Still = vs ==\nOne = stores a value. Two == asks whether two values match.\n\nAnswer:\n== inside if.",
        }),
        choices: [
          { id: "a", text: "== inside if.", correct: true },
          { id: "b", text: "= inside if.", misconceptionId: "assign.eq" },
          { id: "c", text: "no colon after if.", misconceptionId: "empty.body.pass" },
        ],
      },
      {
        id: "d6-c3",
        kind: "blank",
        conceptIds: ["if.else"],
        title: "Tiny ending",
        prompt: "choice = \"left\". If it equals left print moss, else print stone.",
        estimatedMinutes: 3,
        fromScratch: true,
        tests: [{ id: "t1", expectedStdout: "moss\n" }],
        referenceSolution:
          "choice = \"left\"\nif choice == \"left\":\n    print(\"moss\")\nelse:\n    print(\"stone\")",
        hintLadder: ladder({
          nudge: "if chooses one indented path. == compares; = stores.",
          clue: "Apply the lesson idea to “Tiny ending”. choice = \"left\". If it equals left print moss, else print stone.",
          partial: "A line from this solution:\nprint(\"moss\")",
          full: "Tiny ending\nif chooses one indented path. == compares; = stores.\n\nAnswer:\nchoice = \"left\"\nif choice == \"left\":\n    print(\"moss\")\nelse:\n    print(\"stone\")",
        }),
      },
    ],
  },
  levelUp: [
    {
      id: "d6-lu",
      kind: "blank",
      conceptIds: ["project.story", "convert.int"],
      title: "Optional: numbered doors",
      prompt:
        "Read a name (text) then a door number. Convert only the number with int(). If the number is 1 print go, else print wait. Then print the name on its own line. Tests type Dev then 1.",
      estimatedMinutes: 10,
      fromScratch: true,
      tests: [
        { id: "t1", stdin: "Dev\n1\n", expectedStdout: "go\nDev\n" },
        { id: "t2", stdin: "Dev\n2\n", expectedStdout: "wait\nDev\n", hide: true },
      ],
      referenceSolution:
        "name = input()\ndoor = int(input())\nif door == 1:\n    print(\"go\")\nelse:\n    print(\"wait\")\nprint(name)",
      hintLadder: ladder({
        nudge: "The name stays a string. Only the door becomes an int.",
        clue: "name = input() then door = int(input()). Compare door with == 1.",
        partial: "name = input()\ndoor = int(input())\nif door == 1:\n    print(\"go\")",
        full: "name = input()\ndoor = int(input())\nif door == 1:\n    print(\"go\")\nelse:\n    print(\"wait\")\nprint(name)",
      }),
    },
  ],
  tutor: {
    simpler:
      "Ask for a word, print it in a sentence. Ask for a choice. If it equals one word, print ending A, otherwise ending B.",
    anotherExample: {
      id: "d6-ex2",
      title: "Kitchen Mad Libs",
      code: "spice = \"cumin\"\nprint(\"Tonight we cook with\", spice)\nif spice == \"cumin\":\n    print(\"dal\")\nelse:\n    print(\"soup\")",
      subgoals: [
        { lineStart: 1, lineEnd: 2, label: "postcard line" },
        { lineStart: 3, lineEnd: 6, label: "recipe fork" },
      ],
      whyItMatters: "Same project shape, dinner instead of a trail.",
      precomputedOutput: "Tonight we cook with cumin\ndal",
    },
    reviewYesterday: "if/else picked a hallway. Today the reader types the hallway name.",
  },
};
