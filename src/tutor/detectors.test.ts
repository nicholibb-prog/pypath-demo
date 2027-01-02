import { allExercises } from "../content/pack";
import { describe, expect, it } from "vitest";
import { classifyError, detectMisconceptions, lineFromTraceback } from "./detectors";

describe("detectors", () => {
  it("tags input.str from TypeError", () => {
    const hits = detectMisconceptions({
      traceback: "TypeError: can only concatenate str (not \"int\") to str",
    });
    expect(hits.some((h) => h.id === "input.str" || h.id === "str.concat.num")).toBe(true);
  });

  it("tags assign.eq from source", () => {
    const hits = detectMisconceptions({ code: "if score = 10:\n    print(score)" });
    expect(hits.some((h) => h.id === "assign.eq")).toBe(true);
  });

  it("does not tag assign.eq on a clean if", () => {
    const hits = detectMisconceptions({ code: "if score == 10:\n    print(score)" });
    expect(hits.some((h) => h.id === "assign.eq")).toBe(false);
  });

  it("reads line numbers and classifies syntax", () => {
    const tb = `File "<stdin>", line 3\n    print(\nSyntaxError: '(' was never closed`;
    expect(lineFromTraceback(tb)).toBe(3);
    expect(classifyError(tb)).toBe("syntax");
  });

  it("uses the last traceback line and classifies runtime and timeout", () => {
    expect(lineFromTraceback('File "a.py", line 2\nFile "a.py", line 9\nIndexError')).toBe(9);
    expect(lineFromTraceback("no line here")).toBeUndefined();
    expect(classifyError("IndexError: list index out of range")).toBe("runtime");
    expect(classifyError("KeyboardInterrupt")).toBe("timeout");
    expect(classifyError("execution timed out")).toBe("timeout");
    expect(classifyError("still thinking")).toBe("other");
  });

  it("keeps the higher-confidence choice tag when a traceback also matches", () => {
    const hits = detectMisconceptions({
      choiceMisconceptionId: "input.str",
      traceback: 'TypeError: can only concatenate str (not "int") to str',
    });
    const choice = hits.find((h) => h.via === "choice");
    expect(choice).toMatchObject({ id: "input.str", confidence: 0.9 });
  });
});

describe("advice stays true", () => {
  it("finds no mistake in any correct solution of the course", async () => {
    const wrong: string[] = [];
    for (const ex of await allExercises()) {
      if (!ex.referenceSolution) continue;
      for (const hit of detectMisconceptions({ code: ex.referenceSolution })) wrong.push(`${ex.id}: ${hit.id}`);
    }
    expect(wrong).toEqual([]);
  });

  it.each([
    ["list.alias", "team = [1]\nother = team\nother.append(2)\nprint(team)"],
    ["var.box", "a = 1\nb = a\na = 5\nprint(b)"],
    ["assign.eq", "n = 3\nif n = 3:\n    print(n)"],
    ["sort.inplace", "xs = [2, 1]\nxs = xs.sort()\nprint(xs)"],
  ])("still names %s when it is there", (id, code) => {
    expect(detectMisconceptions({ code }).map((d) => d.id)).toContain(id);
  });
});
