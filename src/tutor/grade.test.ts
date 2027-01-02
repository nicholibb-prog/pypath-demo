import { describe, expect, it } from "vitest";
import { explainReveal, gradeCodeResult, gradeNonCode, ideaMentioned, isCodeExercise, normalizeTraceValue, parsonsCode } from "./grade";
import type { Exercise } from "../interfaces/content";
import { ladder } from "../content/ladder";
import { FALLBACK_COPY } from "../runner/fallback";

const L = ladder({ nudge: "nudge text here", clue: "clue text here", partial: "partial here", full: "full explain here" });

describe("gradeNonCode", () => {
  it("grades predict choices", () => {
    const ex: Exercise = {
      id: "p",
      kind: "predict",
      conceptIds: ["print.basic"],
      title: "t",
      prompt: "What prints here?",
      estimatedMinutes: 1,
      hintLadder: L,
      predict: {
        code: "print(1)",
        choices: [
          { id: "a", text: "1", correct: true },
          { id: "b", text: "2", misconceptionId: "int.div" },
        ],
      },
    };
    expect(gradeNonCode(ex, "a").passed).toBe(true);
    expect(gradeNonCode(ex, "b").misconceptionIds).toContain("int.div");
    expect(gradeNonCode(ex, "").detail).toMatch(/Pick an answer/);
    expect(gradeNonCode(ex, "b").detail).toBe("That output is not what Python does.");
  });

  it("uses whyWrong as the failure detail when the choice names the mistake", () => {
    const ex: Exercise = {
      id: "p",
      kind: "mcq",
      conceptIds: ["print.basic"],
      title: "t",
      prompt: "What does print do here?",
      estimatedMinutes: 1,
      hintLadder: L,
      choices: [
        { id: "a", text: "Shows Hi.", correct: true },
        { id: "b", text: "Saves a file.", misconceptionId: "print.as.file", whyWrong: "print does not create a file. It only shows Hi." },
      ],
    };
    const graded = gradeNonCode(ex, "b");
    expect(graded.passed).toBe(false);
    expect(graded.detail).toContain("does not create a file");
    expect(graded.misconceptionIds).toEqual(["print.as.file"]);
  });

  it("grades mcq, explain (keyword rule or key ideas), parsons, completion, and trace", () => {
    const mcq: Exercise = {
      ...base("mcq"),
      choices: [
        { id: "a", text: "yes", correct: true },
        { id: "b", text: "no", misconceptionId: "quote.mix" },
      ],
    };
    expect(gradeNonCode(mcq, "a").passed).toBe(true);
    expect(gradeNonCode(mcq, "b").misconceptionIds).toEqual(["quote.mix"]);
    expect(gradeNonCode(mcq, "").passed).toBe(false);

    const explained: Exercise = { ...base("explain"), explainBack: { prompt: "why", keyIdeas: ["copy()", "roster"] } };
    expect(gradeNonCode(explained, "team = roster is a copy of the same list").passed).toBe(true);
    expect(gradeNonCode(explained, "hello").passed).toBe(false);
    const oneIdea = gradeNonCode(explained, "this makes a copy() of the team");
    expect(oneIdea.passed).toBe(false);
    expect(oneIdea.detail).toMatch(/you have copy\(\)/i);
    expect(oneIdea.detail).toMatch(/add one more: roster/i);
    expect(gradeNonCode({ ...base("explain"), keywordRule: ["string", "text", "int", "convert"] }, "").detail).toMatch(/sentence/);
    expect(gradeNonCode(base("explain"), "this sentence is definitely long enough").passed).toBe(false);
    expect(gradeNonCode(base("explain"), "this sentence is definitely long enough").detail).toMatch(/no key ideas/);

    const parsons: Exercise = {
      ...base("parsons"),
      parsons: {
        blocks: [
          { id: "p1", text: "print(1)", indent: 0 },
          { id: "p2", text: "print(2)", indent: 0 },
          { id: "bad", text: "print(1, 2)", indent: 0, distractor: true, misconceptionId: "print.newline" },
        ],
        solution: ["p1", "p2"],
      },
    };
    expect(gradeNonCode(parsons, ["p1", "p2"]).passed).toBe(true);
    expect(gradeNonCode(parsons, ["p2", "p1"]).detail).toMatch(/order does not match/);
    expect(gradeNonCode(parsons, ["p1", "p2", "bad"]).detail).toMatch(/does not belong/);
    expect(gradeNonCode(parsons, ["p1", "p2", "bad"]).misconceptionIds).toEqual(["print.newline"]);
    expect(gradeNonCode(parsons, ["p1"]).detail).toMatch(/left out/);

    const completion: Exercise = {
      ...base("completion"),
      blanks: [{ id: "b", answer: 'print("Python")' }],
    };
    expect(gradeNonCode(completion, "print('Python')").passed).toBe(true);
    expect(gradeNonCode(completion, 'print( "Python" )').passed).toBe(true);
    expect(gradeNonCode(completion, "print('Java')").passed).toBe(false);

    const trace: Exercise = {
      ...base("trace"),
      trace: { code: "x = 1", finalLocals: { bowls: "['dal', 'roti']", done: "True" } },
    };
    expect(gradeNonCode(trace, { bowls: '["dal","roti"]', done: "true" }).passed).toBe(true);
    expect(gradeNonCode(trace, { bowls: "", done: "True" }).detail).toMatch(/Fill in a value/);
    expect(gradeNonCode(trace, { bowls: "[]", done: "True" }).passed).toBe(false);
  });

  it("reveals explain key ideas so Show me can be submitted", () => {
    const ex: Exercise = { ...base("explain"), explainBack: { prompt: "why", keyIdeas: ["json", "filter"] } };
    const text = explainReveal(ex, "hint four");
    expect(gradeNonCode(ex, text).passed).toBe(true);
  });
});

