import { expect, test } from "@playwright/test";
import { startOnDay } from "./learner";

test("the audio check page works inside the demo folder", async ({ page }) => {
  await startOnDay(page, 1);
  await page.goto("settings");
  await page.getByRole("link", { name: /audio/i }).click();
  await expect(page.getByRole("heading", { name: "PyPath audio check" })).toBeVisible();
  await expect(page.locator("#env")).not.toHaveText("collecting…");
  await page.getByRole("button", { name: "Play 1-second tone" }).click();
  await expect(page.locator("#tone-result")).not.toBeEmpty();
  await page.getByRole("link", { name: /Back to PyPath/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Settings/);
});

test("a normal visit talks to this site only", async ({ page, baseURL }) => {
  const elsewhere: string[] = [];
  const errors: string[] = [];
  page.context().on("request", (request) => {
    if (!/^(blob|data):/.test(request.url()) && !request.url().startsWith(baseURL!)) elsewhere.push(request.url());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  await startOnDay(page, 4);
  await page.goto("");
  await expect(page.getByRole("heading", { name: /Day 4/ })).toBeVisible();
  await page.goto("learn/4");
  await page.getByRole("list", { name: "Lesson steps" }).getByRole("button", { name: "Make it yours" }).click();
  await expect(page.locator('[data-python-status="ready"]')).toBeVisible({ timeout: 60_000 });
  for (const address of ["practice", "reference", "settings"]) await page.goto(address);
  expect(elsewhere).toEqual([]);
  expect(errors).toEqual([]);
});
