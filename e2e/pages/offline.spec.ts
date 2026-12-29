import { expect, test as base, type Page } from "@playwright/test";
import { startOnDay } from "./learner";
import { ownServer } from "./own-server";

const test = base.extend<{ site: Awaited<ReturnType<typeof ownServer>> }>({
  // eslint-disable-next-line no-empty-pattern
  site: async ({}, provide) => {
    const site = await ownServer();
    await provide(site);
    await site.remove();
  },
});

const keptPython = (page: Page) =>
  page.evaluate(async () => {
    const names = await caches.keys();
    const kept = (await Promise.all(names.map(async (n) => (await caches.open(n)).keys()))).flat();
    return kept.filter((r) => /pyodide\/(pyodide\.asm\.wasm|python_stdlib\.zip|pyodide\.mjs)/.test(r.url)).length;
  });

/** Open a lesson and wait until the copy on the device is complete, Python included. */
async function copyIsReady(page: Page): Promise<void> {
  if (!page.url().includes("/learn/")) await page.locator('main a[href*="/learn/"]').first().click();
  await page.evaluate(async () => void (await navigator.serviceWorker.ready));
  await expect.poll(() => keptPython(page), { timeout: 30_000 }).toBe(3);
}

async function writeAndSubmit(page: Page, code: string): Promise<void> {
  const editor = page.getByRole("textbox", { name: "Python editor" });
  await editor.click();
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.insertText(code);
}

async function openEditor(page: Page): Promise<void> {
  await page.getByRole("list", { name: "Lesson steps" }).getByRole("button", { name: "Make it yours" }).click();
  await expect(page.locator('[data-python-status="ready"]')).toBeVisible({ timeout: 60_000 });
}

test("after one lesson the app, any page in it, and Python open with no network", async ({ page, context, site }) => {
  await startOnDay(page, 4);
  await page.goto(site.url);
  await expect(page.getByRole("heading", { name: /Day 4/ })).toBeVisible();
  await copyIsReady(page);
  await page.close();
  await site.stop();
  await expect(fetch(site.url)).rejects.toThrow();

  const offline = await context.newPage();
  await offline.goto(`${site.url}learn/4`);
  await openEditor(offline);
  await writeAndSubmit(offline, "print('works ' + 'offline')");
  await offline.getByRole("button", { name: "Run", exact: true }).click();
  await expect(offline.getByLabel("Program output")).toHaveText(/works offline/);
  for (const [address, heading] of [["roadmap", /Roadmap|30/], ["reference", /Reference/], ["learn/19", /./]] as const) {
    await offline.goto(`${site.url}${address}`);
    await expect(offline.getByRole("heading", { level: 1 })).toHaveText(heading);
  }
});

test("the Today page downloads no Python, and a lesson does", async ({ page, site }) => {
  await startOnDay(page, 4);
  await page.goto(site.url);
  await page.evaluate(async () => void (await navigator.serviceWorker.ready));
  await page.waitForTimeout(5_000);
  expect(await keptPython(page)).toBe(0);
  await copyIsReady(page);
});

test("a new version shows on the next visit, and becomes the offline copy", async ({ page, context, site }) => {
  await startOnDay(page, 1);
  await page.goto(site.url);
  await copyIsReady(page);
  await page.close();

  site.publish("PyPath, second version");
  const second = await context.newPage();
  await second.goto(site.url);
  await expect(second).toHaveTitle("PyPath, second version");
  await expect
    .poll(() => second.evaluate(async () => Boolean((await navigator.serviceWorker.getRegistration())?.waiting)), { timeout: 20_000 })
    .toBe(true);
  await second.close();
  await site.stop();

  await expect(async () => {
    const third = await context.newPage();
    await third.goto(site.url);
    await expect(third).toHaveTitle("PyPath, second version", { timeout: 2_000 });
    await expect(third.getByRole("heading", { name: /Day 1/ })).toBeVisible({ timeout: 2_000 });
    await third.close();
  }).toPass({ timeout: 20_000 });
});

