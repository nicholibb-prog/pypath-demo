import { describe, expect, it } from "vitest";
import { day01 } from "./days/day-01";
import {
  dayById,
  daySummaryById,
  exercisesOnDay,
  findLoadedExercise,
  loadContentShell,
  loadDay,
  prefetchNeighborDays,
  rememberDay,
} from "./pack";

describe("content pack loading", () => {
  it("loads a day once and serves later lookups from the cache", async () => {
    const first = await loadDay(1);
    const second = await loadDay(1);
    expect(first?.title).toBe(day01.title);
    expect(second).toBe(first);
    expect(dayById(1)).toBe(first);
    expect(await loadDay(0)).toBeUndefined();
    expect(await loadDay(31)).toBeUndefined();
  });

  it("finds drills without a day load and day exercises after one", async () => {
    expect(findLoadedExercise(undefined)).toBeUndefined();
    expect(findLoadedExercise("drill-eq")?.kind).toBe("mcq");
    await loadDay(1);
    expect(findLoadedExercise("d1-blank")?.referenceSolution).toContain("print");
    expect(findLoadedExercise("missing-exercise")).toBeUndefined();
  });

  it("lists every exercise on a day, including level up", () => {
    const all = exercisesOnDay(day01);
    expect(all.some((ex) => ex.id === "d1-w1")).toBe(true);
    expect(all.some((ex) => ex.id === day01.makeItYours.id)).toBe(true);
    expect(all.some((ex) => ex.isTransfer)).toBe(true);
    expect(all.length).toBeGreaterThan(day01.warmup.length);
  });

  it("exposes shell summaries and warms a neighbor without throwing", () => {
    expect(loadContentShell().days).toHaveLength(30);
    expect(daySummaryById(14)?.kind).toBe("checkpoint");
    expect(daySummaryById(99)).toBeUndefined();
    expect(() => prefetchNeighborDays(1)).not.toThrow();
    expect(() => prefetchNeighborDays(30)).not.toThrow();
    rememberDay(day01);
    expect(dayById(1)?.id).toBe(1);
  });
});
