import { describe, expect, it } from "vitest";
import { localDay } from "./habit";
import { applyReview, computeMastery, dueConcepts, emptyConcept, reviewQuality } from "./scheduler";

describe("scheduler", () => {
  it("rates hintless from-scratch as 5", () => {
    expect(reviewQuality({ correct: true, hintLevel: 0, fromScratch: true })).toBe(5);
    expect(reviewQuality({ correct: false, hintLevel: 0, fromScratch: true })).toBe(1);
  });

  it("does not mark solid without two from-scratch days and a transfer", () => {
    let c = emptyConcept("loop.for", new Date("2026-01-01"));
    c = applyReview(c, {
      correct: true,
      hintLevel: 0,
      fromScratch: true,
      isTransfer: false,
      now: new Date("2026-01-01"),
    });
    expect(c.mastery).toBe("practicing");
    c = applyReview(c, {
      correct: true,
      hintLevel: 0,
      fromScratch: true,
      isTransfer: true,
      now: new Date("2026-01-02"),
    });
    expect(computeMastery(c)).toBe("solid");
  });

  it("decays solid on a failed review", () => {
    let c = emptyConcept("dict.get", new Date("2026-01-01"));
    c.mastery = "solid";
    c.repetitions = 3;
    c.intervalDays = 6;
    c = applyReview(c, {
      correct: false,
      hintLevel: 0,
      fromScratch: false,
      isTransfer: false,
      now: new Date("2026-01-10"),
    });
    expect(c.mastery).toBe("practicing");
    expect(c.intervalDays).toBe(1);
  });

  it("repairs a misconception only after a correct review drops confidence", () => {
    let c = emptyConcept("input.str", new Date("2026-01-01T00:00:00.000Z"));
    c = applyReview(c, {
      correct: true,
      hintLevel: 0,
      fromScratch: true,
      isTransfer: false,
      misconceptionIds: ["assign.eq"],
      now: new Date("2026-01-01T00:00:00.000Z"),
    });
    expect(c.misconceptions).toEqual([]);

    c = applyReview(c, {
      correct: false,
      hintLevel: 0,
      fromScratch: false,
      isTransfer: false,
      misconceptionIds: ["input.str"],
      now: new Date("2026-01-02T00:00:00.000Z"),
    });
    expect(c.misconceptions[0]).toMatchObject({ id: "input.str", repaired: false });
    expect(c.misconceptions[0]?.confidence).toBeCloseTo(0.55);

    c = applyReview(c, {
      correct: true,
      hintLevel: 0,
      fromScratch: true,
      isTransfer: false,
      misconceptionIds: ["input.str"],
      now: new Date("2026-01-03T00:00:00.000Z"),
    });
    expect(c.misconceptions[0]?.confidence).toBeCloseTo(0.2);
    expect(c.misconceptions[0]?.repaired).toBe(true);
  });

  it("lists sticky and overdue concepts ahead of future solid ones", () => {
    const now = new Date("2026-06-01T00:00:00.000Z");
    const sticky = emptyConcept("input.str", now);
    sticky.misconceptions = [
      { id: "input.str", confidence: 0.5, lastSeenAt: now.toISOString(), repaired: false },
    ];
    const later = emptyConcept("print.basic", now);
    later.mastery = "solid";
    later.nextReviewAt = "2026-07-01T00:00:00.000Z";
    const overdue = emptyConcept("list.alias", now);
    overdue.mastery = "solid";
    overdue.nextReviewAt = "2026-05-01T00:00:00.000Z";
    expect(dueConcepts({ "print.basic": later, "list.alias": overdue, "input.str": sticky }, now).map((c) => c.conceptId)).toEqual([
      "input.str",
      "list.alias",
    ]);
  });

  it("records from-scratch days on the local calendar", () => {
    const evening = new Date(2026, 0, 1, 23, 30, 0);
    const morning = new Date(2026, 0, 2, 0, 30, 0);
    let c = emptyConcept("loop.for", evening);
    c = applyReview(c, {
      correct: true,
      hintLevel: 0,
      fromScratch: true,
      isTransfer: false,
      now: evening,
    });
    c = applyReview(c, {
      correct: true,
      hintLevel: 0,
      fromScratch: true,
      isTransfer: true,
      now: morning,
    });
    expect(c.fromScratchDates).toEqual([localDay(evening), localDay(morning)]);
    expect(new Set(c.fromScratchDates).size).toBe(2);
  });

  it("lists open misconceptions ahead of solid concepts that are not due", () => {
    const now = new Date(2026, 5, 15, 12, 0, 0);
    const shaky = emptyConcept("list.alias", now);
    shaky.misconceptions = [
      { id: "list.alias", confidence: 0.8, lastSeenAt: now.toISOString(), repaired: false },
    ];
    const solid = emptyConcept("print.basic", now);
    solid.mastery = "solid";
    solid.nextReviewAt = new Date(2026, 5, 20, 12, 0, 0).toISOString();
    const learning = emptyConcept("dict.lookup", now);
    const due = dueConcepts(
      { [shaky.conceptId]: shaky, [solid.conceptId]: solid, [learning.conceptId]: learning },
      now,
      2,
    );
    expect(due.map((c) => c.conceptId)).toEqual(["list.alias", "dict.lookup"]);
  });
});
