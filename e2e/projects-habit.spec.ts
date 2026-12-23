import { test, expect } from "@playwright/test";
import { localCalendarDay } from "./local-day";

test("projects list the weekly builds and today shows a lit habit", async ({ page }) => {
  const now = new Date().toISOString();
  const day = localCalendarDay();
  const model = {
    version: 1,
    profile: {
      name: "Maya",
      dailyMinutes: 30,
      priorExperience: "none",
      interests: [],
      goal: "learn",
      a11y: { fontScale: 1, reducedMotion: false, highContrast: false, screenReaderHints: false },
    },
    concepts: {},
    history: [
      { at: now, type: "onboarded", detail: "Maya" },
      { at: now, type: "submit", correct: true },
    ],
    checkpoints: {},
    current: { dayId: 1, onboardingComplete: true },
    streak: { daysPracticed: 1, lastPracticeDate: day, calendar: [day] },
    settings: { theme: "system", codeFontSize: 14, reducedMotion: false, paceMode: "calm" },
    wins: [],
    editorDrafts: {},
    projectFiles: {},
  };
  await page.addInitScript((m) => {
    localStorage.setItem("pypath.learner.v1", JSON.stringify(m));
    try {
      indexedDB.deleteDatabase("pypath");
    } catch {
      /* ignore */
    }
  }, model);

  await page.goto("/projects");
  await expect(page.getByRole("heading", { name: "Projects", level: 1 })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Project: a tiny adventure" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Capstone BUILD: Trail Journal" })).toBeVisible();
  expect(await page.getByRole("link", { name: "Open project" }).count()).toBeGreaterThanOrEqual(4);

  await page.goto("/today");
  await expect(page.getByRole("heading", { name: /Day 1 of 30/i })).toBeVisible();
  await expect(page.getByText("Lit for today.")).toBeVisible();
  await expect(page.getByText(/1 day in a row/)).toBeVisible();
});
