import { expect, test, type Page } from "@playwright/test";
import { startOnDay } from "./learner";

/** The first visit has no shared memory, the second one has it. Python waits for an answer in a different way in each. */
async function openEditor(page: Page) {
  await page.getByRole("list", { name: "Lesson steps" }).getByRole("button", { name: "Make it yours" }).click();
  await expect(page.locator('[data-python-status="ready"]')).toBeVisible({ timeout: 60_000 });
}

test("an endless loop after input() stops after the normal limit, and a new Run asks again", async ({ page }) => {
  await startOnDay(page, 4);
  await page.goto("learn/4");
  const run = page.getByRole("button", { name: "Run", exact: true });
  const stop = page.getByRole("button", { name: /^Stop/ });
  const question = page.getByTestId("inline-input");
  const output = page.getByLabel("Program output");
  const write = async (code: string) => {
    await page.getByRole("textbox", { name: "Python editor" }).click();
    await page.keyboard.press("ControlOrMeta+A");
    await page.keyboard.insertText(code);
  };

  for (const isolated of [false, true]) {
    await openEditor(page);
    expect(await page.evaluate(() => crossOriginIsolated)).toBe(isolated);

    await write("name = input()\nprint('Hi', name)");
    for (const name of ["Ada", "Grace"]) {
      await run.click();
      await question.fill(name);
      await question.press("Enter");
      await expect(output).toContainText(`Hi ${name}`);
      await expect(run).toBeEnabled();
    }

    await write("name = input()\nwhile True:\n    pass");
    await expect(stop).toBeDisabled();
    await expect(stop).toHaveCSS("opacity", "0.5");
    await run.click();
    await expect(question).toBeVisible();
    await expect(stop).toHaveCSS("opacity", "1");
    // Thinking about the answer takes longer than the limit.
    await page.waitForTimeout(6_000);
    await question.fill("Ada");
    await question.press("Enter");
    await expect(page.getByText("Stopped after 5 seconds. Infinite loop? Check your while condition on line 2.").first()).toBeVisible({ timeout: 9_000 });
    await expect(run).toBeEnabled({ timeout: 30_000 });

    await write("print('still works')");
    await run.click();
    await expect(output).toContainText("still works");
    if (!isolated) await page.reload();
  }
});
