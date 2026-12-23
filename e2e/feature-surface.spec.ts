import { test, expect, type Page } from "@playwright/test";
import { localCalendarDay } from "./local-day";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

/**
 * Surface gate complementary to the journey spec.
 * Proves every primary destination, lesson chrome, Pyodide-down copy,
 * and export/import still exist. Does not grade a full day.
 */
function baseModel() {
  const now = new Date().toISOString();
  return {
    version: 1,
    profile: {
      name: "Maya",
      dailyMinutes: 30,
      priorExperience: "none",
      interests: ["music"],
      goal: "Write small programs.",
      a11y: { fontScale: 1, reducedMotion: false, highContrast: false, screenReaderHints: false },
    },
    concepts: {},
    history: [{ at: now, type: "onboarded", detail: "Maya" }],
    checkpoints: {},
    current: { dayId: 1, onboardingComplete: true },
    streak: { daysPracticed: 1, lastPracticeDate: localCalendarDay(), calendar: [localCalendarDay()] },
    settings: { theme: "system", codeFontSize: 14, reducedMotion: false, paceMode: "calm" },
    wins: [],
    editorDrafts: {},
    projectFiles: {},
  };
}

async function seed(page: Page, blockWorker: boolean) {
  await page.addInitScript(
    ({ model, blockWorker: block }) => {
      localStorage.setItem("pypath.learner.v1", JSON.stringify(model));
      try {
        indexedDB.deleteDatabase("pypath");
      } catch {
        /* ignore */
      }
      if (block) {
        window.Worker = function WorkerBlocked() {
          throw new Error("blocked");
        } as unknown as typeof Worker;
      }
    },
    { model: baseModel(), blockWorker },
  );
}

test("incomplete onboarding still gates the studio", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Welcome to PyPath" })).toBeVisible();
  await expect(page.getByLabel(/What should I call you/i)).toBeVisible();
});