describe("free passes and fair orders", () => {
  const passing = {
    ok: true,
    stdout: "",
    stderr: "",
    truncated: false,
    timedOut: false,
    cancelled: false,
    durationMs: 1,
    tests: [{ id: "t1", passed: true }],
  };

  it("does not count an answer that is only in a comment", () => {
    const ex: Exercise = { ...base("completion"), blanks: [{ id: "b1", answer: "n = int(input())" }] };
    expect(gradeNonCode(ex, "# missing: n = int(input())\nprint(n + 1)").passed).toBe(false);
    expect(gradeNonCode(ex, "n = int( input() )  # read it\nprint(n + 1)").passed).toBe(true);
    const hash: Exercise = { ...base("completion"), blanks: [{ id: "b1", answer: 'tag = "#one"' }] };
    expect(gradeNonCode(hash, "tag = '#one'").passed).toBe(true);
  });

  it("asks for the change itself when the output was already right", () => {
    const ex: Exercise = {
      ...base("fix-bug"),
      codeRules: [{ mustMatch: "except[^:\\n]*FileNotFoundError", message: "Name the error you expect." }],
    };
    const untouched = gradeCodeResult(passing, { exercise: ex, code: "try:\n    x()\nexcept:  # FileNotFoundError\n    pass" });
    expect(untouched).toMatchObject({ passed: false, detail: "Name the error you expect.", unmetRule: true });
    expect(gradeCodeResult(passing, { exercise: ex, code: "try:\n    x()\nexcept FileNotFoundError:\n    pass" }).passed).toBe(true);
  });

  it("accepts any order the lesson lists as working", () => {
    const ex: Exercise = {
      ...base("parsons"),
      parsons: {
        blocks: ["p1", "p2", "p3"].map((id) => ({ id, text: id, indent: 0 })),
        solution: ["p1", "p2", "p3"],
        alternatives: [["p2", "p1", "p3"]],
      },
    };
    expect(gradeNonCode(ex, ["p2", "p1", "p3"]).passed).toBe(true);
    expect(gradeNonCode(ex, ["p3", "p1", "p2"]).passed).toBe(false);
  });
});

