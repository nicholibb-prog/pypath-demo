import { describe, expect, it } from "vitest";
import type { Exercise } from "../interfaces/content";
import { ladder } from "../content/ladder";
import type { RunResult } from "../interfaces/runner";
import {
  codeVerdictDetail,
  runnerBanner,
  shellGap,
  shouldPingStuck,
  shuffleAvoidingSolution,
  SLOW_PYTHON_DETAIL,
} from "./player-feedback";
import { explainBackStatus, gradeExplainBack } from "./explain-back-feedback";

const L = ladder({ nudge: "nudge text here", clue: "clue text here", partial: "partial here", full: "full explain here" });

describe("player feedback", () => {
  it("keeps a banner for slow or missing Python and stays quiet when ready", () => {
    expect(runnerBanner("ready")).toBeNull();
    expect(runnerBanner("loading")).toMatch(/Parsons, traces, and explanations still work/);
    expect(runnerBanner("unavailable", "offline first load")).toMatch(/Details: offline first load/);
    expect(SLOW_PYTHON_DETAIL).toMatch(/code is saved/);
  });

  it("names empty shells without dropping an exercise kind", () => {
    const predict = ex({ kind: "predict", predict: { code: "print(1)", choices: [] } });
    expect(shellGap(predict)).toMatch(/no choices/);
    expect(shellGap(ex({ kind: "parsons" }))).toMatch(/no lines/);
    expect(shellGap(ex({ kind: "trace" }))).toMatch(/no values/);
    expect(shellGap(ex({ kind: "explain" }))).toBeNull();
    expect(shellGap(ex({ kind: "blank" }))).toBeNull();
  });

  it("does not deal a Parsons solution when another order exists", () => {
    const order = shuffleAvoidingSolution(["a", "b", "c"], ["a", "b", "c"], () => 0.999999);
    expect(order).toEqual(["b", "a", "c"]);
    expect(shuffleAvoidingSolution(["only"], ["only"])).toEqual(["only"]);
  });

  it("pings the stuck tutor once", () => {
    expect(shouldPingStuck(4, 1, false)).toBe(true);
    expect(shouldPingStuck(4, 1, true)).toBe(false);
    expect(shouldPingStuck(3.9, 2, false)).toBe(false);
    expect(shouldPingStuck(4, 0, false)).toBe(false);
  });

  it("separates a passing code run from a failed test", () => {
    const pass: RunResult = {
      ok: true,
      stdout: "hi\n",
      stderr: "",
      truncated: false,
      timedOut: false,
      cancelled: false,
      durationMs: 4,
      tests: [{ id: "t", passed: true, expected: "hi\n", actual: "hi\n" }],
    };
    const fail: RunResult = { ...pass, ok: false, tests: [{ id: "t", passed: false, expected: "hi\n", actual: "no" }] };
    expect(codeVerdictDetail(true, pass)).toMatch(/hidden tests/);
    expect(codeVerdictDetail(false, fail)).toMatch(/Expected and Actual/);
  });

  it("hides explain-back ideas until the learner types", () => {
    expect(explainBackStatus("", ["input", "print"])).toMatch(/after you type/);
    expect(explainBackStatus("we print", ["input", "print"])).toMatch(/still open: input/);
    expect(explainBackStatus("input then print", ["input", "print"])).toMatch(/every idea/);
  });

  it("grades explain-back on the same two-idea bar as an explain exercise", () => {
    const empty = gradeExplainBack("   ", ["input", "print"]);
    expect(empty.passed).toBe(false);
    expect(empty.detail).toMatch(/write a sentence/i);

    const partial = gradeExplainBack("input waits for the user", ["input", "print"]);
    expect(partial.passed).toBe(false);
    expect(partial.covered).toEqual(["input"]);
    expect(partial.missing).toEqual(["print"]);
    expect(partial.detail).toMatch(/also needs print/);

    const complete = gradeExplainBack("input returns text, then print shows it", ["input", "print"]);
    expect(complete.passed).toBe(true);
    expect(complete.detail).toMatch(/complete explanation/i);
  });

  it("accepts one idea when the exercise names only one", () => {
    const result = gradeExplainBack("the loop repeats", ["loop"]);
    expect(result.passed).toBe(true);
    expect(result.missing).toEqual([]);
  });
});

function ex(partial: Partial<Exercise> & Pick<Exercise, "kind">): Exercise {
  return {
    id: partial.kind,
    conceptIds: ["print.basic"],
    title: partial.kind,
    prompt: "Prompt long enough",
    estimatedMinutes: 1,
    hintLadder: L,
    ...partial,
  };
}
