import { describe, expect, it } from "vitest";
import { createLearner } from "./model";
import { DAILY_GOAL_XP, totalXp, xpFor, xpToday } from "./habit";

const profile = {
  name: "Maya",
  dailyMinutes: 30 as const,
  priorExperience: "none" as const,
  interests: [] as string[],
  goal: "learn",
  a11y: {
    fontScale: 1 as const,
    reducedMotion: false,
    highContrast: false,
    screenReaderHints: false,
  },
};

describe("xp", () => {
  it("pays more for a clean submit than a hinted one, and nothing for a miss", () => {
    expect(xpFor({ at: "t", type: "submit", correct: true })).toBe(10);
    expect(xpFor({ at: "t", type: "submit", correct: true, hintLevel: 1 })).toBe(6);
    expect(xpFor({ at: "t", type: "submit", correct: true, hintLevel: 3 })).toBe(3);
    expect(xpFor({ at: "t", type: "submit", correct: false })).toBe(0);
    expect(xpFor({ at: "t", type: "day-complete" })).toBe(50);
    expect(xpFor({ at: "t", type: "hint" })).toBe(0);
    expect(DAILY_GOAL_XP).toBe(30);
  });

  it("counts only the local day passed to xpToday", () => {
    const model = createLearner(profile);
    const today = new Date(2026, 9, 5, 15, 0, 0);
    const yesterday = new Date(2026, 9, 4, 15, 0, 0);
    model.history.push(
      { at: yesterday.toISOString(), type: "submit", correct: true },
      { at: today.toISOString(), type: "submit", correct: true },
      { at: today.toISOString(), type: "day-complete" },
    );
    expect(xpToday(model, today)).toBe(60);
    expect(totalXp(model)).toBe(70);
  });
});
