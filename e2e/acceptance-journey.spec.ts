import fs from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { PYTHON_READY_TIMEOUT_MS, waitForPythonStatus } from "./python-ready";
import { clickShowMe } from "./show-me";

/**
 * Integration gate: one learner moving day 1 → a later day, every exercise kind,
 * a real export/import, and the Pyodide-down path. Other specs cover personas,
 * pace, and security; this file stitches the gaps those specs leave.
 */

function learner(name = "Maya") {
  const now = new Date().toISOString();
  return {
    version: 1,
    profile: {
      name,
      dailyMinutes: 30,
      priorExperience: "none",
      interests: [] as string[],
      goal: "learn",
      a11y: { fontScale: 1, reducedMotion: false, highContrast: false, screenReaderHints: false },
    },
    concepts: {},
    history: [{ at: now, type: "onboarded", detail: name }] as { at: string; type: string; detail?: string; dayId?: number }[],
    checkpoints: {},
    current: { dayId: 1, onboardingComplete: true, lesson: undefined as LessonSeed | undefined },
    streak: { daysPracticed: 0, lastPracticeDate: null as string | null, calendar: [] as string[] },
    settings: { theme: "system" as const, codeFontSize: 14, reducedMotion: false, paceMode: "calm" as const },
    wins: [] as { at: string; text: string }[],
    editorDrafts: {},
    projectFiles: {},
  };
}

type LessonSeed = {
  dayId: number;
  step: "warmup" | "learn" | "see" | "try" | "make" | "recap" | "done";
  completedExerciseIds: string[];
  drafts: Record<string, string>;
  answers: Record<string, unknown>;
  tutorLog: { at: string; role: "tutor" | "learner"; text: string }[];
  startedAt: string;
  lastActiveAt: string;
  minutesSpent: number;
  warmupDone: boolean;
  predictedExampleIds: string[];
};

async function installLearner(page: Page, model: ReturnType<typeof learner> & { current: { lesson?: LessonSeed } }) {
  // addInitScript runs again on reload. Seed once per tab so a reload restores the saved model.
  await page.addInitScript((m) => {
    if (sessionStorage.getItem("pypath.e2e.seeded")) return;
    sessionStorage.setItem("pypath.e2e.seeded", "1");
    localStorage.setItem("pypath.learner.v1", JSON.stringify(m));
    try {
      indexedDB.deleteDatabase("pypath");
    } catch {
      /* ignore */
    }
  }, model);
}

type StoredLearner = {
  profile?: { interests?: string[] };
  history?: { type?: string; dayId?: number }[];
  current?: { lesson?: { drafts?: Record<string, string> } };
};

/** Persistence writes a `pypath-storage` envelope. Older seeds are a raw model. */
async function storedLearner(page: Page): Promise<StoredLearner | null> {
  return page.evaluate(() => {
    const raw = localStorage.getItem("pypath.learner.v1");
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { kind?: string; model?: StoredLearner } & StoredLearner;
    return parsed.kind === "pypath-storage" ? (parsed.model ?? null) : parsed;
  });
}

async function savedInterests(page: Page): Promise<string[]> {
  const model = await storedLearner(page);
  return model?.profile?.interests ?? [];
}

function host(page: Page, title: RegExp) {
  return page.locator("div.grid").filter({ has: page.getByRole("heading", { level: 3, name: title }) }).last();
}

async function pick(page: Page, title: RegExp, choice: string, detail: RegExp) {
  const card = host(page, title);
  await expect(card).toBeVisible();
  // Playwright's text engine collapses newlines, so "coffee tea" and "coffee\\ntea" look the same.
  const spans = card.locator("span.whitespace-pre-wrap");
  const count = await spans.count();
  let clicked = false;
  for (let i = 0; i < count; i += 1) {
    const text = await spans.nth(i).evaluate((el) => el.textContent ?? "");
    if (text === choice) {
      await spans.nth(i).click();
      clicked = true;
      break;
    }
  }
  expect(clicked, `choice not found: ${JSON.stringify(choice)}`).toBe(true);
  await card.getByTestId("submit-exercise").click();
  await expect(card.getByText(detail)).toBeVisible();
  return card;
}

