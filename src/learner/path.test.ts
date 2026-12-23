import { describe, expect, it } from "vitest";
import type { LearnerModel, LessonProgress } from "../interfaces/learner";
import { day07 } from "../content/days/day-07";
import { withCheckpointOnComplete } from "./checkpoint";
import { capHistory, createLearner, todayDayId } from "./model";
import { totalXp } from "./habit";
import { emptyConcept } from "./scheduler";
import {
  activateDay,
  completeDay,
  defaultSkipTarget,
  isAheadOfPath,
  lessonForDay,
  normalizePath,
  pathSnapshot,
  remainingPracticeDays,
  skipAheadButtonLabel,
  skipToDay,
  withLessonResume,
} from "./path";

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

function at(dayId: number): LessonProgress {
  const now = "2026-10-05T12:00:00.000Z";
  return {
    dayId,
    step: "try",
    tryIndex: 2,
    hintLevel: 1,
    furthestStep: "try",
    completedExerciseIds: ["ex-a"],
    drafts: { [`${dayId}:ex-a`]: "print(1)" },
    answers: {},
    tutorLog: [{ at: now, role: "tutor", text: "Keep the colon." }],
    startedAt: now,
    lastActiveAt: now,
    minutesSpent: 4,
    warmupDone: true,
    predictedExampleIds: [],
  };
}

function withDay(dayId: number, extra: Partial<LearnerModel> = {}): LearnerModel {
  const model = createLearner(profile);
  return {
    ...model,
    ...extra,
    current: { ...model.current, dayId, ...extra.current },
    history: extra.history ?? model.history,
  };
}

describe("path snapshot", () => {
  it("starts on day 1", () => {
    const snap = pathSnapshot(createLearner(profile));
    expect(snap.focusDayId).toBe(1);
    expect(snap.completedDayIds).toEqual([]);
    expect(snap.pathComplete).toBe(false);
    expect(remainingPracticeDays(snap)).toBe(30);
    expect(todayDayId(createLearner(profile))).toBe(1);
  });

  it("trusts a placed frontier when history only records the previous day", () => {
    const model = withDay(21, {
      history: [
        { at: "2026-10-01T00:00:00.000Z", type: "onboarded" },
        { at: "2026-10-02T00:00:00.000Z", type: "day-complete", dayId: 20 },
      ],
    });
    const snap = pathSnapshot(model);
    expect(snap.focusDayId).toBe(21);
    expect(snap.completedDayIds).toContain(20);
    expect(snap.completedDayIds).not.toContain(21);
    expect(snap.pathComplete).toBe(false);
  });

  it("recovers a frontier that a review wrote backward when earlier completes are contiguous", () => {
    const model = withDay(2, {
      history: [1, 2, 3, 4].map((dayId) => ({
        at: "2026-10-01T00:00:00.000Z",
        type: "day-complete" as const,
        dayId,
      })),
    });
    expect(pathSnapshot(model).focusDayId).toBe(5);
  });

  it("ignores a skipped day-complete so one event cannot unlock day 30", () => {
    const model = withDay(4, {
      history: [
        { at: "2026-10-01T00:00:00.000Z", type: "day-complete", dayId: 30 },
        { at: "2026-10-01T00:00:00.000Z", type: "day-complete", dayId: Number.NaN },
        { at: "2026-10-01T00:00:00.000Z", type: "day-complete", dayId: 1.5 },
        { at: "2026-10-01T00:00:00.000Z", type: "day-complete", dayId: 0 },
        { at: "2026-10-01T00:00:00.000Z", type: "day-complete", dayId: 99 },
      ],
    });
    const snap = pathSnapshot(model);
    expect(snap.focusDayId).toBe(4);
    expect(snap.pathComplete).toBe(false);
    expect(snap.completedDayIds).not.toContain(30);
    expect(todayDayId(model)).toBe(4);
  });

  it("ignores a fractional or out-of-range current day", () => {
    const fractional = withDay(1);
    fractional.current.dayId = 4.2;
    expect(pathSnapshot(fractional).focusDayId).toBe(1);
    const huge = withDay(1);
    huge.current.dayId = 99;
    expect(pathSnapshot(huge).focusDayId).toBe(1);
  });

  it("keeps day 30 in progress until that day itself is completed", () => {
    const model = withDay(30, {
      history: [{ at: "2026-10-01T00:00:00.000Z", type: "day-complete", dayId: 29 }],
    });
    const snap = pathSnapshot(model);
    expect(snap.focusDayId).toBe(30);
    expect(snap.pathComplete).toBe(false);
    expect(remainingPracticeDays(snap)).toBe(1);
  });

  it("recognizes a legacy day-30 finish on first load", () => {
    const model = withDay(30, {
      history: [{ at: "2026-10-01T00:00:00.000Z", type: "day-complete", dayId: 30 }],
    });
    const snap = pathSnapshot(model);
    expect(snap.pathComplete).toBe(true);
    expect(remainingPracticeDays(snap)).toBe(0);
    expect(snap.completedDayIds).toContain(30);
  });

  it("does not let a stray day-30 event finish the path after the frontier catches up", () => {
    const poisoned = normalizePath(
      withDay(5, {
        history: [{ at: "2026-10-01T00:00:00.000Z", type: "day-complete", dayId: 30 }],
      }),
    );
    expect(pathSnapshot(poisoned).pathComplete).toBe(false);
    const caughtUp = {
      ...poisoned,
      current: { ...poisoned.current, dayId: 30 },
      path: { ...poisoned.path!, focusDayId: 30 },
    };
    const snap = pathSnapshot(caughtUp);
    expect(snap.focusDayId).toBe(30);
    expect(snap.pathComplete).toBe(false);
    expect(snap.completedDayIds).not.toContain(30);
  });

  it("folds trimmed history into the durable frontier", () => {
    const noise = Array.from({ length: 400 }, (_, i) => ({
      at: "2026-10-05T00:00:00.000Z",
      type: "submit" as const,
      detail: `n${i}`,
    }));
    const model = withDay(10, {
      history: [
        { at: "2026-09-01T00:00:00.000Z", type: "onboarded" },
        { at: "2026-09-02T00:00:00.000Z", type: "day-complete", dayId: 9 },
        ...noise,
      ],
    });
    const saved = capHistory(normalizePath(model));
    expect(saved.history.some((event) => event.type === "day-complete")).toBe(false);
    expect(saved.current.dayId).toBe(10);
    expect(saved.path?.completedDayIds).toContain(9);
    expect(pathSnapshot(saved).focusDayId).toBe(10);
  });

  it("is stable after a second normalize", () => {
    const once = normalizePath(withDay(7, {
      history: [{ at: "2026-10-01T00:00:00.000Z", type: "day-complete", dayId: 6 }],
    }));
    const twice = normalizePath(once);
    expect(twice.current.dayId).toBe(7);
    expect(twice.path).toEqual(once.path);
  });
});

