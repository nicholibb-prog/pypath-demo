import { describe, expect, it } from "vitest";
import { bestRun, currentRun, lastWeek, levelInfo } from "./habit";

const now = new Date(2026, 8, 24, 9);

describe("habit", () => {
  it("counts a run through yesterday when today isn't done yet", () => {
    expect(currentRun(["2026-09-22", "2026-09-23"], now)).toBe(2);
    expect(currentRun(["2026-09-22", "2026-09-23", "2026-09-24"], now)).toBe(3);
    expect(currentRun(["2026-09-21"], now)).toBe(0);
  });

  it("finds the best run across month edges", () => {
    expect(bestRun(["2026-08-30", "2026-08-31", "2026-09-01", "2026-09-05"])).toBe(3);
  });

  it("shows the last 7 days ending today", () => {
    const w = lastWeek(["2026-09-24"], now);
    expect(w).toHaveLength(7);
    expect(w[6]).toMatchObject({ day: "2026-09-24", done: true });
  });

  it("levels up with growing cost", () => {
    expect(levelInfo(0)).toMatchObject({ level: 1, into: 0, need: 100 });
    expect(levelInfo(260)).toMatchObject({ level: 3, into: 10, need: 200 });
  });
});