async function showMe(page: Page, title: RegExp, detail: RegExp, timeout = 60_000) {
  const card = host(page, title);
  await expect(card).toBeVisible();
  await clickShowMe(card);
  await expect(card.getByText(/The answer is in the editor|The right answer is filled in/i)).toBeVisible();
  const python = card.locator("[data-python-status]");
  if (await python.count()) {
    await expect(python).toHaveAttribute("data-python-status", "ready", { timeout: PYTHON_READY_TIMEOUT_MS });
  }
  await card.getByTestId("submit-exercise").click();
  await expect(card.getByText(detail)).toBeVisible({ timeout });
  return card;
}

test("day 1 through a later day covers every exercise kind", async ({ page }) => {
  await installLearner(page, learner());
  await page.goto("/today");
  await expect(page.getByRole("heading", { name: /Day 1 of 30/i })).toBeVisible();
  await page.getByRole("link", { name: /Start today's mission/i }).click();
  await expect(page.getByRole("heading", { name: /The computer talks back/i })).toBeVisible();

  // mcq, then predict, then mcq — authored Day 1 warmup.
  let card = await pick(page, /Have you seen this\?/i, "It shows Hi on the screen.", /That matches the idea/i);
  await card.getByRole("button", { name: /Next warmup/i }).click();
  card = await pick(
    page,
    /Two prints/i,
    "Ada on one line, Lovelace on the next",
    /You predicted the actual output/i,
  );
  await card.getByRole("button", { name: /Next warmup/i }).click();
  card = await pick(
    page,
    /Why quotes\?/i,
    "Quotes mark a piece of text, even if it looks like a number.",
    /That matches the idea/i,
  );
  await card.getByRole("button", { name: /Teach me today's idea/i }).click();

  await expect(page.getByText(/A program is a list of instructions/i)).toBeVisible();
  await page.getByRole("button", { name: /Continue to See/i }).click();

  card = await pick(page, /Predict before you run/i, "coffee\ntea", /You predicted the actual output/i);
  await page.getByRole("button", { name: /Continue to Try/i }).click();

  await expect(page.getByText(/Challenge 1 of 3/i)).toBeVisible();
  card = await showMe(page, /Finish the greeting/i, /Those lines are in/i);
  await card.getByRole("button", { name: /Next challenge/i }).click();

  await expect(page.getByText(/Challenge 2 of 3/i)).toBeVisible();
  card = await showMe(page, /Put the lines in order/i, /Common-form solution/i);
  await card.getByRole("button", { name: /Next challenge/i }).click();

  await expect(page.getByText(/Challenge 3 of 3/i)).toBeVisible();
  await expect(page.getByRole("heading", { name: /Your first blank editor/i })).toBeVisible();
  await showMe(page, /Your first blank editor/i, /Your code matched the hidden tests/i);

  await page.getByRole("button", { name: /^Recap$/i }).click();
  await showMe(page, /Fix the quotes/i, /Your code matched the hidden tests/i);
  // predict mastery check (same kind as warmup, still on the recap surface)
  await pick(page, /^Predict$/i, "A\nB\nC", /You predicted the actual output/i);

  const mark = page.getByRole("button", { name: /Mark day complete/i });
  await expect(mark).toBeEnabled();
  await mark.click();
  await expect(page.getByRole("button", { name: /Next day/i })).toBeVisible();
  await expect
    .poll(async () => {
      const model = await storedLearner(page);
      return (model?.history ?? []).some((e) => e.type === "day-complete" && e.dayId === 1);
    })
    .toBe(true);

  await page.getByRole("button", { name: /Next day/i }).click();
  await expect(page.getByRole("heading", { name: /Names that point/i })).toBeVisible();
  await page.getByRole("button", { name: /^See it$/i }).click();
  const trace = host(page, /Trace the rebinding/i);
  await trace.getByLabel(/Final x/i).fill("5");
  await trace.getByLabel(/Final y/i).fill("2");
  await trace.getByTestId("submit-exercise").click();
  await expect(trace.getByText(/Final state matches/i)).toBeVisible();

  await page.goto("/learn/7");
  await expect(page.getByRole("heading", { name: /Checkpoint: week 1 tools/i })).toBeVisible();
  await page.getByRole("button", { name: /^Recap$/i }).click();
  const explain = host(page, /Why int\(\) after input\(\)/i);
  await explain
    .getByLabel(/Explain in your own words/i)
    .fill("input() returns text, a string. int() converts that text into a number.");
  await explain.getByTestId("submit-exercise").click();
  await expect(explain.getByText(/You hit the key idea/i)).toBeVisible();

  await page.goto("/learn/10");
  await expect(page.getByRole("heading", { name: /Lists, indexes, slices/i })).toBeVisible();
  await page.getByRole("button", { name: /^Recap$/i }).click();
  await page.getByText(/Level Up \(optional stretch\)/i).click();
  await showMe(page, /Skip the garnish/i, /Your code matched the hidden tests/i);

  await page.goto("/today");
  await expect(page.getByRole("heading", { name: /Day 2 of 30: Names that point/i })).toBeVisible();
});

test("export JSON round-trips through import", async ({ page }) => {
  const model = learner("Exporter");
  model.current.dayId = 4;
  model.history.push({ at: new Date().toISOString(), type: "day-complete", dayId: 1 });
  model.wins.push({ at: new Date().toISOString(), text: "exported-win" });
  await installLearner(page, model);

  await page.goto("/settings");
  await expect(page.getByRole("heading", { name: /^Settings$/i })).toBeVisible();
  await page.getByRole("checkbox", { name: /^games$/i }).check();
  // Export reads storage, not React state, so wait until the check has been saved.
  await expect.poll(() => savedInterests(page)).toContain("games");

  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: /^Export JSON$/i }).click(),
  ]);
  const filePath = await download.path();
  expect(filePath).toBeTruthy();
  const exported = fs.readFileSync(filePath!, "utf8");
  const parsed = JSON.parse(exported) as {
    pypath: number;
    model: {
      profile: { name: string; interests: string[] };
      wins: { text: string }[];
      current: { dayId: number };
    };
  };
  expect(parsed.pypath).toBe(1);
  expect(parsed.model.profile.name).toBe("Exporter");
  expect(parsed.model.profile.interests).toContain("games");
  expect(parsed.model.wins.some((w) => w.text === "exported-win")).toBe(true);
  expect(parsed.model.current.dayId).toBe(4);
  expect(download.suggestedFilename()).toBe("pypath-learner.json");

  await page.getByRole("checkbox", { name: /^games$/i }).uncheck();
  await expect.poll(async () => (await savedInterests(page)).includes("games")).toBe(false);

  page.once("dialog", (dialog) => {
    expect(dialog.message()).toContain("Replace progress on this device with this file?");
    void dialog.accept();
  });
  await page.locator('input[type="file"]').setInputFiles({
    name: "pypath-learner.json",
    mimeType: "application/json",
    buffer: Buffer.from(exported),
  });
  await expect(page.getByText("Imported. The progress that was on this device is saved as a backup.")).toBeVisible();
  await expect.poll(() => savedInterests(page)).toContain("games");
  await expect(page.getByRole("checkbox", { name: /^games$/i })).toBeChecked();

  await page.reload();
  await expect(page.getByRole("checkbox", { name: /^games$/i })).toBeChecked();
  await page.goto("/today");
  await expect(page.getByRole("heading", { name: /Day 4 of 30/i })).toBeVisible();
  await page.goto("/progress");
  await expect(page.getByText(/exported-win/i)).toBeVisible();
});