describe("gradeCodeResult", () => {
  it("does not count a missing runtime as a wrong program", () => {
    const graded = gradeCodeResult(
      {
        ok: false,
        stdout: "",
        stderr: "Python could not start (blocked, offline first load, or unsupported browser).",
        truncated: false,
        timedOut: false,
        cancelled: false,
        durationMs: 0,
      },
      { runnerUnavailable: true },
    );
    expect(graded.blocked).toBe("unavailable");
    expect(graded.passed).toBe(false);
    expect(graded.detail).toBe(FALLBACK_COPY);
    expect(isCodeExercise("blank")).toBe(true);
    expect(isCodeExercise("parsons")).toBe(false);
  });

  it("waits on input() and reports timeouts without calling them test failures", () => {
    expect(gradeCodeResult({ ok: false, stdout: "", stderr: "", truncated: false, timedOut: false, cancelled: false, durationMs: 1, needsInput: true }).blocked).toBe(
      "needs-input",
    );
    const timed = gradeCodeResult({
      ok: false,
      stdout: "",
      stderr: "Stopped after 5 seconds. Infinite loop? Check your while condition on line 2.",
      truncated: false,
      timedOut: true,
      cancelled: true,
      durationMs: 5000,
    });
    expect(timed.blocked).toBe("timeout");
    expect(timed.detail).toMatch(/line 2/);
  });

  it("passes only when every hidden test passes", () => {
    const passed = gradeCodeResult({
      ok: true,
      stdout: "hi\n",
      stderr: "",
      truncated: false,
      timedOut: false,
      cancelled: false,
      durationMs: 4,
      tests: [{ id: "t", passed: true, actual: "hi\n" }],
    });
    expect(passed.passed).toBe(true);
    const failed = gradeCodeResult({
      ok: false,
      stdout: "",
      stderr: "NameError",
      truncated: false,
      timedOut: false,
      cancelled: false,
      durationMs: 4,
      tests: [{ id: "t", passed: false, actual: "", error: "NameError" }],
    });
    expect(failed.passed).toBe(false);
    expect(failed.blocked).toBeUndefined();
  });

  it("names the first failing test case and the difference to inspect", () => {
    const failed = gradeCodeResult({
      ok: false,
      stdout: "",
      stderr: "",
      truncated: false,
      timedOut: false,
      cancelled: false,
      durationMs: 4,
      tests: [
        { id: "basic", passed: true, actual: "Hi\n" },
        { id: "second-name", passed: false, expected: "Hello, Maya\n", actual: "Hello, Sam\n" },
      ],
    });
    expect(failed.detail).toContain('"second-name"');
    expect(failed.detail).toContain("Hello, Maya");
    expect(failed.detail).toContain("Hello, Sam");
    expect(failed.detail).not.toMatch(/A test failed or the run errored/);
  });
});

