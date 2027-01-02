import type { Page } from "@playwright/test";
import { localCalendarDay } from "../local-day";

/** Start as someone who has finished every day before `dayId`. Runs once, so a reload keeps real progress. */
export async function startOnDay(page: Page, dayId: number, settings: Record<string, unknown> = {}): Promise<void> {
  const now = new Date().toISOString();
  const today = localCalendarDay();
  const model = {
    version: 1,
    profile: {
      name: "Maya",
      dailyMinutes: 45,
      priorExperience: "none",
      interests: [],
      goal: "learn",
      a11y: { fontScale: 1, reducedMotion: true, highContrast: false, screenReaderHints: false },
    },
    concepts: {},
    history: [{ at: now, type: "onboarded", detail: "Maya" }],
    checkpoints: {},
    current: { dayId, onboardingComplete: true },
    streak: { daysPracticed: 1, lastPracticeDate: today, calendar: [today] },
    settings: { theme: "light", codeFontSize: 14, reducedMotion: true, paceMode: "calm", ...settings },
    wins: [],
    editorDrafts: {},
    projectFiles: {},
  };
  await page.addInitScript((m) => {
    if (!localStorage.getItem("pypath.learner.v1")) localStorage.setItem("pypath.learner.v1", JSON.stringify(m));
  }, model);
}