test("errors and half-finished deploys are never kept", async ({ page, context, site }) => {
  await startOnDay(page, 1);
  await page.goto(site.url);
  await copyIsReady(page);
  await page.close();

  site.publish("Half a deploy", { honest: false });
  const during = await context.newPage();
  await during.goto(site.url);
  await during.waitForTimeout(1_500);
  // The address of a file that does not exist answers with an error page. It must stay an error.
  const missing = await during.evaluate(async () => (await fetch("assets/no-such-file.js")).status);
  expect(missing).toBe(404);
  const kept = await during.evaluate(async () => {
    const all = await Promise.all((await caches.keys()).map(async (n) => (await caches.open(n)).keys()));
    return all.flat().map((r) => r.url);
  });
  expect(kept.filter((url) => url.includes("no-such-file"))).toEqual([]);
  await during.close();
  await site.stop();

  const after = await context.newPage();
  await after.goto(site.url);
  await expect(after).toHaveTitle("PyPath");
  await expect(after.getByRole("heading", { name: /Day 1/ })).toBeVisible();
});

test("from the second visit Stop ends a loop at once and input() waits in the page", async ({ page, site }) => {
  await startOnDay(page, 4);
  await page.goto(`${site.url}learn/4`);
  expect(await page.evaluate(() => crossOriginIsolated)).toBe(false);
  await copyIsReady(page);
  await page.reload();
  expect(await page.evaluate(() => crossOriginIsolated)).toBe(true);

  await openEditor(page);
  await writeAndSubmit(page, "name = input()\nprint('hi ' + name)");
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await page.getByTestId("inline-input").fill("Maya");
  await page.getByTestId("inline-input-send").click();
  await expect(page.getByLabel("Program output")).toHaveText(/hi Maya/);

  await writeAndSubmit(page, "while True:\n    pass");
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await page.getByRole("button", { name: /^Stop/ }).click();
  // Ready at once, because Python itself was interrupted and did not have to start again.
  await expect(page.locator('[data-python-status="ready"]')).toBeVisible({ timeout: 2_000 });
});

test("on a first visit a program can ask for several inputs, one after another", async ({ page, site }) => {
  await startOnDay(page, 4);
  await page.goto(`${site.url}learn/4`);
  expect(await page.evaluate(() => crossOriginIsolated)).toBe(false);
  await openEditor(page);
  await writeAndSubmit(page, "a = input()\nb = input()\nc = input()\nprint([a, b, c])");
  await page.keyboard.press("ControlOrMeta+Enter"); // The same as the Run button.
  for (const answer of ["Ada", "", "36"]) {
    await expect(page.getByTestId("inline-input")).toHaveValue("");
    await page.getByTestId("inline-input").fill(answer);
    await page.getByTestId("inline-input-send").click();
  }
  await expect(page.getByLabel("Program output")).toHaveText("['Ada', '', '36']");
  await expect(page.getByText("Traceback / details")).toHaveCount(0);
});

test("on a first visit, without any headers, learner code cannot send anything to another site", async ({ page, site }) => {
  const other = await ownServer();
  const target = `${other.url}favicon.svg`;
  const open = await fetch(target);
  expect([open.status, open.headers.get("access-control-allow-origin")], "only the page policy can stop this request").toEqual([200, "*"]);
  await startOnDay(page, 4);
  await page.goto(`${site.url}learn/4`);
  await openEditor(page);
  await writeAndSubmit(
    page,
    [
      "import js",
      "for attempt in ('fetch', 'eval'):",
      "    try:",
      `        await (js.fetch("${target}") if attempt == 'fetch' else js.eval("import('${target}')"))`,
      "        print(attempt, 'LEAK' + 'ED')",
      "    except BaseException:",
      "        print(attempt, 'BLOCK' + 'ED')",
    ].join("\n"),
  );
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(page.getByLabel("Program output")).toHaveText(/fetch BLOCKED\s+eval BLOCKED/, { timeout: 20_000 });
  await other.remove();
});
