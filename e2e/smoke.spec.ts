import { test, expect } from "@playwright/test";
import { answerPlacementProbes } from "./placement";

test("onboarding to today smoke", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Welcome to PyPath/i })).toBeVisible();
  await page.getByLabel(/What should I call you/i).fill("Maya");
  await page.getByRole("button", { name: /Next: three quick questions|Placement snapshot/i }).click();
  await answerPlacementProbes(page);
  await expect(page.getByRole("heading", { name: /30-day path/i })).toBeVisible();
  await page.getByRole("button", { name: /Start Day 1/i }).click();
  await expect(page.getByRole("heading", { name: /Day 1/i })).toBeVisible();
  await page.getByRole("link", { name: /Start today's mission|Continue/i }).click();
  await expect(page.getByText(/Warm-up/i)).toBeVisible();
});
