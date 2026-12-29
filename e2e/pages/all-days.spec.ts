import { expect, test, type Locator, type Page } from "@playwright/test";
import { startOnDay } from "./learner";

/**
 * Every day, start to finish, on the build that the public demo uses: each
 * exercise is solved with its own "Show me" answer, checked by real Python,
 * and the day is then marked complete.
 */
test.use({ serviceWorkers: "block" });

async function solve(exercise: Locator): Promise<void> {
  const id = await exercise.getAttribute("data-exercise");
  await exercise.getByRole("button", { name: "Show me" }).click();
  // Before Python is ready the check is queued and runs by itself.
  await exercise.getByTestId("submit-exercise").click();
  await expect(exercise.getByText(/^\+\d+ XP$/), `${id} should pass with its own answer`).toBeVisible({ timeout: 60_000 });
}

async function solveAll(page: Page): Promise<number> {
  const exercises = page.locator("[data-exercise]");
  const total = await exercises.count();
  for (let i = 0; i < total; i += 1) await solve(exercises.nth(i));
  return total;
}

async function solveOneByOne(page: Page, leaveWith: RegExp): Promise<number> {
  let solved = 0;
  for (;;) {
    const exercise = page.locator("[data-exercise]").first();
    const id = await exercise.getAttribute("data-exercise");
    await solve(exercise);
    solved += 1;
    const next = exercise.getByTestId("submit-exercise");
    const last = leaveWith.test((await next.textContent()) ?? "");
    await next.click();
    if (last) return solved;
    await expect(page.locator(`[data-exercise="${id}"]`)).toHaveCount(0);
  }
}

for (let day = 1; day <= 30; day += 1) {
  test(`day ${day} can be finished`, async ({ page }) => {
    await startOnDay(page, day);
    await page.goto(`learn/${day}`);
    const step = (name: string) => page.getByRole("list", { name: "Lesson steps" }).getByRole("button", { name });

    let solved = await solveOneByOne(page, /Teach me today/);
    await page.getByRole("button", { name: "Continue to See" }).click();
    solved += await solveAll(page);
    await page.getByRole("button", { name: "Continue to Try" }).click();
    solved += await solveOneByOne(page, /Make it yours/);
    solved += await solveOneByOne(page, /Recap/);
    await expect(step("Recap")).toHaveAttribute("aria-current", "step");
    for (const stretch of await page.locator("details:has([data-exercise])").all()) {
      await stretch.evaluate((el: HTMLDetailsElement) => (el.open = true));
    }
    solved += await solveAll(page);
    expect(solved).toBeGreaterThan(9);

    await page.getByRole("button", { name: "Mark day complete" }).click();
    await expect(page.getByText("Day done")).toBeVisible();
    if (day < 30) await expect(page.getByText(`Day ${day + 1}:`)).toBeVisible();
  });
}