describe("completeDay", () => {
  it("advances one day and never past 30", () => {
    const start = createLearner(profile);
    const next = completeDay(start, 1, new Date("2026-10-05T00:00:00.000Z"));
    expect(next.current.dayId).toBe(2);
    expect(pathSnapshot(next).completedDayIds).toEqual([1]);
    expect(next.history.filter((event) => event.type === "day-complete")).toHaveLength(1);

    const on30 = withDay(30);
    const done = completeDay(on30, 30, new Date("2026-10-05T00:00:00.000Z"));
    expect(done.current.dayId).toBe(30);
    expect(pathSnapshot(done).pathComplete).toBe(true);
    const again = completeDay(done, 30, new Date("2026-10-06T00:00:00.000Z"));
    expect(again.current.dayId).toBe(30);
    expect(pathSnapshot(again).pathComplete).toBe(true);
    expect(again.history.filter((event) => event.type === "day-complete" && event.dayId === 30)).toHaveLength(2);
  });

  it("does not move the frontier backward when an earlier day is completed again", () => {
    const model = normalizePath(withDay(5, {
      current: {
        dayId: 5,
        onboardingComplete: true,
        lesson: at(5),
      },
    }));
    const reviewed = completeDay(model, 1, new Date("2026-10-05T00:00:00.000Z"));
    expect(reviewed.current.dayId).toBe(5);
    expect(pathSnapshot(reviewed).focusDayId).toBe(5);
    expect(lessonForDay(reviewed, 5)?.drafts["5:ex-a"]).toBe("print(1)");
  });

  it("refuses a day ahead of the frontier", () => {
    const model = normalizePath(withDay(4));
    expect(isAheadOfPath(pathSnapshot(model), 20)).toBe(true);
    expect(completeDay(model, 20)).toBe(model);
    expect(pathSnapshot(model).focusDayId).toBe(4);
  });

  it("keeps checkpoint attempts when a checkpoint day is reviewed", () => {
    let model = normalizePath(withDay(8));
    model = completeDay(model, 7, new Date("2026-10-05T00:00:00.000Z"));
    model = withCheckpointOnComplete(model, day07, new Date("2026-10-05T00:00:00.000Z"));
    model = completeDay(model, 7, new Date("2026-10-06T00:00:00.000Z"));
    model = withCheckpointOnComplete(model, day07, new Date("2026-10-06T00:00:00.000Z"));
    expect(model.current.dayId).toBe(8);
    expect(model.checkpoints.d7?.attempts).toBe(2);
  });
});

