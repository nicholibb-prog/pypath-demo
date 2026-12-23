import { expect, type Locator, type Page } from "@playwright/test";

type Scope = Page | Locator;

/**
 * Calm offers Show me immediately. Push keeps it closed until two hints are
 * open, and the button points at that sentence via aria-describedby.
 * A disabled Show me with no such sentence is a product bug, not a wait.
 */
export async function clickShowMe(scope: Scope): Promise<void> {
  const show = scope.getByRole("button", { name: /^Show me$/i }).first();
  await expect(show).toBeVisible();
  for (let i = 0; i < 3 && (await show.isDisabled()); i += 1) {
    await expect(scope.getByText(/Show me stays closed until two hints are open/i).first()).toBeVisible();
    const hint = scope.getByRole("button", { name: /^Hint /i }).first();
    await expect(hint).toBeEnabled();
    await hint.click();
  }
  await expect(show).toBeEnabled();
  await show.click();
}
