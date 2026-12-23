import { describe, expect, it } from "vitest";
import type { InstructorStep } from "./types";
import { TOUR_STEPS, tourStepsFor } from "./tour";

const AGREED_ANCHORS = ['[data-tour="nav"]', '[data-tour="today-card"]', '[data-tour="tutor"]', '[data-tour="speak"]'];
const FORBIDDEN_NARRATION = ["#", "*", "_", "/", "→", "`"];
const GATES = ["narration", "manual"];
const KEBAB = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function words(value: string): number {
  return value.trim().split(/\s+/).filter(Boolean).length;
}

function sentences(value: string): number {
  return (value.match(/[.!?](?=\s|$)/g) ?? []).length;
}

describe("tour content", () => {
  it("has six to eight steps", () => {
    expect(TOUR_STEPS.length).toBeGreaterThanOrEqual(6);
    expect(TOUR_STEPS.length).toBeLessThanOrEqual(8);
  });

  it("uses unique kebab-case ids", () => {
    const ids = TOUR_STEPS.map((step) => step.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(KEBAB);
  });

  it("keeps every title at six words or fewer", () => {
    for (const step of TOUR_STEPS) {
      expect(words(step.title), step.id).toBeGreaterThan(0);
      expect(words(step.title), step.id).toBeLessThanOrEqual(6);
    }
  });

  it("keeps bodies to one or two plain sentences", () => {
    for (const step of TOUR_STEPS) {
      expect(step.body.length, step.id).toBeGreaterThan(20);
      expect(step.body.length, step.id).toBeLessThanOrEqual(220);
      expect(sentences(step.body), step.id).toBeGreaterThanOrEqual(1);
      expect(sentences(step.body), step.id).toBeLessThanOrEqual(2);
    }
  });

  it("keeps narration short and free of markdown or symbols", () => {
    for (const step of TOUR_STEPS) {
      expect(step.narration.length, step.id).toBeGreaterThan(20);
      expect(step.narration.length, step.id).toBeLessThanOrEqual(180);
      for (const symbol of FORBIDDEN_NARRATION) {
        expect(step.narration.includes(symbol), `${step.id} contains ${symbol}`).toBe(false);
      }
      expect(step.narration).toMatch(/[.!?]$/);
    }
  });

  it("only uses agreed anchors, with at most one centred card", () => {
    let anchorless = 0;
    for (const step of TOUR_STEPS) {
      if (step.anchor === undefined) {
        anchorless += 1;
      } else {
        expect(AGREED_ANCHORS, step.id).toContain(step.anchor);
      }
    }
    expect(anchorless).toBeLessThanOrEqual(1);
  });

  it("gates each step with a known gate", () => {
    for (const step of TOUR_STEPS) {
      if (step.gate !== undefined) expect(GATES, step.id).toContain(step.gate);
      if (step.skippable !== undefined) expect(typeof step.skippable, step.id).toBe("boolean");
    }
    // Every gate is implemented. "click" was removed rather than faked, so the
    // type must not offer a gate the sequencer cannot honour.
    for (const step of TOUR_STEPS) {
      expect(["narration", "manual"], step.id).toContain(step.gate ?? "narration");
    }
  });

  it("teaches the app's core surfaces", () => {
    const anchors = TOUR_STEPS.map((step) => step.anchor);
    expect(anchors).toContain('[data-tour="nav"]');
    expect(anchors).toContain('[data-tour="today-card"]');
    expect(anchors).toContain('[data-tour="tutor"]');
    expect(anchors).toContain('[data-tour="speak"]');
    expect(TOUR_STEPS[0]?.anchor).toBeUndefined();
    expect(TOUR_STEPS[0]?.id).toBe("welcome");
  });

  it("shows the real teaching loop as worked examples, not button labels", () => {
    const examples = TOUR_STEPS.filter((step) => step.code);
    expect(examples.length).toBeGreaterThanOrEqual(2);
    for (const step of examples) {
      expect(step.anchor, step.id).toBe('[data-tour="tutor"]');
      expect(step.codeNote?.length ?? 0, step.id).toBeGreaterThan(20);
      expect(step.code, step.id).not.toMatch(/button|click here/i);
    }
    expect(examples.some((step) => /NameError/.test(step.code ?? ""))).toBe(true);
    expect(examples.some((step) => /Transfer/.test(step.code ?? ""))).toBe(true);
  });
});

describe("tourStepsFor", () => {
  it("falls back to the whole tour for unknown routes", () => {
    expect(tourStepsFor("/nope")).toEqual(TOUR_STEPS);
    expect(tourStepsFor("")).toEqual(TOUR_STEPS);
    expect(tourStepsFor("/")).toEqual(TOUR_STEPS);
  });

  it("keeps the Today card step on Today and drops tutor steps", () => {
    const steps = tourStepsFor("/today");
    const anchors = steps.map((step) => step.anchor);
    expect(steps.length).toBeGreaterThanOrEqual(3);
    expect(anchors).toContain('[data-tour="today-card"]');
    expect(anchors).not.toContain('[data-tour="tutor"]');
    expect(steps[0]?.id).toBe("welcome");
  });

  it("resolves lesson routes with a day id", () => {
    const steps = tourStepsFor("/learn/12");
    expect(steps).toEqual(tourStepsFor("/learn"));
    expect(steps.map((step) => step.anchor)).toContain('[data-tour="tutor"]');
    expect(steps.map((step) => step.anchor)).not.toContain('[data-tour="today-card"]');
  });

  it("keeps only nav-anchored and centred steps on the roadmap", () => {
    const steps = tourStepsFor("/roadmap");
    expect(steps.length).toBeGreaterThanOrEqual(2);
    for (const step of steps) {
      expect(step.anchor === undefined || step.anchor === '[data-tour="nav"]', step.id).toBe(true);
    }
  });

  it("normalises trailing slashes, queries, and hashes", () => {
    expect(tourStepsFor("/today/")).toEqual(tourStepsFor("/today"));
    expect(tourStepsFor("/today?tab=review")).toEqual(tourStepsFor("/today"));
    expect(tourStepsFor("/today#mission")).toEqual(tourStepsFor("/today"));
  });

  it("returns a fresh array so callers cannot mutate the tour", () => {
    const steps = tourStepsFor("/roadmap");
    steps.length = 0;
    expect(tourStepsFor("/roadmap").length).toBeGreaterThan(0);
  });

  it("keeps only anchors that exist on each known route", () => {
    const allowed: Record<string, string[]> = {
      "/today": ['[data-tour="nav"]', '[data-tour="today-card"]', '[data-tour="speak"]'],
      "/learn": ['[data-tour="nav"]', '[data-tour="tutor"]', '[data-tour="speak"]'],
      "/roadmap": ['[data-tour="nav"]'],
      "/practice": ['[data-tour="nav"]'],
      "/projects": ['[data-tour="nav"]'],
      "/progress": ['[data-tour="nav"]'],
      "/reference": ['[data-tour="nav"]'],
      "/settings": ['[data-tour="nav"]', '[data-tour="speak"]'],
    };
    for (const [route, anchors] of Object.entries(allowed)) {
      const steps: InstructorStep[] = tourStepsFor(route);
      for (const step of steps) {
        expect(step.anchor === undefined || anchors.includes(step.anchor), `${route} ${step.id}`).toBe(true);
      }
    }
  });
});
