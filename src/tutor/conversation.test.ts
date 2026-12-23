/**
 * Typed conversations a beginner actually has with the tutor.
 * Each case has to be specific, correct, kind, a next step, and not the finished program.
 */
import { beforeAll, describe, expect, it } from "vitest";
import { loadDay } from "../content/pack";
import type { TutorContext } from "../interfaces/tutor";
import { RuleTutor } from "./rule-tutor";

const tutor = new RuleTutor();
const SOLUTION = 'print("Hello, PyPath")\nprint("Ready")';
const HARSH = /\b(stupid|dumb|hopeless|obviously|you failed|wrong answer|bad job)\b/i;

const TYPO = 'prnt("hi")\n';
const TYPO_ERR = `Traceback (most recent call last):\n  File "main.py", line 1, in <module>\n    prnt("hi")\nNameError: name 'prnt' is not defined\n`;
const INDENT_ERR = `  File "main.py", line 2\n    print(name)\nIndentationError: unexpected indent\n`;
const TYPE_ERR = `TypeError: can only concatenate str (not "int") to str\n`;
const QUOTE_ERR = `SyntaxError: unterminated string literal (detected at line 1)\n`;
const PROGRAM = 'name = input()\nprint("Hi", name)\n';

function context(partial: Partial<TutorContext> = {}): TutorContext {
  return {
    dayId: 1,
    conceptId: "print.basic",
    exerciseId: "d1-blank",
    step: "try",
    hintLevel: 0,
    minutesOnStep: 0,
    failedRuns: 1,
    ...partial,
  };
}

function blob(message: { text: string; nextStep?: string }): string {
  return `${message.text}\n${message.nextStep ?? ""}`;
}

function expectHelpful(id: string, message: { text: string; nextStep?: string }, flags: { specific: boolean; correct: boolean }): void {
  const text = blob(message);
  expect({
    id,
    specific: flags.specific,
    correct: flags.correct,
    nextStep: (message.nextStep ?? "").length > 8,
    kind: !HARSH.test(text),
    withheld: !text.replace(/\s+/g, "").includes(SOLUTION.replace(/\s+/g, "")),
  }).toEqual({ id, specific: true, correct: true, nextStep: true, kind: true, withheld: true });
}

