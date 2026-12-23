import { describe, expect, it } from "vitest";
import { ONBOARDING_DRAFT_KEY, parseOnboardingDraft, serializeOnboardingDraft, type OnboardingDraft } from "./onboarding-draft";

const draft: OnboardingDraft = {
  step: 2,
  name: "Maya",
  prior: "none",
  interests: ["games"],
  goal: "Write small Python programs from a blank editor.",
  minutes: 30,
  paceMode: "calm",
  fontScale: 1.15,
  reduced: true,
  highContrast: false,
  sr: false,
  answers: ["b", "a"],
};

describe("onboarding draft", () => {
  it("round-trips the current step and earlier answers without completing onboarding", () => {
    const raw = serializeOnboardingDraft(draft);
    expect(ONBOARDING_DRAFT_KEY).toBe("pypath.onboarding.draft.v1");
    expect(raw).not.toMatch(/onboardingComplete/);
    expect(parseOnboardingDraft(raw)).toEqual(draft);
  });

  it("drops a draft that claims onboarding is already complete", () => {
    const stuffed = JSON.stringify({ ...draft, onboardingComplete: true, streakLit: true });
    const parsed = parseOnboardingDraft(stuffed);
    expect(parsed?.step).toBe(2);
    expect(parsed).not.toHaveProperty("onboardingComplete");
    expect(JSON.stringify(parsed)).not.toMatch(/streak/);
  });

  it("rejects garbage instead of jumping to the end", () => {
    expect(parseOnboardingDraft(null)).toBeNull();
    expect(parseOnboardingDraft("{")).toBeNull();
    expect(parseOnboardingDraft(JSON.stringify({ ...draft, step: 9 }))).toBeNull();
    expect(parseOnboardingDraft(JSON.stringify({ ...draft, answers: "b" }))).toBeNull();
  });
});
