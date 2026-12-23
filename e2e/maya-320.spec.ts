import { localCalendarDay } from "./local-day";
import { test, expect } from "@playwright/test";

test.describe("Maya phone-narrow 320px", () => {
  test.use({ viewport: { width: 320, height: 720 } });

  test("today + lesson shell fit without horizontal page scroll", async ({ page }) => {
    const now = new Date().toISOString();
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
      history: [{ at: now, type: "onboarded", detail: "Maya" }],
      checkpoints: {},
      current: { dayId: 1, onboardingComplete: true },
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

    await page.goto("/today");
    await expect(page.getByRole("heading", { name: /Day 1/i })).toBeVisible();

    const scrollToday = await page.evaluate(() => ({
      doc: document.documentElement.scrollWidth,
      win: window.innerWidth,
    }));
    expect(scrollToday.doc, `today scrollWidth ${scrollToday.doc} > innerWidth ${scrollToday.win}`).toBeLessThanOrEqual(scrollToday.win + 1);

    // All primary destinations reachable on the mobile bar (not only first five)
    const mobileNav = page.getByRole("navigation", { name: /Primary mobile/i });
    await expect(mobileNav.getByRole("link", { name: /^Reference$/i })).toBeVisible();
    await expect(mobileNav.getByRole("link", { name: /^Settings$/i })).toBeVisible();

    await page.goto("/learn/1");
    await expect(page.getByRole("heading", { name: /computer talks back/i })).toBeVisible({ timeout: 15000 });
    await expect(page.getByLabel(/Lesson steps/i)).toBeVisible();

    const scrollLesson = await page.evaluate(() => ({
      doc: document.documentElement.scrollWidth,
      win: window.innerWidth,
    }));
    expect(scrollLesson.doc, `lesson scrollWidth ${scrollLesson.doc} > innerWidth ${scrollLesson.win}`).toBeLessThanOrEqual(scrollLesson.win + 1);
  });
});
