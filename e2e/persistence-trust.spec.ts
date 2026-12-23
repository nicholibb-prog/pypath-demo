import { expect, test, type Page } from "@playwright/test";
import fs from "node:fs/promises";

const MARKER = "MARKER-WIN";

function learner(win: string) {
  const now = "2026-10-05T12:00:00.000Z";
  return {
    version: 1,
    profile: {
      name: "Maya",
      dailyMinutes: 45,
      priorExperience: "none",
      interests: ["games"],
      goal: "automate chores",
      a11y: { fontScale: 1, reducedMotion: false, highContrast: false, screenReaderHints: false },
    },
    concepts: {},
    history: [{ at: now, type: "onboarded", detail: "Maya" }],
    checkpoints: {},
    current: { dayId: 1, onboardingComplete: true },
    streak: { daysPracticed: 1, lastPracticeDate: "2026-10-05", calendar: ["2026-10-05"] },
    settings: { theme: "system", codeFontSize: 14, reducedMotion: false, paceMode: "calm" },
    wins: [{ at: now, text: win }],
    editorDrafts: {},
    projectFiles: {},
  };
}

async function seed(page: Page, win = MARKER) {
  await page.evaluate((model) => {
    localStorage.setItem("pypath.learner.v1", JSON.stringify(model));
  }, learner(win));
  await page.goto("/today");
  await expect(page.getByRole("heading", { name: /Day 1 of 30/i })).toBeVisible();
  await expect(page.getByText(win)).toBeVisible();
}

/** Keep a pagehide save from putting the in-memory learner back over a corrupt mirror. */
async function corruptLocalMirror(page: Page) {
  await page.evaluate(() => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key: string, value: string) {
      if (key === "pypath.learner.v1") {
        write.call(this, key, "{");
        return;
      }
      write.call(this, key, value);
    };
    localStorage.setItem("pypath.learner.v1", "{");
  });
  await page.goto("/today?mirror=corrupt");
}

test("progress stays on http://127.0.0.1:4173 and survives a corrupt mirror", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("origin-warning")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: /Welcome to PyPath/i })).toBeVisible();

  await seed(page);
  await expect(page.getByTestId("origin-warning")).toHaveCount(0);
  await expect(page.getByTestId("storage-notice")).toHaveCount(0);
  await expect(page.getByText(/Curious about games/i)).toBeVisible();

  await corruptLocalMirror(page);
  await expect(page.getByText(MARKER)).toBeVisible();
  await expect(page.getByTestId("storage-notice")).toContainText(/other copy/i);
  await expect(page.getByTestId("origin-warning")).toHaveCount(0);

  await page.goto("/settings");
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export JSON" }).click();
  const download = await downloadPromise;
  const exportedPath = await download.path();
  expect(exportedPath).toBeTruthy();
  const exported = JSON.parse(await fs.readFile(exportedPath as string, "utf8")) as {
    pypath: number;
    canonicalOrigin: string;
    model: { wins: { text: string }[]; profile: { name: string } };
  };
  expect(exported.pypath).toBe(1);
  expect(exported.canonicalOrigin).toBe("http://127.0.0.1:4173");
  expect(exported.model.profile.name).toBe("Maya");
  expect(exported.model.wins[0]?.text).toBe(MARKER);

  const firstWin = exported.model.wins[0];
  expect(firstWin).toBeTruthy();
  exported.model.wins[0] = { ...firstWin, text: "MARKER-IMPORTED" };
  const importPath = `${exportedPath}-import.json`;
  await fs.writeFile(importPath, JSON.stringify(exported));
  page.once("dialog", (dialog) => void dialog.accept());
  await page.locator('input[type="file"]').setInputFiles(importPath);
  await expect(page.getByText(/saved as a backup/i)).toBeVisible();
  await page.goto("/today");
  await expect(page.getByText("MARKER-IMPORTED")).toBeVisible();

  await page.goto("/settings");
  page.once("dialog", (dialog) => void dialog.accept());
  await page.getByRole("button", { name: "Restore backup" }).click();
  await expect(page.getByText(/Restored the backup/i)).toBeVisible();
  await page.goto("/today");
  await expect(page.getByText(MARKER)).toBeVisible();

  await page.goto("/settings");
  page.once("dialog", (dialog) => void dialog.accept());
  await page.getByRole("button", { name: /Reset all progress/i }).click();
  await expect(page.getByRole("heading", { name: /Welcome to PyPath/i })).toBeVisible();
  await expect(page.getByRole("button", { name: "Restore backup" })).toBeVisible();
  await expect(page.getByTestId("origin-warning")).toHaveCount(0);
});
