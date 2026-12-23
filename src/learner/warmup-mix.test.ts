import { describe, expect, it } from "vitest";
import type { Exercise } from "../interfaces/content";
import { ladder } from "../content/ladder";
import { emptyConcept } from "./scheduler";
import { lessonWarmup, mixWarmup } from "./warmup-mix";

const L = ladder({
  nudge: "n",
  clue: "c",
  partial: "p",
  full: "f",
});

function ex(partial: Partial<Exercise> & Pick<Exercise, "id" | "conceptIds" | "title">): Exercise {
  return {
    kind: "mcq",
    prompt: "p",
    estimatedMinutes: 1,
    hintLadder: L,
    choices: [{ id: "a", text: "ok", correct: true }],
    ...partial,
  };
}

describe("mixWarmup", () => {
  const base = [
    ex({ id: "d2-w1", conceptIds: ["print.basic"], title: "Yesterday" }),
    ex({ id: "d2-w2", conceptIds: ["assign.basic"], title: "Assign" }),
    ex({ id: "d2-w3", conceptIds: ["var.name"], title: "Box or label" }),
  ];
  const drills = [
    ex({
      id: "drill-input-str",
      conceptIds: ["input.str"],
      title: "input type",
      kind: "predict",
      predict: {
        code: "x = input()",
        choices: [
          { id: "a", text: "Always str", correct: true },
          { id: "b", text: "int if digits", misconceptionId: "input.str" },
        ],
      },
    }),
    ex({ id: "drill-eq", conceptIds: ["assign.eq"], title: "Equals which?" }),
  ];

  it("injects a due misconception drill at the front of next-day warmup", () => {
    const now = new Date("2026-09-23T12:00:00Z");
    const c = emptyConcept("input.str", now);
    c.evidence.incorrect = 2;
    c.misconceptions = [
      { id: "input.str", confidence: 0.7, lastSeenAt: now.toISOString(), repaired: false },
    ];
    c.nextReviewAt = now.toISOString();

    const mixed = mixWarmup({
      base,
      concepts: { "input.str": c },
      drills,
      now,
    });

    expect(mixed[0]?.id).toBe("drill-input-str");
    expect(mixed[0]?.title).toMatch(/^Review:/);
    expect(mixed.length).toBeGreaterThanOrEqual(3);
    expect(mixed.length).toBeLessThanOrEqual(4);
    expect(mixed.some((e) => e.id === "d2-w1")).toBe(true);
  });

  it("keeps Day 1 authored warmup even when those concepts are new", () => {
    const shown = lessonWarmup({
      base,
      concepts: {},
      drills,
      hasCompletedADay: false,
    });
    expect(shown.map((e) => e.id)).toEqual(base.map((e) => e.id));
  });

  it("keeps an injected drill whose concept was not on an earlier day", () => {
    const now = new Date("2026-09-23T12:00:00Z");
    const c = emptyConcept("input.str", now);
    c.evidence.incorrect = 2;
    c.misconceptions = [
      { id: "input.str", confidence: 0.7, lastSeenAt: now.toISOString(), repaired: false },
    ];
    c.nextReviewAt = now.toISOString();
    const shown = lessonWarmup({
      base,
      concepts: { "input.str": c },
      drills,
      now,
      hasCompletedADay: true,
    });
    expect(shown[0]?.title).toMatch(/^Review:/);
    expect(shown[0]?.conceptIds).toContain("input.str");
  });

  it("leaves authored warmup alone when nothing is due/weak", () => {
    const mixed = mixWarmup({
      base,
      concepts: {},
      drills,
      now: new Date("2026-09-23T12:00:00Z"),
    });
    expect(mixed.map((e) => e.id)).toEqual(base.map((e) => e.id));
  });
});
