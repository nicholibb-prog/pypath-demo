import { localCalendarDay } from "./local-day";
import { clickShowMe } from "./show-me";
import { test, expect, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const OUT = path.join("test-results", "qa", "persona-dev-checkpoints-2026-09-23.md");
const notes: string[] = [];

const D7_FIX = 'print("Ready")';
const D21_DECOMP =
  'def clean(line):\n    return line.strip().lower()\n\ndef load(path):\n    rows = []\n    try:\n        with open(path) as f:\n            for line in f:\n                text = clean(line)\n                if text:\n                    rows.append(text)\n        return rows\n    except FileNotFoundError:\n        return []\n\ndef count_walks(rows):\n    n = 0\n    for row in rows:\n        if row == "walk":\n            n = n + 1\n    return n\n\nrows = load("habits.txt")\nprint(count_walks(rows))';
const D30_MUSIC =
  'def add_track(album, title, mins):\n    album.append({"title": title, "mins": mins})\n    return album\n\ndef total_mins(album):\n    n = 0\n    for t in album:\n        n = n + t["mins"]\n    return n\n\nalbum = []\nadd_track(album, "intro", 2)\nadd_track(album, "city", 5)\nprint(total_mins(album))';

function baseModel(partial: Record<string, unknown>) {
  const now = new Date().toISOString();
  return {
    version: 1,
    profile: {
      name: "Dev",
      dailyMinutes: 60,
      priorExperience: "seen-code",
      interests: ["games"],
      goal: "Write small Python programs from a blank editor.",
      a11y: { fontScale: 1, reducedMotion: false, highContrast: false, screenReaderHints: false },
    },
    concepts: {},
    history: [{ at: now, type: "onboarded", detail: "Dev" }],
    checkpoints: {},
    current: { dayId: 1, onboardingComplete: true },
    streak: { daysPracticed: 1, lastPracticeDate: localCalendarDay(), calendar: [localCalendarDay()] },
    settings: { theme: "system", codeFontSize: 14, reducedMotion: false, paceMode: "push" },
    wins: [],
    editorDrafts: {},
    projectFiles: {},
    ...partial,
  };
}

function lessonAt(dayId: number, drafts: Record<string, string>) {
  const now = new Date().toISOString();
  return {
    dayId,
    step: "try" as const,
    completedExerciseIds: [],
    drafts,
    answers: {},
    tutorLog: [],
    startedAt: now,
    lastActiveAt: now,
    minutesSpent: 2,
    warmupDone: true,
    predictedExampleIds: [],
  };
}

async function seed(page: Page, model: unknown) {
  await page.addInitScript((m) => {
    localStorage.setItem("pypath.learner.v1", JSON.stringify(m));
    try {
      indexedDB.deleteDatabase("pypath");
    } catch {
      /* ignore */
    }
  }, model);
}


async function fillEditor(page: Page, code: string) {
  const editor = page.locator(".cm-content").first();
  await expect(editor).toBeVisible({ timeout: 30000 });
  await editor.click();
  await page.keyboard.press(process.platform === "darwin" ? "Meta+A" : "Control+A");
  await page.keyboard.insertText(code);
}

async function waitPython(page: Page) {
  await expect(page.getByText(/Python is loading/i)).toHaveCount(0, { timeout: 120000 });
  await expect(page.getByTestId("submit-exercise")).toBeEnabled({ timeout: 120000 });
}

async function openTryExercise(page: Page, pattern: RegExp) {
  await page.getByRole("button", { name: /^try$/i }).click();
  for (let i = 0; i < 8; i += 1) {
    const body = await page.locator("main").innerText();
    if (pattern.test(body)) return true;
    const next = page.getByRole("button", { name: /Next challenge/i }).first();
    if (!(await next.isVisible())) break;
    if (!(await next.isEnabled())) {
      const show = page.getByRole("button", { name: /^Show me$/i });
      if (!(await show.isVisible())) break;
      await clickShowMe(page);
      await expect(page.getByText(/The answer is in the editor|The right answer is filled in/i)).toBeVisible();
      await page.getByTestId("submit-exercise").click();
      await expect(next).toBeEnabled({ timeout: 120_000 });
    }
    await next.click();
  }
  return pattern.test(await page.locator("main").innerText());
}

/** Submit may auto-advance on pass, clearing the Correct banner. */
async function expectPassedOrAdvanced(page: Page, stayMarker: RegExp, advancedPattern: RegExp) {
  const before = await page.locator("main").innerText();
  if (!stayMarker.test(before)) {
    throw new Error(`stayMarker ${stayMarker} not on page before submit`);
  }
  await page.getByTestId("submit-exercise").click();
  await expect
    .poll(
      async () => {
        const text = await page.locator("main").innerText();
        if (/Nice work\.|Correct\.|Tests passed/i.test(text)) return "passed";
        // Auto-advance: marker for THIS exercise gone, next exercise visible
        if (!stayMarker.test(text) && advancedPattern.test(text)) return "advanced";
        return "waiting";
      },
      { timeout: 120000 },
    )
    .not.toBe("waiting");
}

test.describe.configure({ mode: "serial" });

test("Dev Day 7 — syntax fix-bug with Pyodide Submit", async ({ page }) => {
  test.setTimeout(180_000);
  const now = new Date().toISOString();
  await seed(
    page,
    baseModel({
      history: [
        { at: now, type: "onboarded", detail: "Dev" },
        { at: now, type: "day-complete", dayId: 6 },
      ],
      current: {
        dayId: 7,
        onboardingComplete: true,
        lesson: lessonAt(7, { "7:d7-fix-syn": D7_FIX }),
      },
      streak: { daysPracticed: 6, lastPracticeDate: localCalendarDay(), calendar: [localCalendarDay()] },
    }),
  );

  await page.goto("/learn/7");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible({ timeout: 20000 });
  const saw = await openTryExercise(page, /missing quotes|Syntax bug: missing quotes|print\(Ready\)/i);
  notes.push(`Dev D7 fix-bug visible=${saw}`);
  expect(saw).toBe(true);
  await fillEditor(page, D7_FIX);

  await waitPython(page);
  await expectPassedOrAdvanced(page, /missing quotes|print\(Ready\)/i, /Logic bug|pass mark is wrong/i);
  notes.push("Dev D7 fix-bug Pyodide Submit → passed (Correct or auto-advanced)");
});

test("Dev Day 21 - decomp blank with Pyodide", async ({ page }) => {
  test.setTimeout(180_000);
  const now = new Date().toISOString();
  await seed(
    page,
    baseModel({
      history: [
        { at: now, type: "onboarded", detail: "Dev" },
        { at: now, type: "day-complete", dayId: 20 },
      ],
      checkpoints: {
        d7: { takenAt: now, passed: true, attempts: 1, skillBands: {}, scores: {} },
        d14: { takenAt: now, passed: true, attempts: 1, skillBands: {}, scores: {} },
      },
      current: {
        dayId: 21,
        onboardingComplete: true,
        lesson: lessonAt(21, { "21:d21-decomp": D21_DECOMP }),
      },
      streak: { daysPracticed: 20, lastPracticeDate: localCalendarDay(), calendar: [localCalendarDay()] },
    }),
  );

  await page.goto("/learn/21");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible({ timeout: 20000 });
  const saw = await openTryExercise(page, /Decompose into 3|habits\.txt|count_walks/i);
  notes.push(`Dev D21 decomp blank visible=${saw}`);
  expect(saw).toBe(true);
  await fillEditor(page, D21_DECOMP);

  await waitPython(page);
  await expectPassedOrAdvanced(page, /Decompose into 3|habits\.txt|count_walks/i, /Transfer: playlist|Debug:|~30 lines/i);
  notes.push("Dev D21 decomp Pyodide Submit → passed (Correct or auto-advanced)");
});

test("Dev Day 30 — music transfer blank with Pyodide", async ({ page }) => {
  test.setTimeout(180_000);
  const now = new Date().toISOString();
  await seed(
    page,
    baseModel({
      history: [
        { at: now, type: "onboarded", detail: "Dev" },
        { at: now, type: "day-complete", dayId: 29 },
      ],
      checkpoints: {
        d7: { takenAt: now, passed: true, attempts: 1, skillBands: {}, scores: {} },
        d14: { takenAt: now, passed: true, attempts: 1, skillBands: {}, scores: {} },
        d21: { takenAt: now, passed: true, attempts: 1, skillBands: {}, scores: {} },
      },
      current: {
        dayId: 30,
        onboardingComplete: true,
        lesson: lessonAt(30, { "30:d30-x": D30_MUSIC }),
      },
      streak: { daysPracticed: 29, lastPracticeDate: localCalendarDay(), calendar: [localCalendarDay()] },
    }),
  );

  await page.goto("/learn/30");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible({ timeout: 20000 });
  const saw = await openTryExercise(page, /music minutes|Transfer: music|add_track|total minutes/i);
  notes.push(`Dev D30 music transfer visible=${saw}`);
  expect(saw).toBe(true);
  await fillEditor(page, D30_MUSIC);

  await waitPython(page);
  await expectPassedOrAdvanced(page, /music minutes|Transfer: music|add_track/i, /Make it yours|What would you add/i);
  notes.push("Dev D30 music transfer Pyodide Submit → passed (Correct or auto-advanced)");
});

test.afterAll(() => {
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(
    OUT,
    [
      "# Dev × checkpoint coding (Pyodide) — 2026-09-23",
      "",
      "Seeded Dev learner; Chromium Playwright `e2e/personas-dev-checkpoints.spec.ts`.",
      "Coding submits go through the real Pyodide runner.",
      "",
      ...notes.map((n) => `- ${n}`),
      "",
    ].join("\n"),
    "utf8",
  );
});
