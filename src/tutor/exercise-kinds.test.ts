import { describe, expect, it } from "vitest";
import { allExercises } from "../content/pack";
import type { ExerciseKind } from "../interfaces/content";
import { explainKeys, gradeNonCode, NON_CODE_KINDS } from "./grade";

const ALL_KINDS: ExerciseKind[] = ["predict", "mcq", "explain", "completion", "parsons", "fix-bug", "blank", "trace", "modify"];

describe("every exercise kind stays gradable", () => {
  it("keeps all nine kinds in the pack and drills", async () => {
    const all = await allExercises();
    const present = new Set(all.map((ex) => ex.kind));
    expect([...present].sort()).toEqual([...ALL_KINDS].sort());
    for (const kind of NON_CODE_KINDS) {
      expect(all.some((ex) => ex.kind === kind), kind).toBe(true);
    }
  });

  it("passes the authored answer for every non-code exercise and rejects an empty one", async () => {
    const all = await allExercises();
    const failures: string[] = [];
    for (const ex of all) {
      if (ex.kind === "predict" || ex.kind === "mcq") {
        const choices = ex.predict?.choices ?? ex.choices ?? [];
        const correct = choices.find((c) => c.correct);
        if (!correct || !gradeNonCode(ex, correct.id).passed) failures.push(`${ex.id} correct choice`);
        if (gradeNonCode(ex, "").passed) failures.push(`${ex.id} empty choice passed`);
        const wrong = choices.find((c) => !c.correct);
        if (wrong && gradeNonCode(ex, wrong.id).passed) failures.push(`${ex.id} wrong choice passed`);
      } else if (ex.kind === "explain") {
        const keys = explainKeys(ex);
        if (keys.length < 2 && keys.length !== 1) failures.push(`${ex.id} missing key ideas`);
        const sentence = `I mean ${keys.join(" and ")}.`;
        if (!gradeNonCode(ex, sentence).passed) failures.push(`${ex.id} key sentence failed`);
        if (gradeNonCode(ex, "hello there friend").passed) failures.push(`${ex.id} empty idea passed`);
      } else if (ex.kind === "parsons" && ex.parsons) {
        if (!gradeNonCode(ex, ex.parsons.solution).passed) failures.push(`${ex.id} solution order`);
        const distractor = ex.parsons.blocks.find((b) => b.distractor);
        const wrong = distractor ? [...ex.parsons.solution, distractor.id] : [...ex.parsons.solution].reverse();
        if (gradeNonCode(ex, wrong).passed) failures.push(`${ex.id} wrong order passed`);
      } else if (ex.kind === "completion" && ex.blanks) {
        const filled = `${ex.starterCode ?? ""}\n${ex.blanks.map((b) => b.answer.replace(/"/g, "'")).join("\n")}`;
        if (!gradeNonCode(ex, filled).passed) failures.push(`${ex.id} filled blanks`);
        if (gradeNonCode(ex, "").passed) failures.push(`${ex.id} empty completion`);
      } else if (ex.kind === "trace" && ex.trace) {
        if (!gradeNonCode(ex, ex.trace.finalLocals).passed) failures.push(`${ex.id} final locals`);
        const wrong = Object.fromEntries(Object.keys(ex.trace.finalLocals).map((k) => [k, "nope"]));
        if (gradeNonCode(ex, wrong).passed) failures.push(`${ex.id} wrong locals passed`);
      } else if (ex.kind === "blank" || ex.kind === "fix-bug" || ex.kind === "modify") {
        if (!ex.tests?.length) failures.push(`${ex.id} missing tests`);
      }
    }
    expect(failures).toEqual([]);
  });
});
