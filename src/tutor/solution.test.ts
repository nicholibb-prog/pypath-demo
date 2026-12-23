import { describe, expect, it } from "vitest";
import { exercisesOnDay, loadContent } from "../content/pack";
import { solutionCode } from "./solution";
import type { Exercise } from "../interfaces/content";

const ladder = { 0: "a", 1: "b", 2: "c", 3: "d" };

describe("solutionCode", () => {
  it("fills a completion blank where the # missing line was", () => {
    const ex: Exercise = {
      id: "x",
      kind: "completion",
      conceptIds: ["c"],
      title: "t",
      prompt: "prompt text",
      estimatedMinutes: 1,
      hintLadder: ladder,
      starterCode: "n = 0\n    # missing: if n == 0:\nprint(n)",
      blanks: [{ id: "b", answer: "if n == 0:" }],
    };
    expect(solutionCode(ex)).toBe("n = 0\n    if n == 0:\nprint(n)");
  });

  it("every code exercise in the pack has something to show", async () => {
    const pack = await loadContent();
    const missing: string[] = [];
    for (const day of pack.days) {
      for (const ex of exercisesOnDay(day)) {
        if (["blank", "fix-bug", "modify", "completion"].includes(ex.kind) && !solutionCode(ex)) missing.push(ex.id);
      }
    }
    expect(missing).toEqual([]);
  });
});
