import { describe, expect, it } from "vitest";
import type { DayContent, Exercise } from "../interfaces/content";
import { loadContent } from "./pack";
import { gradeNonCode } from "../tutor/grade";

/** Days left to this assist pass. PyPath-06 owns 1, 2, 4, 5, 8, 11, 15, and 21. */
const COMPLEMENTARY_DAYS = [3, 6, 7, 9, 10, 12, 13, 14, 16, 17, 18, 19, 20, 22, 23, 24, 25, 26, 27, 28, 29, 30];

const DAY_KINDS = [
  "lesson",
  "lesson",
  "lesson",
  "lesson",
  "lesson",
  "project",
  "checkpoint",
  "lesson",
  "lesson",
  "lesson",
  "lesson",
  "lesson",
  "project",
  "checkpoint",
  "lesson",
  "lesson",
  "lesson",
  "lesson",
  "lesson",
  "project",
  "checkpoint",
  "lesson",
  "lesson",
  "lesson",
  "lesson",
  "lesson",
  "capstone",
  "capstone",
  "capstone",
  "checkpoint",
] as const;

function exercisesOn(day: DayContent): Exercise[] {
  return [
    ...day.warmup,
    day.see.predict,
    ...day.see.investigate,
    ...day.try,
    day.makeItYours,
    ...day.recap.masteryCheck,
    ...(day.levelUp ?? []),
  ];
}

function canonical(ex: Exercise): string {
  if (ex.kind === "predict" || ex.kind === "mcq") {
    return (ex.predict?.choices ?? ex.choices ?? []).find((c) => c.correct)?.text ?? ex.title;
  }
  if (ex.kind === "parsons" && ex.parsons) {
    const byId = new Map(ex.parsons.blocks.map((b) => [b.id, b]));
    return ex.parsons.solution
      .map((id) => {
        const block = byId.get(id);
        return `${"    ".repeat(block?.indent ?? 0)}${block?.text ?? ""}`;
      })
      .join("\n");
  }
  if (ex.kind === "trace" && ex.trace) {
    return Object.entries(ex.trace.finalLocals)
      .map(([key, value]) => `${key} = ${value}`)
      .join("\n");
  }
  if (ex.kind === "explain") {
    return (ex.keywordRule ?? ex.explainBack?.keyIdeas ?? []).join(", ");
  }
  if (ex.kind === "completion" && ex.blanks?.length) {
    return ex.blanks.map((b) => b.answer).join("\n");
  }
  if (ex.referenceSolution && ex.referenceSolution.replace(/\n+$/g, "").length > 0) {
    return ex.referenceSolution.replace(/^\n+|\n+$/g, "");
  }
  const stdout = ex.tests?.find((t) => t.expectedStdout)?.expectedStdout;
  if (stdout) return stdout;
  return ex.title;
}

describe("complementary lesson hints", () => {
  it("keeps all 30 days and their kinds", async () => {
    const pack = await loadContent();
    expect(pack.days.map((d) => d.id)).toEqual(Array.from({ length: 30 }, (_, i) => i + 1));
    expect(pack.days.map((d) => d.kind)).toEqual([...DAY_KINDS]);
  });

  it("points each hint ladder at that exercise, not a sibling program", async () => {
    const pack = await loadContent();
    for (const day of pack.days) {
      if (!COMPLEMENTARY_DAYS.includes(day.id)) continue;
      const exercises = exercisesOn(day);
      const answers = exercises.map((ex) => canonical(ex));
      const revealed = exercises.map((ex) => `${ex.hintLadder[2]}\n${ex.hintLadder[3]}`);
      expect(new Set(exercises.map((ex) => ex.hintLadder[3])).size, `day ${day.id} shared full hint`).toBe(
        exercises.length,
      );
      exercises.forEach((ex, index) => {
        for (const level of [0, 1, 2, 3] as const) {
          expect(ex.hintLadder[level].trim().length, `${ex.id} hint ${level}`).toBeGreaterThanOrEqual(8);
        }
        expect(ex.prompt, ex.id).not.toBe("What prints?");
        expect(ex.prompt, ex.id).not.toBe("What is the output of this snippet?");
        const answer = answers[index] ?? "";
        if (ex.kind === "explain") {
          const ideas = ex.keywordRule ?? [];
          expect(ideas.length, ex.id).toBeGreaterThanOrEqual(2);
          for (const idea of ideas) {
            expect(ex.hintLadder[3].toLowerCase(), ex.id).toContain(idea.toLowerCase());
          }
          expect(gradeNonCode(ex, ex.hintLadder[3]).passed, ex.id).toBe(true);
        } else {
          expect(ex.hintLadder[3], ex.id).toContain(answer);
        }
        const reveal = revealed[index] ?? "";
        exercises.forEach((other, otherIndex) => {
          if (other.id === ex.id) return;
          const foreign = (answers[otherIndex] ?? "").trim();
          if (foreign.length < 16) return;
          if (answer.includes(foreign)) return;
          expect(reveal.includes(foreign), `${ex.id} leaks ${other.id}`).toBe(false);
        });
      });
    }
  });
});
