import type { Page } from "@playwright/test";

/**
 * Answer the three onboarding probes by their labels.
 * `getByRole("button").first()` races: after the first answer the Back control can be the first button.
 */
export async function answerPlacementProbes(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Hi", exact: true }).click();
  await page.getByRole("button", { name: "4", exact: true }).click();
  await page.getByRole("button", { name: "True", exact: true }).click();
}
