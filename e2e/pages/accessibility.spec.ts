import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { expect, test, type Page } from "@playwright/test";
import { startOnDay } from "./learner";

test.use({ serviceWorkers: "block" });

const AXE = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const PAGES = ["today", "roadmap", "practice", "projects", "progress", "reference", "settings"];
const STEPS = ["Review", "Learn", "See it", "Try", "Make it yours", "Recap"];

interface AxeResult {
  violations: { id: string; impact: string | null; help: string; nodes: { target: string[]; failureSummary?: string }[] }[];
}

/** Runs axe and lists serious and critical problems, each with the first place it was found. */
async function problems(page: Page, where: string): Promise<string[]> {
  // evaluate() is not subject to the page's policy, a script tag would be.
  await page.evaluate(AXE);
  const result = await page.evaluate(() => (window as unknown as { axe: { run(): Promise<AxeResult> } }).axe.run());
  return result.violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => `${where}: ${v.id} (${v.nodes.length}x) ${v.help} -> ${v.nodes[0]?.target.join(" ")} ${v.nodes[0]?.failureSummary?.replace(/\s+/g, " ") ?? ""}`);
}

async function sideways(page: Page, where: string): Promise<string[]> {
  return page.evaluate((place) => {
    const limit = document.documentElement.clientWidth;
    if (document.documentElement.scrollWidth <= limit) return [];
    const wide = [...document.querySelectorAll("main *")].filter((el) => el.getBoundingClientRect().right > limit + 1);
    return [`${place}: ${document.documentElement.scrollWidth}px wide, starting at ${wide[0]?.outerHTML.slice(0, 120)}`];
  }, where);
}

/** Every main page and every step of a lesson, one after the other. */
async function visitAll(page: Page, check: (page: Page, where: string) => Promise<string[]>): Promise<string[]> {
  const found: string[] = [];
  for (const address of PAGES) {
    await page.goto(address);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    found.push(...(await check(page, address)));
  }
  await page.goto("learn/14");
  for (const step of STEPS) {
    await page.getByRole("list", { name: "Lesson steps" }).getByRole("button", { name: step }).click();
    await expect(page.getByText("Loading editor…")).toHaveCount(0);
    for (const details of await page.locator("main details").all()) await details.evaluate((el: HTMLDetailsElement) => (el.open = true));
    // A wrong answer and a hint bring up the coloured panels.
    const hint = page.getByRole("button", { name: /^Hint 0/ }).first();
    if (await hint.isVisible()) {
      await hint.click();
      await page.getByTestId("submit-exercise").first().click();
    }
    found.push(...(await check(page, `lesson, ${step}`)));
  }
  return found;
}

for (const theme of ["light", "dark"]) {
  test(`no serious axe problem on any main page, ${theme}`, async ({ page }) => {
    await page.goto("onboarding");
    await expect(page.getByRole("heading").first()).toBeVisible();
    const found = await problems(page, "onboarding");
    await startOnDay(page, 14, { theme });
    found.push(...(await visitAll(page, problems)));
    expect(found, found.join("\n")).toEqual([]);
  });
}

test("nothing scrolls sideways at 320 px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("onboarding");
  const found = await sideways(page, "onboarding");
  await startOnDay(page, 14);
  found.push(...(await visitAll(page, sideways)));
  expect(found, found.join("\n")).toEqual([]);
});