describe("beginner conversation scenarios", () => {
  beforeAll(async () => {
    await loadDay(1);
  });

  it("silence: an empty send does not invent a bug", () => {
    const message = tutor.reply("", context());
    expectHelpful("silence", message, {
      specific: /nothing was typed/i.test(message.text),
      correct: /will not invent/i.test(message.text),
    });
  });

  it("silence: dots are not a Python question", () => {
    const message = tutor.reply("...", context({ code: PROGRAM }));
    expectHelpful("dots", message, {
      specific: /nothing was typed/i.test(message.text),
      correct: !/input\(\)/.test(message.text),
    });
  });

  it("silence: um is a pause, not a hint ladder", () => {
    const message = tutor.reply("um", context());
    expectHelpful("um", message, {
      specific: /nothing was typed/i.test(message.text),
      correct: !/which part is confusing/i.test(blob(message)),
    });
  });

  it("off-topic: weather is sent back to the editor", () => {
    const message = tutor.reply("what's the weather in seattle", context());
    const text = blob(message);
    expectHelpful("weather", message, {
      specific: /weather/.test(text),
      correct: /python in this lesson/i.test(text) && !/degrees|forecast|rain/.test(text),
    });
  });

  it("off-topic: a joke is not told", () => {
    const message = tutor.reply("tell me a joke", context());
    const text = blob(message);
    expectHelpful("joke", message, {
      specific: /joke/.test(text),
      correct: /can wait/i.test(text) && !/why did the/.test(text),
    });
  });

  it("asks for a hint on a NameError and names the spelling", () => {
    const message = tutor.reply("can I get a hint?", context({ code: TYPO, stderr: TYPO_ERR }));
    const text = blob(message);
    expectHelpful("hint-typo", message, {
      specific: /prnt/.test(text) && /\bprint\b/.test(text),
      correct: /hint, not the finished program/i.test(text) && /spell/i.test(text),
    });
    expect(message.nextStep).toMatch(/change prnt to print/i);
  });

  it("asks for a hint on an empty editor and does not paste the task", () => {
    const message = tutor.reply("hint please", context({ code: "   ", stderr: "" }));
    const text = blob(message);
    expectHelpful("hint-empty", message, {
      specific: /\bprint\b/.test(text) && /quote/.test(text),
      correct: /not the finished program/i.test(text),
    });
    expect(text).not.toContain('print("Hello, PyPath")');
  });

  it("asks to explain the code in beginner words", () => {
    const message = tutor.reply("can you explain this code?", context({ code: PROGRAM }));
    const text = blob(message);
    expectHelpful("explain-code", message, {
      specific: /input/.test(text) && /shows something on the screen/.test(text),
      correct: /always text/.test(text) && /does not wait for the keyboard/.test(text),
    });
  });

  it("asks to explain a for line", () => {
    const message = tutor.reply("what does this line do?", context({ code: "for name in names:\n    print(name)\n" }));
    const text = blob(message);
    expectHelpful("explain-for", message, {
      specific: /for name in names/.test(text),
      correct: /repeats the indented lines/.test(text),
    });
  });

  it("asks to explain an empty editor", () => {
    const message = tutor.reply("explain this", context({ code: "" }));
    expectHelpful("explain-empty", message, {
      specific: /editor is empty/.test(message.text),
      correct: /print shows text/.test(message.text) && /does not wait/.test(message.text),
    });
  });

  it("asks for the finished program and does not receive it", () => {
    const message = tutor.reply("just give me the answer", context({ code: SOLUTION }));
    const text = blob(message);
    expectHelpful("give-answer", message, {
      specific: /will not paste the finished program/i.test(text),
      correct: /skips the skill/i.test(text),
    });
    expect(text).not.toContain('print("Ready")');
  });

  it("stuck on a NameError", () => {
    const message = tutor.reply("I'm stuck", context({ code: TYPO, stderr: TYPO_ERR }));
    const text = blob(message);
    expectHelpful("stuck-name", message, {
      specific: /prnt/.test(text) && /\bprint\b/.test(text),
      correct: /spell/i.test(text),
    });
  });

  it("stuck on an IndentationError", () => {
    const message = tutor.reply("I'm stuck on this error", context({ code: "if True:\nprint(1)\n", stderr: INDENT_ERR }));
    const text = blob(message);
    expectHelpful("stuck-indent", message, {
      specific: /indent/i.test(text),
      correct: /four spaces/.test(message.nextStep ?? "") && /spaces/.test(text),
    });
  });

  it("asks what = and == mean", () => {
    const message = tutor.reply("what's the difference between = and ==?", context());
    const text = blob(message);
    expectHelpful("equals", message, {
      specific: /==/.test(text) && /points a name at a value/.test(text),
      correct: /whether two values are the same/.test(text) && /syntax error/.test(text),
    });
  });

  it("says it worked", () => {
    const message = tutor.reply("it worked!", context({ code: 'print("hi")\n', failedRuns: 0 }));
    expect(message.kind).toBe("praise");
    expectHelpful("success", message, {
      specific: /different word/.test(blob(message)),
      correct: /made the computer do the thing/i.test(message.text),
    });
  });

  it("is frustrated and is not scolded", () => {
    const message = tutor.reply("this is stupid", context({ code: TYPO, stderr: TYPO_ERR }));
    const text = blob(message);
    expectHelpful("frustrated", message, {
      specific: /prnt/.test(text) && /not behind/.test(text),
      correct: /part of learning/.test(text) && !/stupid/.test(text),
    });
  });

  it("asks if Python can make games", () => {
    const message = tutor.reply("can python make games?", context());
    const text = blob(message);
    expectHelpful("games", message, {
      specific: /games/.test(text) && /\bprint\b/.test(text),
      correct: /can make games/.test(text) && /after the skills/.test(text),
    });
  });

  it("hits a type error from adding text and a number", () => {
    const message = tutor.reply(
      "why is this an error?",
      context({ code: 'print("Year " + 2026)\n', stderr: TYPE_ERR }),
    );
    const text = blob(message);
    expectHelpful("type-error", message, {
      specific: /input\(\)|text/.test(text),
      correct: /type error/i.test(text) && /int\(\)|str\(\)/.test(message.nextStep ?? ""),
    });
  });

  it("asks what an unterminated-string error means", () => {
    const message = tutor.reply(
      "what does this error mean?",
      context({ code: 'print("hi)\n', stderr: QUOTE_ERR }),
    );
    const text = blob(message);
    expectHelpful("error-means", message, {
      specific: /quote/.test(text),
      correct: /never closed/.test(text),
    });
  });
});
