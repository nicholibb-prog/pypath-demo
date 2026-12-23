import { describe, expect, it } from "vitest";
import type { LearnerProfile } from "../interfaces/learner";
import { createLearner } from "../learner/model";
import { parseImportPayload } from "../learner/storage-record";
import { learnerExportJson } from "./learner-export";

const profile: LearnerProfile = {
  name: "Maya",
  dailyMinutes: 45,
  priorExperience: "none",
  interests: [],
  goal: "learn",
  a11y: { fontScale: 1, reducedMotion: false, highContrast: false, screenReaderHints: false },
};

describe("learnerExportJson", () => {
  it("writes an importable envelope from the in-memory model", () => {
    const json = learnerExportJson(createLearner(profile), "2026-10-05T00:00:00.000Z");
    const parsed = parseImportPayload(json);
    expect(parsed.profile.name).toBe("Maya");
    expect(parsed.profile.dailyMinutes).toBe(45);
    expect(json).toContain("http://127.0.0.1:4173");
  });
});
