import { describe, expect, it } from "vitest";
import { createLearner, markPracticed } from "./model";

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

describe("markPracticed", () => {
  it("starts unlit and only increments when practice is recorded", () => {
    const fresh = createLearner(profile);
    expect(fresh.streak.daysPracticed).toBe(0);
    expect(fresh.streak.lastPracticeDate).toBeNull();
    const once = markPracticed(fresh, new Date("2026-09-25T15:00:00"));
    expect(once.streak.daysPracticed).toBe(1);
    const again = markPracticed(once, new Date("2026-09-25T18:00:00"));
    expect(again.streak.daysPracticed).toBe(1);
  });
});
