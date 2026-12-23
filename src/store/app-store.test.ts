import { beforeEach, describe, expect, it, vi } from "vitest";
import { ONBOARDING_DRAFT_KEY } from "../lib/onboarding-draft";
import { createLearner } from "../learner/model";
import { learnerStore } from "../learner/store";
import { getUiState, resetAll, setModel } from "./app-store";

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

describe("setModel", () => {
  beforeEach(async () => {
    localStorage.clear();
    await resetAll();
  });

  it("does not light the streak when onboarding saves a profile", async () => {
    const model = createLearner(profile);
    await setModel(model);
    expect(getUiState().model?.streak.daysPracticed).toBe(0);
    expect(getUiState().model?.streak.lastPracticeDate).toBeNull();
  });

  it("does not let an older save overwrite a newer one", async () => {
    const original = learnerStore.save.bind(learnerStore);
    let releaseFirst: () => void = () => {};
    const gate = new Promise<void>((resolve) => {
      releaseFirst = resolve;
    });
    let calls = 0;
    const spy = vi.spyOn(learnerStore, "save").mockImplementation(async (model) => {
      calls += 1;
      if (calls === 1) await gate;
      return original(model);
    });
    try {
      const first = createLearner({ ...profile, name: "First" });
      const second = createLearner({ ...profile, name: "Second" });
      const pendingFirst = setModel(first);
      await vi.waitFor(() => expect(calls).toBe(1));
      const pendingSecond = setModel(second);
      releaseFirst();
      await Promise.all([pendingFirst, pendingSecond]);
      const raw = localStorage.getItem("pypath.learner.v1");
      const parsed = JSON.parse(raw ?? "{}") as {
        profile?: { name: string };
        model?: { profile?: { name: string } };
      };
      expect(parsed.model?.profile?.name ?? parsed.profile?.name).toBe("Second");
      expect(getUiState().model?.profile.name).toBe("Second");
      expect((await learnerStore.load())?.profile.name).toBe("Second");
    } finally {
      spy.mockRestore();
    }
  });

  it("caps history at 400 events when saving", async () => {
    const model = createLearner(profile);
    model.history = Array.from({ length: 450 }, (_, i) => ({
      at: "2026-01-01T00:00:00.000Z",
      type: "hint" as const,
      detail: String(i),
    }));
    await setModel(model);
    expect(getUiState().model?.history).toHaveLength(400);
    expect(getUiState().model?.history[0]?.detail).toBe("50");
  });

  it("records a quota message when progress cannot be saved", async () => {
    const spy = vi.spyOn(learnerStore, "save").mockRejectedValue(
      new Error("Storage is full. Export your progress, then free some space."),
    );
    try {
      await setModel(createLearner(profile));
      expect(getUiState().quotaError).toMatch(/Storage is full/);
      expect(getUiState().model?.profile.name).toBe("Maya");
    } finally {
      spy.mockRestore();
    }
  });

  it("reset clears the model, the store, and an onboarding draft", async () => {
    localStorage.setItem(ONBOARDING_DRAFT_KEY, "{\"step\":1}");
    await setModel(createLearner(profile));
    await resetAll();
    expect(getUiState().model).toBeNull();
    expect(getUiState().quotaError).toBeNull();
    expect(localStorage.getItem(ONBOARDING_DRAFT_KEY)).toBeNull();
    expect(await learnerStore.load()).toBeNull();
  });
});