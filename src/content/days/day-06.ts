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
        nudge: "door holds \"left\". Ask the if question with that value.",
        clue: "\"left\" == \"left\" is True, so only the first indented print runs. else is skipped.",
        partial: "The if branch runs and prints garden. Nothing else runs.",
        full: "Answer:\ngarden\n\n\"left\" == \"left\" is True, so only the first indented print runs. else is skipped.",
      }),
      predict: {
        code: "door = \"left\"\nif door == \"left\":\n    print(\"garden\")\nelse:\n    print(\"cave\")",
        choices: [
          { id: "a", text: "garden", correct: true },
          { id: "b", text: "cave", whyWrong: "cave is under else. else runs only when the question is False, and here door really is \"left\"." },
          { id: "c", text: "garden\ncave", whyWrong: "An if with an else picks one path, never both. The question is True, so cave is skipped." },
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
        nudge: "What does input() always hand back, whatever keys were pressed?",
        clue: "input() gives text, even for digits. The player's name can stay text because you never do maths with it.",
        partial: "hero is the text '7'. It would only become a number with int(input()).",
        full: "Answer:\nThe string '7'. You only int() if you need math.\n\ninput() gives text, even for digits. The player's name can stay text because you never do maths with it.",
      }),
      choices: [
        { id: "a", text: "The string '7'. You only int() if you need math.", correct: true },
        { id: "b", text: "The integer 7, because it looks numeric.", misconceptionId: "input.str", whyWrong: "input() does not look at what was typed. Digits still arrive as the text '7' until you wrap the call in int()." },
        { id: "c", text: "True", whyWrong: "True only comes from a yes-or-no question such as hero == \"7\". input() returns the typed text itself." },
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
        nudge: "You are asking a question about a word. Which sign asks, and how do you write a word?",
        clue: "== asks whether two things are equal, and left needs quotes because it is a word, not a variable.",
        partial: "Two equals signs, \"left\" in quotes, and a colon at the end.",
        full: "Answer:\nif choice == \"left\":\n\n== asks whether two things are equal, and left needs quotes because it is a word, not a variable.",
      }),
      choices: [
        { id: "a", text: "if choice == \"left\":", correct: true },
        { id: "b", text: "if choice = \"left\":", misconceptionId: "assign.eq", whyWrong: "One = stores a value. Python will not accept it inside if, so this line is a SyntaxError." },
        { id: "c", text: "if choice == left: without quotes", misconceptionId: "str.quotes.optional", whyWrong: "Without quotes Python looks for a variable called left. There is none, so you get a NameError." },
      ],
    },
  ],
  learn: {
    bigIdea: "A small project is last week's tools in one story: print, names, input, and one if/else.",
    plainEnglish:
      "Today you build a story machine. First milestone is Mad Libs: read a couple of words, store them, print a sentence that uses those names. Second milestone adds a fork: the reader types left or anything else, and only one ending prints. That is a choose-your-own-adventure with a single junction. You already know every piece. The project is putting them in order, and not converting a hero's name with int(), and not writing = inside if. Tomorrow's checkpoint will ask for the same mix under a light clock.",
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
        nudge: "The first print is above the if, so it always runs. Then ask the question with door set to \"right\".",
        clue: "\"right\" == \"left\" is False, so Python goes to the else branch.",
        partial: "First the hall line, then the line under else.",
        full: "Answer:\nYou reach the hall\na cave\n\n\"right\" == \"left\" is False, so Python goes to the else branch.",
      }),
      predict: {
        code: "print(\"You reach the hall\")\ndoor = \"right\"\nif door == \"left\":\n    print(\"a garden\")\nelse:\n    print(\"a cave\")",
        choices: [
          { id: "a", text: "You reach the hall\na cave", correct: true },
          { id: "b", text: "You reach the hall\na garden", whyWrong: "a garden needs door to be \"left\". The player typed right, so the else line prints instead." },
          { id: "c", text: "a garden\na cave", whyWrong: "Only one of the two endings can run, and the hall line above them always prints first." },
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
          nudge: "Indentation shows which lines belong to if. What does a line with no indent belong to?",
          clue: "A line at the left edge is not part of the if at all, so the answer to the question cannot switch it off.",
          partial: "Lined up with if, the print runs on every path, even after the garden.",
          full: "Answer:\nit always runs, even on the garden path.\n\nA line at the left edge is not part of the if at all, so the answer to the question cannot switch it off.",
        }),
        choices: [
          { id: "a", text: "it always runs, even on the garden path.", correct: true },
          { id: "b", text: "indentation is only cosmetic, so nothing changes.", misconceptionId: "indent.decor", whyWrong: "Indentation decides which lines belong to the if. Move a line out and it stops depending on the question." },
          { id: "c", text: "Python sorts the endings alphabetically.", misconceptionId: "exec.order", whyWrong: "Python runs lines from top to bottom, in the order you wrote them. It never sorts them." },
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
        nudge: "Both words must be read before the print can use them. Which one does the task ask for first?",
        clue: "Read adj, then noun, then print. Two lines are traps: one turns a word into a number, one prints the letter A as a variable.",
        partial: "Start with adj = input(). The last line is print(\"A\", adj, noun).",
        full: "Answer:\nadj = input()\nnoun = input()\nprint(\"A\", adj, noun)\n\nRead adj, then noun, then print. Two lines are traps: one turns a word into a number, one prints the letter A as a variable.",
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
        nudge: "Look at the if line. Is it storing \"left\" or asking about it?",
        clue: "Change the single = to ==. The two prints and the else are already right.",
        partial: "if choice == \"left\":",
        full: "Answer:\nchoice = input()\nif choice == \"left\":\n    print(\"garden\")\nelse:\n    print(\"cave\")\n\nChange the single = to ==. The two prints and the else are already right.",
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
        nudge: "Follow the story in order: read the place, print it, read the choice, then fork.",
        clue: "print(\"You reach the\", place) adds the space for you. The fork is one if with == and one else.",
        partial: "place = input()\nprint(\"You reach the\", place)\nchoice = input()",
        full: "Answer:\nplace = input()\nprint(\"You reach the\", place)\nchoice = input()\nif choice == \"left\":\n    print(\"a garden\")\nelse:\n    print(\"a cave\")\n\nprint(\"You reach the\", place) adds the space for you. The fork is one if with == and one else.",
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
        nudge: "It is the hall story with new words: read, print, read, fork.",
        clue: "The sentence is Today we play plus the sport, joined with a comma. The question is whether choice is \"home\".",
        partial: "sport = input()\nprint(\"Today we play\", sport)",
        full: "Answer:\nsport = input()\nprint(\"Today we play\", sport)\nchoice = input()\nif choice == \"home\":\n    print(\"stay\")\nelse:\n    print(\"travel\")\n\nThe sentence is Today we play plus the sport, joined with a comma. The question is whether choice is \"home\".",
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
      nudge: "You need two input() lines, one print that uses the first word, and an if/else on the second.",
      clue: "Pick any sentence and any two endings. The tests type forest, then left, so both reads must happen.",
      partial: "print(\"You enter the\", place)",
      full: "Answer:\nplace = input()\nprint(\"You enter the\", place)\nchoice = input()\nif choice == \"left\":\n    print(\"moss\")\nelse:\n    print(\"stone\")\n\nPick any sentence and any two endings. The tests type forest, then left, so both reads must happen.",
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
          nudge: "Commas in print put something between the parts. What is it?",
          clue: "print shows A, then the value of adj, then the value of noun, with one space between each.",
          partial: "Three parts with two spaces: the letter A, then brave, then fox.",
          full: "Answer:\nA brave fox\n\nprint shows A, then the value of adj, then the value of noun, with one space between each.",
        }),
        predict: {
          code: "adj = \"brave\"\nnoun = \"fox\"\nprint(\"A\", adj, noun)",
          choices: [
            { id: "a", text: "A brave fox", correct: true },
            { id: "b", text: "Abravefox", misconceptionId: "print.sep.concat", whyWrong: "The commas add a space between the parts. You would only get them stuck together with +." },
            { id: "c", text: "brave fox", whyWrong: "\"A\" is the first thing in the brackets, so it prints too. It is text, not part of the sentence about the code." },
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
          nudge: "The fork asks a question. Which sign asks, and which one stores?",
          clue: "One = gives a name a value. Two == compares and answers True or False, which is what if needs.",
          partial: "Use the double sign, the one that compares.",
          full: "Answer:\n== inside if.\n\nOne = gives a name a value. Two == compares and answers True or False, which is what if needs.",
        }),
        choices: [
          { id: "a", text: "== inside if.", correct: true },
          { id: "b", text: "= inside if.", misconceptionId: "assign.eq", whyWrong: "A single = stores a value. Inside if, Python stops with a SyntaxError before the story starts." },
          { id: "c", text: "no colon after if.", misconceptionId: "empty.body.pass", whyWrong: "The colon is required. It tells Python that the indented lines below belong to the if." },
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
          nudge: "Set choice first, then write one fork with two endings.",
          clue: "Compare choice with \"left\" using ==. Put moss under if and stone under else, both indented.",
          partial: "choice = \"left\"\nif choice == \"left\":",
          full: "Answer:\nchoice = \"left\"\nif choice == \"left\":\n    print(\"moss\")\nelse:\n    print(\"stone\")\n\nCompare choice with \"left\" using ==. Put moss under if and stone under else, both indented.",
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
