import { localCalendarDay } from "./local-day";
import { readStoredLearner } from "./stored-learner";
import { test, expect, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const OUT = path.join("test-results", "qa", "persona-checkpoints-2026-09-23.md");
const notes: string[] = [];

function baseModel(partial: Record<string, unknown>) {
  const now = new Date().toISOString();
  return {
    version: 1,
    profile: {
      name: "Maya",
      dailyMinutes: 30,
      priorExperience: "none",
      interests: [],
      goal: "Write small programs.",
      a11y: { fontScale: 1, reducedMotion: false, highContrast: false, screenReaderHints: false },
    },
    concepts: {},
    history: [{ at: now, type: "onboarded", detail: "Maya" }],
    checkpoints: {},
    current: { dayId: 1, onboardingComplete: true },
    streak: { daysPracticed: 1, lastPracticeDate: localCalendarDay(), calendar: [localCalendarDay()] },
    settings: { theme: "system", codeFontSize: 14, reducedMotion: false },
    wins: [],
    editorDrafts: {},
    projectFiles: {},
    ...partial,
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

async function modelSnapshot(page: Page): Promise<string> {
  const m = await readStoredLearner<{
    concepts: Record<string, { mastery: string; misconceptions: { id: string; repaired: boolean }[] }>;
    current: { dayId: number };
    history: { type: string; misconceptionIds?: string[]; correct?: boolean; exerciseId?: string }[];
  }>(page);
  if (!m?.concepts || !m.history || !m.current) return "no model";
  const concepts = Object.entries(m.concepts)
    .map(([id, c]) => {
      const open = c.misconceptions.filter((x) => !x.repaired).map((x) => x.id).join("|");
      return `${id}:${c.mastery}${open ? `{${open}}` : ""}`;
    })
    .join(", ");
  const recent = m.history.slice(-6).map((e) => `${e.type}:${e.exerciseId ?? ""}:${e.correct}:${(e.misconceptionIds ?? []).join("|")}`);
  return `dayId=${m.current.dayId}; concepts=[${concepts}]; recent=[${recent.join("; ")}]`;
}

test.describe.configure({ mode: "serial" });

test("Maya Day 7 checkpoint — input.str + assign.eq + transfer", async ({ page }) => {
  const now = new Date().toISOString();
  await seed(
    page,
    baseModel({
      history: [
        { at: now, type: "onboarded", detail: "Maya" },
        { at: now, type: "day-complete", dayId: 6 },
      ],
      current: { dayId: 7, onboardingComplete: true },
      streak: { daysPracticed: 6, lastPracticeDate: localCalendarDay(), calendar: [localCalendarDay()] },
    }),
  );

  await page.goto("/learn/7");
  await expect(page.getByRole("heading", { name: /Checkpoint: week 1 tools/i })).toBeVisible({ timeout: 20000 });

  // Jump to See: keyboard strings predict (input.str trap)
  await page.getByRole("button", { name: /^See it$/i }).click();
  await expect(page.getByText(/strings from the keyboard|input\(\)|without int/i).first()).toBeVisible();
  await page.locator("label").filter({ hasText: /^7$/ }).click();
  await page.getByRole("button", { name: /^Submit$/i }).first().click();
  const afterInput = await page.locator("main").innerText();
  const notYetInput = /Not yet/i.test(afterInput);
  notes.push(`Maya D7 See input.str wrong → Not yet=${notYetInput}`);

  // Tutor / status may name the string idea
  const status = await page.locator('[role="status"]').innerText().catch(() => "");
  notes.push(`Maya D7 status/tutor snippet=${JSON.stringify((status || afterInput).slice(0, 240))}`);

      // Recap Level Up: Calm Package C parks review transfer here (not core Try)
  await page.getByRole("button", { name: /^recap$/i }).click();
  const lu = page.locator("details").filter({ hasText: /Level Up/i }).first();
  await expect(lu).toBeVisible();
  await lu.evaluate((el: HTMLDetailsElement) => {
    el.open = true;
  });
  const sawTransfer = /hostel nights|Review transfer/i.test(await page.locator("main").innerText());
  notes.push(`Maya D7 transfer hostel visible=${sawTransfer}`);

  // Done copy: no "fell behind"
  const recap = await page.locator("main").innerText();
  notes.push(`Maya D7 recap fell-behind phrase=${/fell behind/i.test(recap)}`);

  const snap = await modelSnapshot(page);
  notes.push(`Maya D7 model=${snap}`);
  expect(sawTransfer).toBe(true);
  expect(notYetInput).toBe(true);
});

test("Maya Day 21 checkpoint — print-vs-return + FileNotFound transfer", async ({ page }) => {
  const now = new Date().toISOString();
  await seed(
    page,
    baseModel({
      profile: {
        name: "Maya",
        dailyMinutes: 30,
        priorExperience: "none",
        interests: [],
        goal: "learn",
        a11y: { fontScale: 1, reducedMotion: false, highContrast: false, screenReaderHints: false },
      },
      history: [
        { at: now, type: "onboarded", detail: "Maya" },
        { at: now, type: "day-complete", dayId: 20 },
      ],
      current: { dayId: 21, onboardingComplete: true },
      streak: { daysPracticed: 20, lastPracticeDate: localCalendarDay(), calendar: [localCalendarDay()] },
    }),
  );

  await page.goto("/learn/21");
  await expect(page.getByRole("heading", { name: /Checkpoint: functions, files, debug/i })).toBeVisible({ timeout: 20000 });

  // Warmup predict 1: print vs return — pick misconception
  await page.locator("label").filter({ hasText: /4 then 4|print always returns/i }).first().click();
  await page.getByRole("button", { name: /^Submit$/i }).click();
  const warm = await page.locator("main").innerText();
  notes.push(`Maya D21 print-vs-return wrong Not yet=${/Not yet/i.test(warm)}`);

  await page.getByRole("button", { name: /^try$/i }).click();
  let sawFnf = /FileNotFound|try\/except|ghost/i.test(await page.locator("main").innerText());
  for (let i = 0; i < 8; i += 1) {
    if (sawFnf) break;
    const next = page.getByRole("button", { name: /Next challenge/i }).first();
    if ((await next.isVisible()) && (await next.isEnabled())) await next.click();
    else break;
    sawFnf = /FileNotFound|try\/except|missing file|ghost/i.test(await page.locator("main").innerText());
  }
  notes.push(`Maya D21 FileNotFound / except path visible=${sawFnf}`);
  notes.push(`Maya D21 model=${await modelSnapshot(page)}`);
  expect(/Not yet/i.test(warm)).toBe(true);
});

test("Maya Day 30 finale — transfer cards + no fell-behind", async ({ page }) => {
  const now = new Date().toISOString();
  await seed(
    page,
    baseModel({
      history: [
        { at: now, type: "onboarded", detail: "Maya" },
        { at: now, type: "day-complete", dayId: 29 },
      ],
      current: { dayId: 30, onboardingComplete: true },
      streak: { daysPracticed: 29, lastPracticeDate: localCalendarDay(), calendar: [localCalendarDay()] },
      checkpoints: {
        d7: { takenAt: now, passed: true, attempts: 1, skillBands: {}, scores: {} },
        d14: { takenAt: now, passed: true, attempts: 1, skillBands: {}, scores: {} },
        d21: { takenAt: now, passed: true, attempts: 1, skillBands: {}, scores: {} },
      },
    }),
  );

  await page.goto("/learn/30");
  await expect(page.getByRole("heading", { level: 1, name: /Trail Journal/i })).toBeVisible({ timeout: 20000 });

  await page.getByRole("button", { name: /^try$/i }).click();
  let sawMusic = /Transfer: music minutes|music/i.test(await page.locator("main").innerText());
  for (let i = 0; i < 4; i += 1) {
    if (sawMusic) break;
    const next = page.getByRole("button", { name: /Next challenge/i }).first();
    if ((await next.isVisible()) && (await next.isEnabled())) await next.click();
    else break;
    sawMusic = /Transfer: music minutes|music minutes/i.test(await page.locator("main").innerText());
  }
  notes.push(`Maya D30 music transfer visible=${sawMusic}`);

  await page.getByRole("button", { name: /^recap$/i }).click();
  const recap = await page.locator("main").innerText();
  const rangeCard = /range on a trail|Transfer 1/i.test(recap);
  notes.push(`Maya D30 recap transfer MCQ visible=${rangeCard}`);
  notes.push(`Maya D30 fell-behind=${/fell behind/i.test(recap)}`);

  // Level Up still optional (combo not required in core)
  await page.getByRole("button", { name: /^(?:✓\s*)?Try$/i }).click();
  const tryText = await page.locator("main").innerText();
  notes.push(`Maya D30 core try mentions Level Up combo as required=${/Level Up: basket combo/i.test(tryText) && /required/i.test(tryText)}`);

  notes.push(`Maya D30 model=${await modelSnapshot(page)}`);
  expect(sawMusic || rangeCard).toBe(true);
});

test("Adjust-tomorrow cheap proof — Practice Lab surfaces open misconception", async ({ page }) => {
  const now = new Date().toISOString();
  await seed(
    page,
    baseModel({
      concepts: {
        "input.str": {
          conceptId: "input.str",
          mastery: "learning",
          evidence: { correct: 0, incorrect: 2, fromScratch: 0, withHints: 0, transferCorrect: 0 },
          lastSeenAt: now,
          nextReviewAt: now,
          intervalDays: 0,
          easiness: 2.3,
          repetitions: 0,
          fromScratchDates: [],
          misconceptions: [{ id: "input.str", confidence: 0.7, lastSeenAt: now, repaired: false }],
        },
      },
      history: [
        { at: now, type: "onboarded", detail: "Maya" },
        { at: now, type: "submit", exerciseId: "d7-p4", correct: false, misconceptionIds: ["input.str"] },
      ],
      current: { dayId: 7, onboardingComplete: true },
    }),
  );

  await page.goto("/practice");
  await expect(page.getByRole("heading", { name: /Practice lab/i })).toBeVisible();
  const body = await page.locator("main").innerText();
  const showsDue = /input\(\) is text/i.test(body);
  notes.push(`Adjust-tomorrow Practice Lab lists input.str=${showsDue}`);
  expect(showsDue).toBe(true);
});

test.afterAll(() => {
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  const lines = [
    "# Checkpoint persona transcripts — 2026-09-23",
    "",
    "Played on the real Chromium build via Playwright (`e2e/personas-checkpoints.spec.ts`).",
    "Covers Maya × Day 7 / Day 21 / Day 30 plus a cheap adjust-tomorrow Practice Lab proof.",
    "Dev × Day 14 remains in `e2e/personas-dev-day14.spec.ts`.",
    "",
  ];
  for (const n of notes) {
    lines.push(`- ${n}`);
  }
  lines.push("");
  fs.writeFileSync(OUT, lines.join("\n"), "utf8");
});