test("when Pyodide cannot start, non-run kinds still pass and code is saved", async ({ page }) => {
  test.setTimeout(120_000);
  // page.route misses fetches from the Pyodide module worker. The context route
  // is installed before navigation so the worker import aborts instead of
  // racing a warm copy of the self-hosted runtime.
  await page.context().route("**/pyodide/**", (route) => route.abort("blockedbyclient"));
  const model = learner("Offline");
  const now = new Date().toISOString();
  model.current.lesson = {
    dayId: 1,
    step: "try",
    completedExerciseIds: [],
    drafts: {},
    answers: {},
    tutorLog: [{ at: now, role: "tutor", text: "Saved tutor line that refresh should show." }],
    startedAt: now,
    lastActiveAt: now,
    minutesSpent: 1,
    warmupDone: true,
    predictedExampleIds: [],
  };
  await installLearner(page, model);

  await page.goto("/learn/1");
  await expect(page.getByRole("heading", { name: /Finish the greeting/i })).toBeVisible();
  // Completion exercises do not render the Run banner. The unavailable copy is asserted on the blank editor.

  let card = await showMe(page, /Finish the greeting/i, /Those lines are in/i);
  await card.getByRole("button", { name: /Next challenge/i }).click();
  card = await showMe(page, /Put the lines in order/i, /Common-form solution/i);
  await card.getByRole("button", { name: /Next challenge/i }).click();

  await expect(page.getByRole("heading", { name: /Your first blank editor/i })).toBeVisible();
  const blank = host(page, /Your first blank editor/i);
  await waitForPythonStatus(blank, "unavailable");
  await expect(blank.getByRole("button", { name: /^Run$/i })).toBeDisabled();
  await expect(blank.getByText(/Run is unavailable in this browser/i)).toBeVisible();
  const editor = page.locator(".cm-content");
  await editor.click();
  await page.keyboard.type('print("saved-while-down")');
  await expect
    .poll(async () => {
      const model = await storedLearner(page);
      return model?.current?.lesson?.drafts?.["1:d1-blank"] ?? "";
    })
    .toContain("saved-while-down");

  await page.reload();
  // tryIndex is stored on the lesson, so refresh resumes the blank editor.
  await expect(page.getByText(/Challenge 3 of 3/i)).toBeVisible();
  await expect(page.getByRole("heading", { name: /Your first blank editor/i })).toBeVisible();
  await expect(page.locator(".cm-content")).toContainText("saved-while-down");
  await expect(page.getByRole("button", { name: /^Run$/i })).toBeDisabled();

  await expect(page.getByRole("log").getByText(/Saved tutor line that refresh should show/i)).toBeVisible();

  await page.getByRole("button", { name: /See it/i }).click();
  await pick(page, /Predict before you run/i, "coffee\ntea", /You predicted the actual output/i);
  await pick(page, /Spot the change/i, "The output order swaps too.", /That matches the idea/i);

  await page.goto("/learn/2");
  await page.getByRole("button", { name: /^See it$/i }).click();
  const trace = host(page, /Trace the rebinding/i);
  await trace.getByLabel(/Final x/i).fill("5");
  await trace.getByLabel(/Final y/i).fill("2");
  await trace.getByTestId("submit-exercise").click();
  await expect(trace.getByText(/Final state matches/i)).toBeVisible();

  await page.goto("/learn/7");
  await page.getByRole("button", { name: /^Recap$/i }).click();
  const explain = host(page, /Why int\(\) after input\(\)/i);
  await explain.getByLabel(/Explain in your own words/i).fill("The keyboard gives text. int converts it.");
  await explain.getByTestId("submit-exercise").click();
  await expect(explain.getByText(/You hit the key idea/i)).toBeVisible();
});
