import { localCalendarDay } from "./local-day";
import { test, expect } from "@playwright/test";

test.describe("inline input() widget", () => {
  test("shows output-panel prompt and accepts a line", async ({ page }) => {
    test.setTimeout(180_000);
    const now = new Date().toISOString();
    const model = {
      version: 1,
      profile: {
        name: "InputTester",
        dailyMinutes: 45,
        priorExperience: "none",
        interests: [],
        goal: "test",
        a11y: { fontScale: 1, reducedMotion: false, highContrast: false, screenReaderHints: false },
      },
      concepts: {},
      history: [{ at: now, type: "onboarded", detail: "InputTester" }],
      checkpoints: {},
      current: {
        dayId: 4,
        onboardingComplete: true,
        lesson: {
          dayId: 4,
          step: "make",
          completedExerciseIds: [],
          drafts: {
            "4:d4-make": "name = input()\nprint('Hi', name)",
          },
          answers: {},
          tutorLog: [],
          startedAt: now,
          lastActiveAt: now,
          minutesSpent: 1,
          warmupDone: true,
          predictedExampleIds: [],
        },
      },
      streak: { daysPracticed: 1, lastPracticeDate: localCalendarDay(), calendar: [localCalendarDay()] },
      settings: { theme: "system", codeFontSize: 14, reducedMotion: false },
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

    await page.goto("/learn/4");
    await expect(page.getByRole("heading", { name: /keyboard/i })).toBeVisible({ timeout: 30000 });
    await page.getByRole("button", { name: /^Make it yours$/i }).click();
    await expect(page.getByRole("heading", { name: /Your two numbers/i })).toBeVisible();

    const runBtn = page.getByRole("button", { name: /^Run$/i });
    await expect(runBtn).toBeEnabled({ timeout: 120000 });
    await expect(page.getByText(/Python is loading/i)).toHaveCount(0, { timeout: 120000 });

    const queued = page.getByLabel(/Queued inputs/i);
    if (await queued.count()) await queued.fill("");

    await runBtn.click();

    const prompt = page.getByTestId("inline-input");
    await expect(prompt).toBeVisible({ timeout: 120000 });
    await prompt.fill("Maya");
    await page.getByTestId("inline-input-send").click();

    // Prefer stdout text — Output card also contains labels/forms so /^Output$/ is too strict.
    await expect(page.getByText(/Hi Maya/i)).toBeVisible({ timeout: 60000 });
  });
});
