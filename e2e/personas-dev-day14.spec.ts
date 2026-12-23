import { localCalendarDay } from "./local-day";
import { readStoredLearner } from "./stored-learner";
import { test, expect, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const OUT = path.join("test-results", "qa", "persona-dev-day14-2026-09-23.md");

function seedDevModel() {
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
    concepts: {
      "list.alias": {
        conceptId: "list.alias",
        mastery: "practicing",
        evidence: { correct: 2, incorrect: 1, fromScratch: 0, withHints: 1, transferCorrect: 0 },
        lastSeenAt: now,
        nextReviewAt: now,
        intervalDays: 1,
        easiness: 2.5,
        repetitions: 1,
        fromScratchDates: [],
        misconceptions: [{ id: "list.alias", confidence: 0.55, lastSeenAt: now, repaired: false }],
      },
    },
    history: [
      { at: now, type: "onboarded", detail: "Dev" },
      { at: now, type: "day-complete", dayId: 13 },
    ],
    checkpoints: { d7: { takenAt: now, passed: true, attempts: 1, skillBands: { input: "practicing" }, scores: {} } },
    current: {
      dayId: 14,
      onboardingComplete: true,
      lesson: {
        dayId: 14,
        step: "warmup",
        furthestStep: "try",
        tryIndex: 3,
        completedExerciseIds: ["d14-prog", "d14-fix", "d14-parsons"],
        drafts: {},
        answers: {},
        tutorLog: [],
        startedAt: now,
        lastActiveAt: now,
        minutesSpent: 1,
        warmupDone: false,
        predictedExampleIds: [],
      },
    },
    streak: { daysPracticed: 13, lastPracticeDate: localCalendarDay(), calendar: [localCalendarDay()] },
    settings: { theme: "system", codeFontSize: 14, reducedMotion: false, paceMode: "push" },
    wins: [],
    editorDrafts: {},
    projectFiles: {},
  };
}

async function installSeed(page: Page) {
  const model = seedDevModel();
  await page.addInitScript((m) => {
    localStorage.setItem("pypath.learner.v1", JSON.stringify(m));
    try {
      indexedDB.deleteDatabase("pypath");
    } catch {
      /* ignore */
    }
  }, model);
}

const notes: string[] = [];