test("every primary surface and lesson chrome still renders", async ({ page }) => {
  await seed(page, true);
  await page.goto("/today");
  const nav = page.getByRole("navigation", { name: "Primary" });

  await expect(page.getByRole("heading", { name: /Day 1 of 30/ })).toBeVisible();
  await expect(page.getByRole("link", { name: "Start today's mission" })).toBeVisible();
  await expect(page.getByText("day in a row")).toBeVisible();
  await expect(page.getByText(/in a row · Lv/)).toBeVisible();
  await expect(page.locator("a.skip-link")).toHaveText("Skip to content");

  await nav.getByRole("link", { name: "Roadmap" }).click();
  await expect(page.getByRole("heading", { name: "30-day roadmap" })).toBeVisible();
  for (const week of [1, 2, 3, 4]) {
    await expect(page.getByRole("heading", { name: `Week ${week}`, exact: true })).toBeVisible();
  }
  await expect(page.getByText("Day 30").first()).toBeVisible();

  await nav.getByRole("link", { name: "Practice" }).click();
  await expect(page.getByRole("heading", { name: "Practice lab" })).toBeVisible();
  await expect(page.getByRole("checkbox", { name: "Weak spots only" })).toBeVisible();

  await nav.getByRole("link", { name: "Projects" }).click();
  await expect(page.getByRole("heading", { name: "Projects", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Project: a tiny adventure" })).toBeVisible();
  await expect(page.getByRole("heading", { name: /Capstone PLAN/ })).toBeVisible();
  await expect(page.getByRole("link", { name: "Open project" })).toHaveCount(7);

  await nav.getByRole("link", { name: "Progress" }).click();
  await expect(page.getByRole("heading", { name: "Progress", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Checkpoints" })).toBeVisible();
  // Checkpoint titles also appear in sr-only link text ("Open Day 7: Week 1 tools").
  // Match the visible card title, not the screen-reader duplicate.
  for (const title of ["Week 1 tools", "Lists, loops, dicts", "Functions, files, debug", "Trail Journal finale"]) {
    await expect(page.locator("p.font-medium").filter({ hasText: new RegExp(`^${title}$`) })).toBeVisible();
  }
  await expect(page.getByRole("list", { name: "Practice calendar" })).toBeVisible();

  await nav.getByRole("link", { name: "Reference" }).click();
  await expect(page.getByRole("heading", { name: "Reference", exact: true })).toBeVisible();
  await page.getByLabel("Search").fill("print(");
  await expect(page.getByRole("heading", { name: "print()", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "json", exact: true })).toHaveCount(0);

  await nav.getByRole("link", { name: "Settings" }).click();
  await expect(page.getByRole("heading", { name: "Settings" })).toBeVisible();
  await expect(page.getByLabel("Theme")).toBeVisible();
  await expect(page.getByRole("button", { name: "Export JSON" })).toBeVisible();
  await expect(page.getByText("Import JSON")).toBeVisible();
  await expect(page.getByRole("button", { name: "Reset all progress" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Turn on a browser reminder" })).toBeVisible();

  await page.goto("/learn/1");
  await expect(page.getByRole("heading", { name: "The computer talks back" })).toBeVisible();
  for (const step of ["Review", "Learn", "See it", "Try", "Make it yours", "Recap"]) {
    await expect(page.getByRole("button", { name: step, exact: true })).toBeVisible();
  }
  await expect(page.getByRole("heading", { name: "Have you seen this?" })).toBeVisible();
  await expect(page.getByRole("radio", { name: "It shows Hi on the screen." })).toBeVisible();
  await expect(page.getByRole("button", { name: "I'm stuck" })).toBeVisible();

  await page.getByRole("button", { name: "Learn", exact: true }).click();
  await expect(page.getByText("Analogy", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "See it", exact: true }).click();
  await expect(page.getByText("Predict what the example does. Run stays locked until you choose.")).toBeVisible();

  await page.getByRole("button", { name: "Try", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Finish the greeting" })).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Python editor" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Submit" })).toBeVisible();

  await page.getByRole("button", { name: "Make it yours", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Make it yours", exact: true })).toBeVisible();

  await page.getByRole("list", { name: "Lesson steps" }).getByRole("button", { name: "Recap", exact: true }).click();
  // Completion drills do not run Python. The blocked-worker copy is on the recap fix-bug.
  const quotes = page.locator("div.grid").filter({ has: page.getByRole("heading", { level: 3, name: "Fix the quotes" }) }).last();
  await expect(quotes.getByText("Run is unavailable in this browser.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Mark day complete" })).toBeVisible();
});

async function storedLearner(page: Page): Promise<{ name: string; theme: string }> {
  return page.evaluate(() => {
    const raw = localStorage.getItem("pypath.learner.v1");
    if (!raw) return { name: "", theme: "" };
    const parsed = JSON.parse(raw) as {
      kind?: string;
      model?: { profile?: { name?: string }; settings?: { theme?: string } };
      profile?: { name?: string };
      settings?: { theme?: string };
    };
    const model = parsed.kind === "pypath-storage" ? parsed.model : parsed;
    return { name: model?.profile?.name ?? "", theme: model?.settings?.theme ?? "" };
  });
}

test("export, import, and reset confirm still round-trip progress", async ({ page }) => {
  await seed(page, true);
  await page.goto("/settings");
  await page.getByLabel("Theme").selectOption("dark");
  await expect.poll(async () => (await storedLearner(page)).theme).toBe("dark");

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export JSON" }).click();
  const download = await downloadPromise;
  const exportedPath = path.join(os.tmpdir(), "pypath-learner-export.json");
  await download.saveAs(exportedPath);
  const exported = JSON.parse(fs.readFileSync(exportedPath, "utf8")) as {
    pypath: number;
    canonicalOrigin: string;
    model: { profile: { name: string }; settings: { theme: string } };
  };
  expect(exported.pypath).toBe(1);
  expect(exported.canonicalOrigin).toBe("http://127.0.0.1:4173");
  expect(exported.model.profile.name).toBe("Maya");
  expect(exported.model.settings.theme).toBe("dark");

  exported.model.profile.name = "Ada";
  const importPath = path.join(os.tmpdir(), "pypath-learner-import.json");
  fs.writeFileSync(importPath, JSON.stringify(exported));
  page.once("dialog", (dialog) => {
    expect(dialog.message()).toContain("Replace progress on this device with this file?");
    void dialog.accept();
  });
  await page.locator('input[type="file"]').setInputFiles(importPath);
  await expect(page.getByText("Imported. The progress that was on this device is saved as a backup.")).toBeVisible();
  await expect.poll(async () => (await storedLearner(page)).name).toBe("Ada");

  page.once("dialog", (dialog) => {
    expect(dialog.message()).toContain("Reset all progress on this device?");
    void dialog.dismiss();
  });
  await page.getByRole("button", { name: "Reset all progress" }).click();
  await expect(page.getByRole("heading", { name: "Settings" })).toBeVisible();
  await expect.poll(async () => (await storedLearner(page)).name).toBe("Ada");
});
