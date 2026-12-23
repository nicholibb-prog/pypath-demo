import { describe, expect, it } from "vitest";
import { DRILLS } from "./drills";
import { MISCONCEPTION_BY_ID } from "./misconceptions";

describe("practice drills", () => {
  it("uses unique ids", () => {
    const ids = DRILLS.map((d) => d.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBeGreaterThanOrEqual(10);
  });

  it("gives each choice question exactly one correct answer tied to a real misconception", () => {
    for (const drill of DRILLS) {
      const choices = drill.predict?.choices ?? drill.choices;
      if (!choices?.length) continue;
      const correct = choices.filter((c) => c.correct);
      expect(correct, drill.id).toHaveLength(1);
      for (const choice of choices) {
        if (!choice.misconceptionId) continue;
        expect(MISCONCEPTION_BY_ID[choice.misconceptionId], `${drill.id} ${choice.misconceptionId}`).toBeTruthy();
      }
    }
  });

  it("keeps distractor Parsons blocks out of the solution", () => {
    const parsons = DRILLS.filter((d) => d.parsons);
    expect(parsons.length).toBeGreaterThan(0);
    for (const drill of parsons) {
      const blocks = drill.parsons!;
      const distractors = new Set(blocks.blocks.filter((b) => b.distractor).map((b) => b.id));
      expect(distractors.size, drill.id).toBeGreaterThan(0);
      for (const id of blocks.solution) {
        expect(distractors.has(id), `${drill.id} solution includes distractor ${id}`).toBe(false);
        expect(blocks.blocks.some((b) => b.id === id), `${drill.id} missing ${id}`).toBe(true);
      }
    }
  });
});