test("Dev Day 14 alias + Trace checkpoint pass", async ({ page }) => {
  await installSeed(page);
  await page.goto("/learn/14");
  await expect(page.getByRole("heading", { name: /Checkpoint: lists, loops, dicts/i })).toBeVisible({ timeout: 15000 });

  // Warmup may lead with a Review: mix item when misconceptions are open.
  // Must submit to leave a card — "Next warmup" alone is not enough.
  for (let i = 0; i < 6; i += 1) {
    const body = await page.locator("main").innerText();
    if (/5 turns including 5|range still exclusive/i.test(body)) break;
    const choice = page.locator('[role="radiogroup"] input[type="radio"], [role="group"] input[type="radio"], label input[type="radio"]').first();
    if (await choice.count()) {
      await choice.first().check({ force: true }).catch(async () => {
        await page.locator("label").first().click();
      });
    } else {
      await page.locator("label").first().click();
    }
    const submit = page.getByRole("button", { name: /^Submit$/i });
    if (await submit.isVisible()) await submit.click();
    const next = page.getByRole("button", { name: /Next warmup|Continue|Teach me/i });
    if (await next.isVisible()) await next.click();
  }
  await expect(page.getByRole("heading", { name: "range still exclusive" })).toBeVisible({ timeout: 15000 });
  await page.locator("label").filter({ hasText: /5 turns including 5/i }).click();
  await page.getByRole("button", { name: /^Submit$/i }).click();
  // advance somehow - wrong may stay; then next or correct for range then alias
  // Prefer jump via Next warmup if present after wrong, else correct range then wrong alias
  const body1 = await page.locator("main").innerText();
  notes.push(`After range wrong: has Not yet=${/Not yet|Not yet — you're close/i.test(body1)}`);

  // Correct range to advance if still on this card, then Next warmup.
  if (await page.getByRole("heading", { name: "range still exclusive" }).isVisible()) {
    await page.locator("label").filter({ hasText: /4 turns: 1, 2, 3, 4/i }).click();
    await page.getByRole("button", { name: /^Submit$/i }).click();
  }
  const nextAfterRange = page.getByRole("button", { name: /Next warmup/i });
  if (await nextAfterRange.isVisible()) await nextAfterRange.click();

  await expect(page.getByRole("heading", { name: /Copy or alias/i })).toBeVisible({ timeout: 10000 });
  await page.locator("label").filter({ hasText: /^b = a$/ }).click();
  await page.getByRole("button", { name: /^Submit$/i }).click();
  const afterAliasWrong = await page.locator("main").innerText();
  const status = await page.locator('[role="status"]').innerText().catch(() => "");
  notes.push(`Alias wrong Not yet=${/Not yet|Not yet — you're close/i.test(afterAliasWrong)}`);
  notes.push(`Tutor/status snippet=${JSON.stringify((status || afterAliasWrong).slice(0, 280))}`);

  // Learn: TraceView present (may be cart example, not alias frames)
  await page.getByRole("button", { name: /^learn$/i }).click();
  await expect(page.getByText(/Analogy|worked|shape you already know/i).first()).toBeVisible();
  const learnText = await page.locator("main").innerText();
  notes.push(`Learn TraceView-ish=${/Trace|Locals|stdout|tea|cart|Step/i.test(learnText)}`);
  notes.push(`Learn shows alias copy teaching=${/copy|alias|ys = xs/i.test(learnText)}`);

  // See: alias predict + mutation trace exercise
  await page.getByRole("button", { name: /^See it$/i }).click();
  await expect(page.getByText(/Predict a mutation|ys = xs|What prints/i).first()).toBeVisible();
  const seeText = await page.locator("main").innerText();
  notes.push(`See alias predict present=${/ys = xs|list\.alias|Predict a mutation/i.test(seeText)}`);
  notes.push(`See trace exercise present=${/Trace loop-with-mutation|nums starts/i.test(seeText)}`);

  // Wrong alias predict
  if (await page.locator("label").filter({ hasText: /^\[1, 2\]$/ }).count()) {
    await page.locator("label").filter({ hasText: /^\[1, 2\]$/ }).click();
    await page.getByRole("button", { name: /^Submit$/i }).first().click();
    const pred = await page.locator("main").innerText();
    notes.push(`Alias predict wrong Not yet=${/Not yet|Not yet — you're close/i.test(pred)}`);
  }

  // Transfer audit for D14
  await page.getByRole("button", { name: /^try$/i }).click();
  const tryText = await page.locator("main").innerText();
  let sawTransfer = /Transfer|isTransfer|different story|kennel/i.test(tryText);
  for (let i = 0; i < 5; i += 1) {
    if (sawTransfer) break;
    const next = page.getByRole("button", { name: /Next challenge/i }).first();
    if ((await next.isVisible()) && (await next.isEnabled())) await next.click();
    else break;
    sawTransfer = /Transfer|kennel|different/i.test(await page.locator("main").innerText());
  }
  notes.push(`D14 try list shows labeled transfer=${sawTransfer}`);
  expect(sawTransfer, "Push mode keeps the Day 14 kennel transfer in core Try").toBe(true);
  await expect(page.getByRole("heading", { name: /kennel nights/i })).toBeVisible();

  // Also open Day 11 Learn for rich alias Trace frames (Dev criterion)
  await page.goto("/learn/11");
  await expect(page.getByRole("heading", { name: /aliasing/i })).toBeVisible({ timeout: 15000 });
  await page.getByRole("button", { name: /^learn$/i }).click();
  const d11 = await page.locator("main").innerText();
  notes.push(`Day11 Learn Trace/alias evidence=${/alias|copy\(|Trace|Locals|append/i.test(d11)}`);

  const parsed = await readStoredLearner<{ history?: { type?: string }[] }>(page);
  const recent = parsed?.history?.slice(-6) ?? [];
  notes.push(`Model recent=${JSON.stringify(recent)}`);

  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  const md = [
    "# Dev × Day 14 (seeded) — 2026-09-23",
    "",
    "Seeded learner at Day 14 via localStorage; Chromium Playwright `e2e/personas-dev-day14.spec.ts`.",
    "Not a full 13-day climb — highest-value alias/Trace/checkpoint evidence for Renewal 4.",
    "",
    ...notes.map((n) => `- ${n}`),
    "",
  ].join("\n");
  fs.writeFileSync(OUT, md, "utf8");
});
