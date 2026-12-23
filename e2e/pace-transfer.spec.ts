import { test, expect, type Page } from "@playwright/test";
import { answerPlacementProbes } from "./placement";
import { clickShowMe } from "./show-me";

async function clearLearner(page: Page) {
  await page.addInitScript(() => {
    try {
      localStorage.clear();
      indexedDB.deleteDatabase("pypath");
    } catch {
      /* ignore */
    }
  });
}

async function onboardToPath(page: Page, name: string) {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Welcome to PyPath/i })).toBeVisible();
  await page.getByLabel(/What should I call you/i).fill(name);
  await page.getByRole("button", { name: /Next: three quick questions|Placement snapshot/i }).click();
  await answerPlacementProbes(page);
  await expect(page.getByRole("heading", { name: /30-day path/i })).toBeVisible();
}

async function openTryStep(page: Page) {
  await page.getByRole("button", { name: /Start Day 1/i }).click();
  await expect(page.getByRole("heading", { name: /Day 1/i })).toBeVisible();
  await page.getByRole("link", { name: /Start today's mission|Continue/i }).click();
  await expect(page.getByText(/Warm-up/i)).toBeVisible();
  // Jump to Try via step nav if present
  const tryTab = page.getByRole("button", { name: /^try$/i });
  if (await tryTab.isVisible()) {
    await tryTab.click();
  } else {
    // fall through learn/see quickly
    for (const label of [/Teach me|Continue|See it|Try it/i]) {
      const btn = page.getByRole("button", { name: label }).first();
      if (await btn.isVisible().catch(() => false)) await btn.click();
    }
  }
  await expect(page.getByText(/Challenge\s+1\s+of\s+\d+/i)).toBeVisible({ timeout: 15000 });
}

test("Calm core Try omits Day 1 transfer; Push keeps it", async ({ page }) => {
  test.setTimeout(180_000);
  await clearLearner(page);
  await onboardToPath(page, "CalmMaya");
  // default Calm — leave radios alone
  await openTryStep(page);
  await expect(page.getByText(/Challenge\s+1\s+of\s+3/i)).toBeVisible();
  await expect(page.getByText(/Transfer: a different message/i)).toHaveCount(0);

  // Restart with Push
  await clearLearner(page);
  await page.goto("/");
  await onboardToPath(page, "PushDev");
  await page.getByRole("radio", { name: /Push/i }).check();
  await openTryStep(page);
  await expect(page.getByText(/Challenge\s+1\s+of\s+4/i)).toBeVisible();
  // transfer is last in authored try — pass each core challenge, then advance
  for (let i = 0; i < 3; i += 1) {
    const next = page.getByRole("button", { name: /Next challenge/i }).first();
    if (!(await next.isVisible())) break;
    if (!(await next.isEnabled())) {
      await clickShowMe(page);
      await expect(page.getByText(/The answer is in the editor|The right answer is filled in/i)).toBeVisible();
      await page.getByTestId("submit-exercise").click();
      await expect(next).toBeEnabled({ timeout: 120_000 });
    }
    await next.click();
  }
  await expect(page.getByText(/Transfer: a different message/i)).toBeVisible();
});
