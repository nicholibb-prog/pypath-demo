import { describe, expect, it } from "vitest";
import { day07 } from "../content/days/day-07";
import { day01 } from "../content/days/day-01";
import { createLearner } from "./model";
import {
  buildCheckpointResult,
  exerciseCompletedOnDay,
  requiredCheckpointExercises,
  withCheckpointOnComplete,
} from "./checkpoint";
import type { LearnerModel } from "../interfaces/learner";

const profile = {
  name: "Test",
  dailyMinutes: 45 as const,
  priorExperience: "none" as const,
  interests: [],
  goal: "learn",
  a11y: {
    fontScale: 1 as const,
    reducedMotion: false,
    highContrast: false,
    screenReaderHints: false,
  },
};

function withCompleted(model: LearnerModel, dayId: number, ids: string[]): LearnerModel {
  return {
    ...model,
    current: {
      ...model.current,
      lesson: {
        dayId,
        step: "recap",
        completedExerciseIds: ids,
        drafts: {},
        answers: {},
        tutorLog: [],
        startedAt: new Date().toISOString(),
        lastActiveAt: new Date().toISOString(),
        minutesSpent: 10,
        warmupDone: true,
        predictedExampleIds: [],
      },
    },
  };
}

describe("checkpoint results", () => {
  it("does not write checkpoints for ordinary lesson days", () => {
    const model = createLearner(profile);
    const next = withCheckpointOnComplete(model, day01);
    expect(next.checkpoints).toEqual({});
    expect(next.history.some((e) => e.type === "checkpoint")).toBe(false);
  });

  it("persists Learning/Practicing/Solid bands and a review plan when pass bar is incomplete", () => {
    let model = createLearner(profile);
    model = withCompleted(model, 7, ["d7-prog"]);
    const result = buildCheckpointResult(model, day07, new Date("2026-09-23T18:00:00.000Z"));
    expect(result.passed).toBe(false);
    expect(result.attempts).toBe(1);
    expect(result.reviewPlan).toBeTruthy();
    expect(Object.keys(result.skillBands).length).toBeGreaterThan(0);
    for (const band of Object.values(result.skillBands)) {
      expect(["learning", "practicing", "solid"]).toContain(band);
    }
    const next = withCheckpointOnComplete(model, day07, new Date("2026-09-23T18:00:00.000Z"));
    expect(next.checkpoints.d7).toEqual(result);
    expect(next.history.some((e) => e.type === "checkpoint" && e.dayId === 7)).toBe(true);
  });

  it("marks passed when required try + explain items are complete", () => {
    const requiredIds = [
      ...day07.try.filter((ex) => !ex.isTransfer).map((ex) => ex.id),
      ...day07.recap.masteryCheck.filter((ex) => ex.kind === "explain").map((ex) => ex.id),
    ];
    let model = createLearner(profile);
    model = withCompleted(model, 7, requiredIds);
    const result = buildCheckpointResult(model, day07);
    expect(result.passed).toBe(true);
    expect(result.attempts).toBe(1);
  });

  it("Day 1 core progress ignores the transfer so Calm can still finish", () => {
    const required = requiredCheckpointExercises(day01);
    expect(required.every((ex) => !ex.isTransfer)).toBe(true);
    expect(required.length).toBeGreaterThan(0);
    const empty = createLearner(profile);
    expect(required.every((ex) => exerciseCompletedOnDay(empty, 1, ex.id))).toBe(false);
    const done = withCompleted(empty, 1, required.map((ex) => ex.id));
    expect(required.every((ex) => exerciseCompletedOnDay(done, 1, ex.id))).toBe(true);
    expect(done.current.lesson?.completedExerciseIds.includes("d1-blank-x")).toBe(false);
  });

  it("sees exercises stored on that day's slot while another lesson is open", () => {
    const model = withCompleted(createLearner(profile), 2, []);
    const parked = withCompleted(model, 1, ["d1-kept"]);
    const reviewing = {
      ...parked,
      path: {
        focusDayId: 2,
        completedDayIds: [1],
        lessons: {
          "1": parked.current.lesson!,
        },
      },
      current: {
        ...parked.current,
        dayId: 2,
        lesson: {
          ...parked.current.lesson!,
          dayId: 2,
          completedExerciseIds: [],
        },
      },
    };
    expect(exerciseCompletedOnDay(reviewing, 1, "d1-kept")).toBe(true);
    expect(exerciseCompletedOnDay(reviewing, 2, "d1-kept")).toBe(false);
  });

  it("increments attempts on a second checkpoint write", () => {
    let model = createLearner(profile);
    model = withCompleted(model, 7, ["d7-prog"]);
    model = withCheckpointOnComplete(model, day07, new Date("2026-09-23T18:00:00.000Z"));
    model = withCheckpointOnComplete(model, day07, new Date("2026-09-23T19:00:00.000Z"));
    expect(model.checkpoints.d7?.attempts).toBe(2);
  });
});
