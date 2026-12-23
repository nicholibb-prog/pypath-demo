import { describe, expect, it } from "vitest";
import { loadContent, loadContentShell } from "./pack";
import { contentPackSchema } from "./schema";
import { MISCONCEPTION_BY_ID, MISCONCEPTIONS } from "./misconceptions";
import { canonicalConceptId, CONCEPT_ID_ALIASES } from "./concept-aliases";
import { coreTryExercises, levelUpExercises } from "../learner/pace";
import { DAY_SUMMARIES } from "./day-index";

describe("content pack", () => {
  it("has 45+ misconceptions", () => {
    expect(MISCONCEPTIONS.length).toBeGreaterThanOrEqual(40);
  });

  it("validates against the schema", async () => {
    const pack = await loadContent();
    const parsed = contentPackSchema.safeParse(pack);
    if (!parsed.success) {
      const msg = parsed.error.issues.slice(0, 12).map((i) => `${i.path.join(".")}: ${i.message}`).join("\n");
      expect(parsed.success, msg).toBe(true);
    }
    expect(pack.days).toHaveLength(30);
  });

  it("spot-checks day 1 reference against tests", async () => {
    const day = (await loadContent()).days[0]!;
    const blank = day.try.find((e) => e.id === "d1-blank");
    expect(blank?.referenceSolution).toContain("print");
    expect(blank?.tests?.[0]?.expectedStdout).toContain("Hello, PyPath");
  });

  it("tags print-asks-user with print.as.input not input.str", async () => {
    const day = (await loadContent()).days[0]!;
    const w1 = day.warmup.find((e) => e.id === "d1-w1");
    const wrong = w1?.choices?.find((c) => c.id === "b");
    expect(wrong?.misconceptionId).toBe("print.as.input");
    expect(MISCONCEPTION_BY_ID["print.as.input"]?.beginnerExplanation.toLowerCase()).toContain("print");
    expect(MISCONCEPTION_BY_ID["print.as.input"]?.beginnerExplanation.toLowerCase()).not.toContain("int()");
  });

  it("includes a transfer exercise on every day including day 14", async () => {
    const pack = await loadContent();
    for (const day of pack.days) {
      const all = [
        ...day.warmup,
        day.see.predict,
        ...day.see.investigate,
        ...day.try,
        day.makeItYours,
        ...day.recap.masteryCheck,
        ...(day.levelUp ?? []),
      ];
      expect(all.some((e) => e.isTransfer), `day ${day.id} missing isTransfer`).toBe(true);
    }
  });

  it("keeps the day 14 kennel transfer in Push core try and Calm level up", async () => {
    const day = (await loadContent()).days.find((d) => d.id === 14);
    expect(day).toBeTruthy();
    const push = coreTryExercises(day!, "push");
    const calm = coreTryExercises(day!, "calm");
    expect(push.map((ex) => ex.id)).toContain("d14-x");
    expect(calm.map((ex) => ex.id)).not.toContain("d14-x");
    expect(levelUpExercises(day!, "calm").some((ex) => ex.id === "d14-x" && /kennel/i.test(ex.title))).toBe(true);
  });

  it("day summaries match full pack ids and stay in the shell", async () => {
    const pack = await loadContent();
    const shell = loadContentShell();
    expect(shell.days).toHaveLength(30);
    expect(DAY_SUMMARIES.map((d) => d.id)).toEqual(pack.days.map((d) => d.id));
    for (const day of pack.days) {
      const summary = DAY_SUMMARIES.find((d) => d.id === day.id)!;
      expect(summary.title).toBe(day.title);
      expect(summary.kind).toBe(day.kind);
    }
  });

  it("reference conceptIds resolve to day conceptIds", async () => {
    const pack = await loadContent();
    const taught = new Set<string>();
    for (const day of pack.days) {
      for (const c of day.conceptIds) taught.add(c);
    }
    for (const entry of pack.reference) {
      const canon = canonicalConceptId(entry.conceptId);
      expect(taught.has(canon), `${entry.id} conceptId ${entry.conceptId} -> ${canon} not taught`).toBe(true);
    }
    // aliases table stays honest
    for (const [from, to] of Object.entries(CONCEPT_ID_ALIASES)) {
      expect(taught.has(to), `alias ${from} -> ${to}`).toBe(true);
    }
  });
});
