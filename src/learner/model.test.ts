import { describe, expect, it } from "vitest";
import type { LearnerProfile } from "../interfaces/learner";
import { localDay } from "./habit";
import { capHistory, createLearner, encouragement, markPracticed, todayDayId } from "./model";

const profile: LearnerProfile = {
  name: "Maya",
  dailyMinutes: 30,
  priorExperience: "none",
  interests: [],
  goal: "learn",
  a11y: { fontScale: 1, reducedMotion: false, highContrast: false, screenReaderHints: false },
};

describe("createLearner", () => {
  it("starts on day 1 with an empty streak and a calm pace", () => {
    const model = createLearner(profile, ["print.basic"]);
    expect(model.current).toEqual({ dayId: 1, onboardingComplete: true });
    expect(model.streak).toEqual({ daysPracticed: 0, lastPracticeDate: null, calendar: [] });
    expect(model.settings.paceMode).toBe("calm");
    expect(model.concepts["print.basic"]?.mastery).toBe("learning");
    expect(model.history[0]).toMatchObject({ type: "onboarded", detail: "Maya" });
  });
});

describe("todayDayId", () => {
  function completed(days: number[], currentDayId: number) {
    const model = createLearner(profile);
    return {
      ...model,
      current: { ...model.current, dayId: currentDayId },
      history: [
        ...model.history,
        ...days.map((dayId) => ({ at: "2026-01-01T00:00:00.000Z", type: "day-complete" as const, dayId })),
      ],
    };
  }

  it("follows the furthest completed day when the stored pointer is stale", () => {
    expect(todayDayId(completed([], 1))).toBe(1);
    expect(todayDayId(completed([1, 2, 3], 1))).toBe(4);
  });

  it("does not rewind when the pointer is already ahead of history", () => {
    expect(todayDayId(completed([1], 5))).toBe(5);
  });

  it("stays inside days 1 through 30", () => {
    expect(todayDayId(completed([], 0))).toBe(1);
    expect(todayDayId(completed([30], 30))).toBe(30);
  });
});

describe("markPracticed", () => {
  it("counts a calendar day once and caps the calendar at 120", () => {
    const now = new Date(2026, 2, 4, 15, 0, 0);
    const first = markPracticed(createLearner(profile), now);
    expect(first.streak.daysPracticed).toBe(1);
    expect(first.streak.lastPracticeDate).toBe(localDay(now));
    expect(markPracticed(first, now)).toBe(first);

    const stuffed = {
      ...first,
      streak: {
        daysPracticed: 120,
        lastPracticeDate: "2020-01-01",
        calendar: Array.from({ length: 120 }, (_, i) => `2020-01-${String((i % 28) + 1).padStart(2, "0")}`),
      },
    };
    const next = markPracticed(stuffed, now);
    expect(next.streak.calendar).toHaveLength(120);
    expect(next.streak.calendar.at(-1)).toBe(localDay(now));
    expect(next.streak.daysPracticed).toBe(121);
  });
});

describe("capHistory", () => {
  it("keeps the newest 400 events", () => {
    const model = createLearner(profile);
    model.history = Array.from({ length: 450 }, (_, i) => ({
      at: "2026-01-01T00:00:00.000Z",
      type: "hint" as const,
      detail: String(i),
    }));
    const capped = capHistory(model);
    expect(capped.history).toHaveLength(400);
    expect(capped.history[0]?.detail).toBe("50");
    expect(capped.history.at(-1)?.detail).toBe("449");
    const small = createLearner(profile);
    expect(capHistory(small)).toBe(small);
  });
});

describe("encouragement", () => {
  it("prefers the latest correct submit, then a win, then the streak", () => {
    const model = createLearner(profile);
    expect(encouragement(model)).toBe("One small program at a time. I'll be right here.");

    const practiced = markPracticed(model, new Date(2026, 2, 4));
    expect(encouragement(practiced)).toMatch(/practiced on 1 day\./);

    const withWin = { ...practiced, wins: [{ at: "2026-01-01T00:00:00.000Z", text: "First program" }] };
    expect(encouragement(withWin)).toBe("First program");

    const withSubmit = {
      ...withWin,
      history: [
        ...withWin.history,
        { at: "2026-01-02T00:00:00.000Z", type: "submit" as const, correct: true, detail: "Tests passed." },
      ],
    };
    expect(encouragement(withSubmit)).toBe("Tests passed.");
  });
});