describe("skipToDay", () => {
  it("suggests day 3 while days 1–2 are unfinished, then the next day", () => {
    expect(defaultSkipTarget(1)).toBe(3);
    expect(defaultSkipTarget(2)).toBe(3);
    expect(defaultSkipTarget(4)).toBe(5);
    expect(defaultSkipTarget(30)).toBe(30);
    expect(skipAheadButtonLabel(3)).toBe("Mark days 1–2 complete");
    expect(skipAheadButtonLabel(2)).toBe("Mark day 1 complete");
  });

  it("lands on day 3 and keeps mastery, checkpoints, streak, and drafts", () => {
    const concept = { ...emptyConcept("print.basic", new Date("2026-10-01T00:00:00.000Z")), mastery: "solid" as const };
    let model = withDay(1, {
      concepts: { "print.basic": concept },
      checkpoints: {
        d7: {
          takenAt: "2026-10-01T00:00:00.000Z",
          passed: true,
          attempts: 1,
          skillBands: { "print.basic": "solid" },
          scores: { core: true },
        },
      },
      streak: { daysPracticed: 2, lastPracticeDate: "2026-10-01", calendar: ["2026-10-01"] },
      editorDrafts: { "1:note": "keep me" },
      projectFiles: { "story.py": "print('hi')" },
      wins: [{ at: "2026-10-01T00:00:00.000Z", text: "First program" }],
    });
    model = activateDay(model, 1);
    model = {
      ...model,
      current: {
        ...model.current,
        lesson: model.current.lesson
          ? { ...model.current.lesson, step: "try", drafts: { "1:ex-a": "print('hi')" } }
          : model.current.lesson,
      },
    };
    const beforeXp = totalXp(model);
    const skipped = skipToDay(model, 3, new Date("2026-10-05T00:00:00.000Z"));
    const snap = pathSnapshot(skipped);

    expect(snap.focusDayId).toBe(3);
    expect(snap.completedDayIds).toEqual([1, 2]);
    expect(snap.pathComplete).toBe(false);
    expect(skipped.current.dayId).toBe(3);
    expect(lessonForDay(skipped, 3)).toBeUndefined();
    expect(skipped.current.lesson?.dayId).toBe(1);
    expect(lessonForDay(skipped, 1)?.drafts["1:ex-a"]).toBe("print('hi')");
    expect(skipped.concepts).toBe(model.concepts);
    expect(skipped.concepts["print.basic"]?.mastery).toBe("solid");
    expect(skipped.checkpoints).toBe(model.checkpoints);
    expect(skipped.checkpoints.d7?.passed).toBe(true);
    expect(skipped.streak).toBe(model.streak);
    expect(skipped.history).toBe(model.history);
    expect(totalXp(skipped)).toBe(beforeXp);
    expect(skipped.editorDrafts).toBe(model.editorDrafts);
    expect(skipped.projectFiles).toBe(model.projectFiles);
    expect(skipped.wins).toBe(model.wins);
    expect(skipped.settings).toBe(model.settings);
    expect(skipped.profile).toBe(model.profile);
    expect(skipToDay(skipped, 3)).toBe(skipped);
  });

  it("keeps in-progress work on the day being skipped to", () => {
    let model = activateDay(createLearner(profile), 1);
    model = activateDay(model, 3, new Date("2026-10-05T13:00:00.000Z"));
    model = withLessonResume(model, 3, { tryIndex: 2, hintLevel: 1 });
    const skipped = skipToDay(model, 3, new Date("2026-10-05T14:00:00.000Z"));
    expect(pathSnapshot(skipped).focusDayId).toBe(3);
    expect(lessonForDay(skipped, 3)?.tryIndex).toBe(2);
    expect(lessonForDay(skipped, 3)?.hintLevel).toBe(1);
    expect(skipped.current.lesson?.dayId).toBe(3);
  });

  it("still refuses ordinary completion ahead of the frontier after a skip", () => {
    const skipped = skipToDay(createLearner(profile), 3, new Date("2026-10-05T00:00:00.000Z"));
    expect(completeDay(skipped, 10)).toBe(skipped);
    expect(isAheadOfPath(pathSnapshot(skipped), 4)).toBe(true);
    const next = completeDay(skipped, 3, new Date("2026-10-06T00:00:00.000Z"));
    expect(pathSnapshot(next).focusDayId).toBe(4);
    expect(pathSnapshot(next).completedDayIds).toEqual([1, 2, 3]);
    const further = skipToDay(next, 8, new Date("2026-10-07T00:00:00.000Z"));
    expect(pathSnapshot(further).focusDayId).toBe(8);
    expect(pathSnapshot(further).completedDayIds).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(further.concepts).toEqual(skipped.concepts);
    expect(completeDay(further, 9)).toBe(further);
  });

  it("does not rewind, invent a finish, or honor an invalid day", () => {
    const start = createLearner(profile);
    expect(skipToDay(start, 1)).toBe(start);
    expect(skipToDay(start, 0)).toBe(start);
    expect(skipToDay(start, 31)).toBe(start);
    expect(skipToDay(start, 2.5)).toBe(start);

    const onDay5 = normalizePath(withDay(5));
    expect(skipToDay(onDay5, 3)).toBe(onDay5);

    const on30 = skipToDay(start, 30, new Date("2026-10-05T00:00:00.000Z"));
    expect(pathSnapshot(on30).focusDayId).toBe(30);
    expect(pathSnapshot(on30).pathComplete).toBe(false);
    expect(pathSnapshot(on30).completedDayIds).not.toContain(30);
    expect(skipToDay(on30, 30)).toBe(on30);

    const finished = completeDay(on30, 30, new Date("2026-10-06T00:00:00.000Z"));
    expect(pathSnapshot(finished).pathComplete).toBe(true);
    expect(skipToDay(finished, 30)).toBe(finished);
  });
});