describe("gradeNonCode player copy", () => {
  it("grades predict choices", () => {
    const ex: Exercise = {
      id: "p",
      kind: "predict",
      conceptIds: ["print.basic"],
      title: "t",
      prompt: "What prints here?",
      estimatedMinutes: 1,
      hintLadder: L,
      predict: {
        code: "print(1)",
        choices: [
          { id: "a", text: "1", correct: true },
          { id: "b", text: "2", misconceptionId: "int.div" },
        ],
      },
    };
    expect(gradeNonCode(ex, "a").passed).toBe(true);
    expect(gradeNonCode(ex, "b").misconceptionIds).toContain("int.div");
    expect(gradeNonCode(ex, "").detail).toMatch(/Pick an answer/);
  });

  it("grades explanations from keywordRule or explainBack ideas", () => {
    const withRule: Exercise = {
      ...plain(),
      id: "e",
      kind: "explain",
      prompt: "Why int() after input()?",
      keywordRule: ["text", "convert"],
      explainBack: { prompt: "unused", keyIdeas: ["zebra", "quill"] },
    };
    expect(gradeNonCode(withRule, "input gives text and int will convert").passed).toBe(true);
    expect(gradeNonCode(withRule, "zebra quill only").passed).toBe(false);

    const ideasOnly: Exercise = {
      ...plain(),
      id: "e2",
      kind: "explain",
      prompt: "Teach the clipboard in two sentences.",
      explainBack: { prompt: "copy", keyIdeas: ["arrow", "copy()"] },
    };
    expect(gradeNonCode(ideasOnly, "two names and one arrow, so use copy").passed).toBe(true);
    expect(gradeNonCode(ideasOnly, "I do not know").detail).toMatch(/Mention at least 2 of: arrow, copy\(\)/);
    expect(ideaMentioned("please copy the list", "copy()")).toBe(true);
  });

  it("grades Parsons by order, extras, and missing lines", () => {
    const ex: Exercise = {
      ...plain(),
      id: "par",
      kind: "parsons",
      prompt: "Arrange the lines.",
      parsons: {
        blocks: [
          { id: "p1", text: "print(1)", indent: 0 },
          { id: "p2", text: "print(2)", indent: 0 },
          { id: "bad", text: "print(Start)", indent: 0, distractor: true, misconceptionId: "quote.mix" },
        ],
        solution: ["p1", "p2"],
      },
    };
    expect(gradeNonCode(ex, ["p1", "p2"]).detail).toMatch(/order works/);
    expect(gradeNonCode(ex, []).detail).toMatch(/Put the real lines back/);
    const extra = gradeNonCode(ex, ["p1", "bad", "p2"]);
    expect(extra.passed).toBe(false);
    expect(extra.misconceptionIds).toContain("quote.mix");
    expect(extra.detail).toMatch(/does not belong/);
    expect(gradeNonCode(ex, ["p2", "p1"]).detail).toMatch(/order does not match/);
    expect(gradeNonCode(ex, ["p1"]).detail).toMatch(/left out/);
  });

  it("normalizes trace values and names the blank or wrong ones", () => {
    const ex: Exercise = {
      ...plain(),
      id: "tr",
      kind: "trace",
      prompt: "Fill the finals.",
      trace: { code: "bowls = ['dal']", finalLocals: { bowls: "['dal', 'roti']", done: "True" } },
    };
    expect(normalizeTraceValue(' ["dal",  "roti"] ')).toBe(normalizeTraceValue("['dal','roti']"));
    expect(gradeNonCode(ex, { bowls: '["dal", "roti"]', done: "true" }).passed).toBe(true);
    expect(gradeNonCode(ex, { bowls: "['dal', 'roti']" }).detail).toMatch(/Fill in a value for done/);
    expect(gradeNonCode(ex, { bowls: "[]", done: "True" }).detail).toMatch(/Check bowls/);
  });

  it("indents Parsons preview code and asks for an answer on a blank exercise", () => {
    const ex: Exercise = {
      ...plain(),
      id: "par",
      kind: "parsons",
      parsons: {
        blocks: [
          { id: "a", text: "for i in range(2):", indent: 0 },
          { id: "b", text: "print(i)", indent: 1 },
        ],
        solution: ["a", "b"],
      },
    };
    expect(parsonsCode(ex, ["a", "b"])).toBe("for i in range(2):\n    print(i)");
    expect(parsonsCode(ex, ["missing"])).toBe("");
    expect(gradeNonCode({ ...plain(), id: "blank", kind: "blank" }, "print(1)")).toEqual({
      passed: false,
      misconceptionIds: [],
      detail: "Submit an answer first.",
    });
  });
});

function base(kind: Exercise["kind"]): Exercise {
  return {
    id: kind,
    kind,
    conceptIds: ["print.basic"],
    title: "t",
    prompt: "What prints here?",
    estimatedMinutes: 1,
    hintLadder: L,
  };
}

function plain(): Exercise {
  return {
    id: "base",
    kind: "mcq",
    conceptIds: ["print.basic"],
    title: "t",
    prompt: "What prints here?",
    estimatedMinutes: 1,
    hintLadder: L,
  };
}
