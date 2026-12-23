import { describe, expect, it } from "vitest";
import type { LearnerProfile } from "../interfaces/learner";
import { createLearner } from "./model";
import { normalizeLearnerModel, normalizeLearnerSettings } from "./pace";

const profile: LearnerProfile = {
  name: "Maya",
  dailyMinutes: 30,
  priorExperience: "none",
  interests: [],
  goal: "Learn Python",
  a11y: { fontScale: 1, reducedMotion: false, highContrast: false, screenReaderHints: false },
};

describe("createLearner paceMode", () => {
  it("defaults new learners to calm pace", () => {
    const model = createLearner(profile);
    expect(model.settings.paceMode).toBe("calm");
  });
});

describe("normalizeLearnerSettings", () => {
  it("fills missing paceMode as calm for older saves", () => {
    const normalized = normalizeLearnerSettings({
      theme: "system",
      codeFontSize: 14,
      reducedMotion: false,
    } as Parameters<typeof normalizeLearnerSettings>[0]);
    expect(normalized.paceMode).toBe("calm");
  });

  it("preserves an explicit push paceMode", () => {
    const normalized = normalizeLearnerSettings({
      theme: "dark",
      codeFontSize: 16,
      reducedMotion: true,
      paceMode: "push",
    });
    expect(normalized.paceMode).toBe("push");
  });
});

describe("normalizeLearnerModel", () => {
  it("normalizes settings.paceMode on a loaded model shell", () => {
    const model = createLearner(profile);
    const legacy = {
      ...model,
      settings: {
        theme: "system" as const,
        codeFontSize: 14,
        reducedMotion: false,
      },
    };
    // @ts-expect-error older saves omit paceMode
    const fixed = normalizeLearnerModel(legacy);
    expect(fixed.settings.paceMode).toBe("calm");
  });
});