describe("lesson slots", () => {
  it("keeps the frontier lesson when another day is opened", () => {
    let model = normalizePath(withDay(5, {
      current: { dayId: 5, onboardingComplete: true, lesson: at(5) },
    }));
    model = activateDay(model, 1, new Date("2026-10-05T13:00:00.000Z"));
    expect(model.current.dayId).toBe(5);
    expect(model.current.lesson?.dayId).toBe(1);
    expect(model.current.lesson?.step).toBe("warmup");
    expect(lessonForDay(model, 5)?.tryIndex).toBe(2);
    expect(lessonForDay(model, 5)?.drafts["5:ex-a"]).toBe("print(1)");

    model = activateDay(model, 5);
    expect(model.current.lesson?.dayId).toBe(5);
    expect(model.current.lesson?.tryIndex).toBe(2);
    expect(model.current.lesson?.hintLevel).toBe(1);
    expect(model.current.lesson?.tutorLog[0]?.text).toBe("Keep the colon.");
    expect(model.current.dayId).toBe(5);
  });

  it("remembers the try index and hint rung", () => {
    let model = activateDay(createLearner(profile), 1);
    model = withLessonResume(model, 1, { tryIndex: 3, hintLevel: 2 });
    const again = normalizePath(JSON.parse(JSON.stringify(model)) as LearnerModel);
    expect(lessonForDay(again, 1)?.tryIndex).toBe(3);
    expect(lessonForDay(again, 1)?.hintLevel).toBe(2);
    expect(withLessonResume(again, 1, { tryIndex: 3, hintLevel: 2 })).toBe(again);
  });

  it("still sees a day's completed exercises after another lesson is active", () => {
    const model = normalizePath(withDay(2, {
      current: { dayId: 2, onboardingComplete: true, lesson: at(2) },
    }));
    const opened = activateDay(model, 1);
    const saved = {
      ...opened,
      path: {
        ...opened.path!,
        lessons: {
          ...opened.path!.lessons,
          "2": { ...opened.path!.lessons["2"]!, completedExerciseIds: ["d2-core"] },
        },
      },
    };
    expect(saved.current.lesson?.dayId).toBe(1);
    expect(saved.path?.lessons["2"]?.completedExerciseIds).toContain("d2-core");
  });
});
