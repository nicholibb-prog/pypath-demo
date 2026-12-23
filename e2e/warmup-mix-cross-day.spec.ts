import { localCalendarDay } from "./local-day";
import { test, expect, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const OUT = path.join("test-results", "qa", "warmup-mix-cross-day-2026-09-23.md");
const notes: string[] = [];

function baseModel(partial: Record<string, unknown>) {
  const now = new Date().toISOString();
  return {
    version: 1,
    profile: {
      name: "Maya",
      dailyMinutes: 30,
      priorExperience: "none",
      interests: [],
      goal: "Write small programs.",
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
    ...partial,
  };
}

async function seed(page: Page, model: unknown) {
  await page.addInitScript((m) => {
    localStorage.setItem("pypath.learner.v1", JSON.stringify(m));
    try {
      indexedDB.deleteDatabase("pypath");
    } catch {
      /* ignore */
    }
  }, model);
}

test("cross-day warmup mix — input.str struggle appears in Day 2 warmup", async ({ page }) => {
  const now = new Date().toISOString();
  await seed(
    page,
    baseModel({
      concepts: {
        "input.str": {
          conceptId: "input.str",
          mastery: "learning",
          evidence: { correct: 0, incorrect: 2, fromScratch: 0, withHints: 0, transferCorrect: 0 },
          lastSeenAt: now,
          nextReviewAt: now,
          intervalDays: 0,
          easiness: 2.3,
          repetitions: 0,
          fromScratchDates: [],
          misconceptions: [{ id: "input.str", confidence: 0.7, lastSeenAt: now, repaired: false }],
        },
      },
      history: [
        { at: now, type: "onboarded", detail: "Maya" },
        { at: now, type: "day-complete", dayId: 1 },
        { at: now, type: "submit", exerciseId: "d5-w1", correct: false, misconceptionIds: ["input.str"] },
      ],
      current: { dayId: 2, onboardingComplete: true },
    }),
  );

  await page.goto("/learn/2");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible({ timeout: 20000 });

  const body = await page.locator("main").innerText();
  const hasReviewLabel = /Review:/i.test(body);
  const hasInputDrill = /input type|What type does input|Always str|int if you type digits/i.test(body);
  notes.push(`Day2 warmup shows Review: label=${hasReviewLabel}`);
  notes.push(`Day2 warmup shows input.str drill content=${hasInputDrill}`);
  notes.push(`Day2 warmup snippet=${JSON.stringify(body.slice(0, 420))}`);

  await page.goto("/practice");
  await expect(page.getByRole("heading", { name: /Practice lab/i })).toBeVisible();
  const practice = await page.locator("main").innerText();
  notes.push(`Practice Lab lists input.str=${/input\.str/i.test(practice)}`);

  expect(hasReviewLabel && hasInputDrill).toBe(true);
});

test.afterAll(() => {
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(
    OUT,
    [
      "# Cross-day warmup mix — 2026-09-23",
      "",
      "Scheduler → next-day warmup content (beyond Practice Lab due-list).",
      "Seed: open `input.str` misconception; open Day 2 lesson warmup.",
      "",
      ...notes.map((n) => `- ${n}`),
      "",
    ].join("\n"),
    "utf8",
  );
});
