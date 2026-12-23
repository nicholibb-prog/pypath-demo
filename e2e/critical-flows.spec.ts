import fs from "node:fs";
import { expect, test, type Page } from "@playwright/test";

function learner(partial: Record<string, unknown> = {}) {
  const now = new Date().toISOString();
  return {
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
    streak: { daysPracticed: 0, lastPracticeDate: null, calendar: [] },
    settings: { theme: "system", codeFontSize: 14, reducedMotion: false, paceMode: "calm" },
    wins: [],
    editorDrafts: {},
    projectFiles: {},
    ...partial,
  };
}

async function seed(page: Page, model: ReturnType<typeof learner>) {
  await page.addInitScript((m) => {
    localStorage.setItem("pypath.learner.v1", JSON.stringify(m));
    try {
      indexedDB.deleteDatabase("pypath");
    } catch {
      /* ignore */
    }
  }, model);
}

test("an unknown route sends a new learner to onboarding", async ({ page }) => {
  await page.goto("/no-such-page");
  await expect(page.getByRole("heading", { name: /Welcome to PyPath/i })).toBeVisible();
  await expect(page).toHaveURL(/\/onboarding/);
});

test("a stale day pointer still opens the next unfinished day", async ({ page }) => {
  const now = new Date().toISOString();
  await seed(
    page,
    learner({
      current: { dayId: 1, onboardingComplete: true },
      history: [
        { at: now, type: "onboarded", detail: "Maya" },
        { at: now, type: "day-complete", dayId: 1 },
        { at: now, type: "day-complete", dayId: 2 },
        { at: now, type: "day-complete", dayId: 3 },
      ],
    }),
  );
  await page.goto("/today");
  await expect(page.getByRole("heading", { name: /Day 4 of 30/i })).toBeVisible();
  await page.goto("/missing");
  await expect(page.getByRole("heading", { name: /Day 4 of 30/i })).toBeVisible();
});

test("progress lists unstarted checkpoints and opens day 7", async ({ page }) => {
  await seed(page, learner());
  await page.goto("/progress");
  await expect(page.getByRole("heading", { name: /^Progress$/ })).toBeVisible();
  await expect(page.getByText("Not yet", { exact: true })).toHaveCount(4);
  await page.getByRole("link", { name: /Open Day 7/i }).click();
  await expect(page).toHaveURL(/\/learn\/7$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("settings export downloads the saved learner", async ({ page }) => {
  await seed(page, learner());
  await page.goto("/settings");
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: /Export JSON/i }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("pypath-learner.json");
  const saved = await download.path();
  expect(saved).toBeTruthy();
  const json = JSON.parse(fs.readFileSync(saved!, "utf8")) as {
    profile?: { name?: string };
    model?: { profile?: { name?: string } };
  };
  expect(json.model?.profile?.name ?? json.profile?.name).toBe("Maya");
});

test("practice rejects an empty multiple choice, then a correct one advances", async ({ page }) => {
  await seed(page, learner());
  await page.goto("/practice");
  await expect(page.getByRole("heading", { name: /Practice lab/i })).toBeVisible();

  for (let i = 0; i < 12; i += 1) {
    if (await page.getByRole("heading", { name: /Equals which/i }).count()) break;
    await page.getByRole("button", { name: /^Next drill$/i }).last().click();
  }
  await expect(page.getByRole("heading", { name: /Equals which/i })).toBeVisible();

  await page.getByRole("button", { name: /^Submit$/i }).click();
  await expect(page.getByText(/Pick an answer first/i)).toBeVisible();

  await page.getByText("Stores 3 into n").click();
  await page.getByRole("button", { name: /^Submit$/i }).click();
  await expect(page.getByText(/Not yet/i).first()).toBeVisible();

  await page.getByText("Compares values").click();
  await page.getByRole("button", { name: /^Submit$/i }).click();
  await expect(page.getByText(/Nice work\.|That matches the idea/i).first()).toBeVisible();
  await expect
    .poll(async () =>
      page.evaluate(() => {
        const raw = localStorage.getItem("pypath.learner.v1");
        if (!raw) return 0;
        const parsed = JSON.parse(raw) as {
          streak?: { daysPracticed?: number };
          model?: { streak?: { daysPracticed?: number } };
        };
        return parsed.model?.streak?.daysPracticed ?? parsed.streak?.daysPracticed ?? 0;
      }),
    )
    .toBeGreaterThan(0);
  await page.getByTestId("submit-exercise").click();
  await expect(page.getByRole("heading", { name: /Equals which/i })).toHaveCount(0);
});

test("projects and reference search open a taught day", async ({ page }) => {
  await seed(page, learner());
  await page.goto("/projects");
  await expect(page.getByRole("heading", { name: /^Projects$/ })).toBeVisible();
  await page.getByRole("link", { name: /Open project/i }).first().click();
  await expect(page).toHaveURL(/\/learn\/\d+/);

  await page.goto("/reference");
  await page.getByLabel(/^Search$/i).fill("zzzz-not-a-concept");
  await expect(page.getByRole("heading", { level: 2 })).toHaveCount(0);
  await page.getByLabel(/^Search$/i).fill("print");
  const taught = page.getByRole("link", { name: /Taught on day/i }).first();
  await expect(taught).toBeVisible();
  await taught.click();
  await expect(page).toHaveURL(/\/learn\/\d+/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});
