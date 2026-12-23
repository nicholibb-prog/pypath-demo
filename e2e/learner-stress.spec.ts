import { localCalendarDay } from "./local-day";
import { clickShowMe } from "./show-me";
import { readStoredLearner } from "./stored-learner";
import { test, expect, type Page } from "@playwright/test";

/** UI onboarding through the path screen. Probes are answered in order. */
async function onboardToPath(page: Page, name: string, probes: RegExp[]) {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Welcome to PyPath/i })).toBeVisible();
  await page.getByLabel(/What should I call you/i).fill(name);
  await page.getByRole("button", { name: /Next: three quick questions/i }).click();
  for (const probe of probes) {
    await page.getByRole("button", { name: probe }).click();
  }
  await expect(page.getByRole("heading", { name: /30-day path/i })).toBeVisible();
}

async function finishDay1(page: Page) {
  await page.getByRole("button", { name: /Start Day 1/i }).click();
  await expect(page.getByRole("heading", { name: /Day 1 of 30/i })).toBeVisible();
}

async function openLesson(page: Page) {
  await page.getByRole("link", { name: /Start today's mission|Continue where you left off/i }).click();
  await expect(page.getByRole("heading", { name: /The computer talks back/i })).toBeVisible();
}

const WRONG_PROBES = [/^print$/i, /^22$/, /I haven't seen == before/i];
const RIGHT_PROBES = [/^Hi$/i, /^4$/i, /^True$/i];

test("onboarding rejects an empty name and Back keeps what was typed", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Next: three quick questions/i }).click();
  await expect(page.getByRole("heading", { name: /Welcome to PyPath/i })).toBeVisible();
  await expect(page.getByText(/Step 1 of 5/i)).toBeVisible();

  await page.getByLabel(/What should I call you/i).fill("Maya");
  await page.getByRole("button", { name: /Next: three quick questions/i }).click();
  await expect(page.getByText(/Step 2 of 5 · Quick check 1/)).toBeVisible();
  await page.getByRole("button", { name: /Back to About you/i }).click();
  await expect(page.getByLabel(/What should I call you/i)).toHaveValue("Maya");
});

test("reload resumes each onboarding step and keeps earlier answers", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel(/What should I call you/i).fill("Maya");
  await page.getByRole("checkbox", { name: /^games$/i }).check();
  await page.reload();
  await expect(page.getByText(/Step 1 of 5/i)).toBeVisible();
  await expect(page.getByLabel(/What should I call you/i)).toHaveValue("Maya");
  await expect(page.getByRole("checkbox", { name: /^games$/i })).toBeChecked();

  await page.getByRole("button", { name: /Next: three quick questions/i }).click();
  await expect(page.getByText(/Step 2 of 5 · Quick check 1/)).toBeVisible();
  await page.reload();
  await expect(page.getByText(/Step 2 of 5/i)).toBeVisible();
  await page.getByRole("button", { name: /Back to About you/i }).click();
  await expect(page.getByLabel(/What should I call you/i)).toHaveValue("Maya");
  await page.getByRole("button", { name: /Next: three quick questions/i }).click();

  await page.getByRole("button", { name: /^print$/i }).click();
  await expect(page.getByText(/Step 3 of 5 · Quick check 2/)).toBeVisible();
  await page.reload();
  await expect(page.getByText(/Step 3 of 5/i)).toBeVisible();

  await page.getByRole("button", { name: /^4$/ }).click();
  await expect(page.getByText(/Step 4 of 5 · Quick check 3/)).toBeVisible();
  await page.reload();
  await expect(page.getByText(/Step 4 of 5/i)).toBeVisible();

  await page.getByRole("button", { name: /^True$/i }).click();
  await expect(page.getByRole("heading", { name: /30-day path/i })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: /30-day path/i })).toBeVisible();
  await expect(page.getByText(/Hi Maya/i)).toBeVisible();

  const beforeFinish = await readStoredLearner<{ current?: { onboardingComplete?: boolean } }>(page);
  expect(beforeFinish?.current?.onboardingComplete).not.toBe(true);
  await expect(page.getByText(/days in a row/i)).toHaveCount(0);

  await page.getByRole("button", { name: /Start Day 1/i }).click();
  await expect(page.getByLabel(/Your daily habit/i)).toContainText(/0\s+days in a row/i);
  const scoredModel = await readStoredLearner<{
    concepts: Record<string, { evidence?: { incorrect?: number } }>;
    current: { onboardingComplete: boolean };
    streak: { daysPracticed: number };
  }>(page);
  const scored = {
    printIncorrect: scoredModel?.concepts["print.basic"]?.evidence?.incorrect ?? 0,
    complete: scoredModel?.current.onboardingComplete,
    days: scoredModel?.streak.daysPracticed,
  };
  expect(scored.printIncorrect).toBeGreaterThan(0);
  expect(scored.complete).toBe(true);
  expect(scored.days).toBe(0);
});

test("placement choice of 2 for == is stored on assign.eq", async ({ page }) => {
  await onboardToPath(page, "Maya", [/^Hi$/i, /^4$/i, /^2$/]);
  await finishDay1(page);
  const scoredModel = await readStoredLearner<{
    concepts: Record<string, { evidence?: { incorrect?: number } }>;
  }>(page);
  const scored = {
    eq: scoredModel?.concepts["assign.eq"]?.evidence?.incorrect ?? 0,
    ifelse: scoredModel?.concepts["if.else"]?.evidence?.incorrect ?? 0,
  };
  expect(scored?.eq).toBeGreaterThan(0);
  expect(scored?.ifelse).toBe(0);
  await page.getByRole("link", { name: /^Progress$/i }).click();
  await expect(page.getByRole("heading", { name: /^Progress$/i })).toBeVisible();
  await expect(page.getByText("= vs ==")).toBeVisible();
});

test("finishing onboarding does not light a streak before any challenge", async ({ page }) => {
  await onboardToPath(page, "Maya", RIGHT_PROBES);
  await finishDay1(page);
  await expect(page.getByLabel(/Your daily habit/i)).toContainText(/0\s+days in a row/i);
  await expect(page.getByText(/Solve one challenge to light it/i)).toBeVisible();
  await expect(page.getByText(/Lit for today/i)).toHaveCount(0);
  await expect(page.getByText(/0 days practiced/i)).toBeVisible();
});

test("Day 1 opens on the authored warmup", async ({ page }) => {
  await onboardToPath(page, "Maya", WRONG_PROBES);
  await finishDay1(page);
  await openLesson(page);
  await expect(page.getByRole("button", { name: /^Review$/i })).toHaveAttribute("aria-current", "step");
  await expect(page.getByText(/Warm-up 1\//i)).toBeVisible();
  await expect(page.getByRole("heading", { name: "Have you seen this?" })).toBeVisible();
});

test("See-it wrong predict names the newline misconception, then a correct one passes", async ({ page }) => {
  await onboardToPath(page, "Maya", WRONG_PROBES);
  await finishDay1(page);
  await openLesson(page);
  await page.getByRole("button", { name: /^See it$/i }).click();
  await expect(page.getByText(/Run stays locked until you choose/i)).toBeVisible();
  await expect(page.getByRole("button", { name: /^Run$/i })).toHaveCount(0);
  await page.getByRole("button", { name: /^Submit$/i }).first().click();
  await expect(page.getByText(/Pick an answer first/i)).toBeVisible();

  await page.locator("label").filter({ hasText: /^coffee tea$/ }).click();
  await page.getByRole("button", { name: /^Submit$/i }).first().click();
  await expect(page.getByText(/Not yet/i).first()).toBeVisible();
  await expect(page.getByText(/Each print\(\.\.\.\) ends with a newline/i).first()).toBeVisible();

  await page.locator("label").filter({ hasText: /^coffee\ntea$/ }).click();
  await page.getByRole("button", { name: /^Submit$/i }).first().click();
  await expect(page.getByText(/Nice work\.|You predicted the actual output/i).first()).toBeVisible();
});

test("Show me on a completion fills the line and does not count as from-scratch", async ({ page }) => {
  await onboardToPath(page, "Dev", RIGHT_PROBES);
  await finishDay1(page);
  await openLesson(page);
  await page.getByRole("button", { name: /^Try$/i }).click();
  await expect(page.getByText(/Challenge 1 of 3/i)).toBeVisible();
  await page.getByRole("button", { name: /^Submit$/i }).first().click();
  await expect(page.getByText(/A required line is still missing/i)).toBeVisible();

  await clickShowMe(page);
  await expect(page.getByText(/The answer is in the editor|The right answer is filled in/i)).toBeVisible();
  await page.getByTestId("submit-exercise").click();
  await expect(page.getByText(/Those lines are in/i).first()).toBeVisible();

  // The verdict is on screen before IndexedDB/localStorage finishes the write.
  await expect
    .poll(async () => {
      const m = await readStoredLearner<{
        history: { exerciseId?: string; fromScratch?: boolean; hintLevel?: number; correct?: boolean }[];
      }>(page);
      return Boolean(
        m?.history.some(
          (e) => e.exerciseId === "d1-complete" && e.correct === true && e.fromScratch === false && e.hintLevel === 3,
        ),
      );
    })
    .toBe(true);
});

test("Try index and hint resume after reload; the lesson step itself resumes", async ({ page }) => {
  await onboardToPath(page, "Maya", RIGHT_PROBES);
  await finishDay1(page);
  await openLesson(page);
  await page.getByRole("button", { name: /^Try$/i }).click();
  await clickShowMe(page);
  await expect(page.getByText(/The answer is in the editor|The right answer is filled in/i)).toBeVisible();
  await page.getByTestId("submit-exercise").click();
  // Next challenge enables only after this exercise has a passing submit.
  const next = page.getByRole("button", { name: /^Next challenge$/i }).first();
  await expect(next).toBeEnabled();
  await next.click();
  await expect(page.getByText(/Challenge 2 of 3/i)).toBeVisible();
  await page.getByRole("button", { name: /^Hint /i }).click();
  await expect(page.getByText(/Hint 1:/i)).toBeVisible();
  // The hint is on screen before IndexedDB finishes the snapshot write.
  await expect.poll(async () => {
    const m = await readStoredLearner<{ current?: { lesson?: { tryIndex?: number; hintLevel?: number } } }>(page);
    return `${m?.current?.lesson?.tryIndex ?? -1}:${m?.current?.lesson?.hintLevel ?? -1}`;
  }).toBe("1:1");

  await page.reload();
  await expect(page.getByRole("button", { name: /^Try$/i })).toHaveAttribute("aria-current", "step");
  await expect(page.getByText(/Challenge 2 of 3/i)).toBeVisible();
  await expect(page.getByText(/Hint 1:/i)).toBeVisible();
});

test("Today names the lesson step and hides raw ids", async ({ page }) => {
  await onboardToPath(page, "Maya", RIGHT_PROBES);
  await finishDay1(page);
  await openLesson(page);
  await page.getByRole("button", { name: /^See it$/i }).click();
  await page.getByRole("link", { name: /^Today$/i }).click();
  await expect(page.getByText(/left off on the See it step/i)).toBeVisible();
  const body = await page.locator("#main").innerText();
  expect(body).not.toMatch(/\bd\d+-s\d+\b/);
  expect(body).not.toMatch(/\b(see|d1-s3)\b/);
});

test("Day 1 cannot be marked complete with zero passing submits", async ({ page }) => {
  await onboardToPath(page, "Maya", RIGHT_PROBES);
  await finishDay1(page);
  await openLesson(page);
  await page.getByRole("button", { name: /^Recap$/i }).click();
  await expect(page.getByRole("button", { name: /Mark day complete/i })).toBeDisabled();
  await page.getByRole("link", { name: /^Today$/i }).click();
  await expect(page.getByRole("heading", { name: /Day 1 of 30/i })).toBeVisible();
});

test("Calm parks the Day 1 transfer; Push keeps it in core Try", async ({ page }) => {
  test.setTimeout(180_000);
  await onboardToPath(page, "Calm", RIGHT_PROBES);
  await finishDay1(page);
  await openLesson(page);
  await page.getByRole("button", { name: /^Try$/i }).click();
  await expect(page.getByText(/Challenge 1 of 3/i)).toBeVisible();
  await page.getByRole("button", { name: /^Recap$/i }).click();
  await page.getByText(/Level Up \(optional stretch\)/i).click();
  await expect(page.getByText(/Transfer: a different message/i)).toBeVisible();

  await page.evaluate(() => {
    localStorage.clear();
    indexedDB.deleteDatabase("pypath");
  });
  await onboardToPath(page, "Push", RIGHT_PROBES);
  await page.getByRole("radio", { name: /Push/i }).check();
  await finishDay1(page);
  await openLesson(page);
  await page.getByRole("button", { name: /^Try$/i }).click();
  await expect(page.getByText(/Challenge 1 of 4/i)).toBeVisible();
  for (let i = 0; i < 3; i += 1) {
    await clickShowMe(page);
    await expect(page.getByText(/The answer is in the editor|The right answer is filled in/i)).toBeVisible();
    await page.getByTestId("submit-exercise").click();
    const next = page.getByRole("button", { name: /Next challenge/i }).first();
    await expect(next).toBeEnabled({ timeout: 120_000 });
    await next.click();
  }
  await expect(page.getByText(/Transfer: a different message/i)).toBeVisible();
});

test("Day 2 warmup surfaces a due input.str review drill", async ({ page }) => {
  const now = new Date().toISOString();
  await page.addInitScript((model) => {
    localStorage.setItem("pypath.learner.v1", JSON.stringify(model));
  }, {
    version: 1,
    profile: {
      name: "Maya",
      dailyMinutes: 30,
      priorExperience: "none",
      interests: [],
      goal: "learn",
      a11y: { fontScale: 1, reducedMotion: false, highContrast: false, screenReaderHints: false },
    },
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
      { at: now, type: "day-complete", dayId: 1 },
    ],
    checkpoints: {},
    current: { dayId: 2, onboardingComplete: true },
    streak: { daysPracticed: 1, lastPracticeDate: localCalendarDay(), calendar: [localCalendarDay()] },
    settings: { theme: "system", codeFontSize: 14, reducedMotion: false, paceMode: "calm" },
    wins: [],
    editorDrafts: {},
    projectFiles: {},
  });
  await page.goto("/learn/2");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const body = await page.locator("main").innerText();
  expect(/Review:/i.test(body) && /What type does input|Always str|int if you type digits/i.test(body)).toBe(true);
});

test("cold Practice Lab Run boots Python", async ({ page }) => {
  test.setTimeout(180_000);
  await onboardToPath(page, "Maya", RIGHT_PROBES);
  await finishDay1(page);
  await page.goto("/practice");
  await expect(page.getByRole("heading", { name: /Practice lab/i })).toBeVisible();
  for (let i = 0; i < 20; i += 1) {
    if (await page.getByRole("heading", { name: /Sum 1\.\.3/i }).isVisible()) break;
    await page.getByRole("button", { name: /Next drill/i }).click();
  }
  await expect(page.getByRole("heading", { name: /Sum 1\.\.3/i })).toBeVisible();
  await expect(page.getByText(/for loops · \d+ min/)).toBeVisible();
  const lab = await page.locator("main").innerText();
  expect(lab).not.toMatch(/\b(?:input\.str|loop\.for|assign\.eq)\b/);
  const editor = page.locator(".cm-content");
  await editor.click();
  await page.keyboard.type("print(6)");
  const runBtn = page.getByRole("button", { name: /^Run$/i });
  await expect(runBtn).toBeEnabled({ timeout: 120_000 });
  await runBtn.click();
  await expect(page.getByText("Run is unavailable.")).toHaveCount(0);
  await expect(page.locator("pre").filter({ hasText: "6" })).toBeVisible({ timeout: 120_000 });
});

test("tutor sheet closes on Escape and returns focus", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await onboardToPath(page, "Maya", RIGHT_PROBES);
  await finishDay1(page);
  await openLesson(page);
  await page.getByRole("button", { name: /^Tutor$/i }).click();
  const dialog = page.getByRole("dialog", { name: /Tutor/i });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: /Explain more simply/i }).click();
  await expect(dialog.getByText(/print/i).first()).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("button", { name: /^Tutor$/i })).toBeFocused();
});

test("comfort, interests, and reminders persist and change the page", async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { __permCalls: number };
    w.__permCalls = 0;
    const NotificationApi = window.Notification;
    if (!NotificationApi) return;
    NotificationApi.requestPermission = async () => {
      w.__permCalls += 1;
      return "denied";
    };
  });
  await page.goto("/");
  await page.getByLabel(/What should I call you/i).fill("Maya");
  await page.getByRole("checkbox", { name: /^recipes$/i }).check();
  await page.getByText(/Comfort options/i).click();
  await page.getByLabel(/Text size/i).selectOption("1.3");
  await page.getByRole("checkbox", { name: /Reduce motion/i }).check();
  await page.getByRole("checkbox", { name: /Stronger contrast/i }).check();
  await page.getByRole("checkbox", { name: /Extra screen-reader hints/i }).check();
  await page.getByRole("button", { name: /Next: three quick questions/i }).click();
  for (const probe of RIGHT_PROBES) await page.getByRole("button", { name: probe }).click();
  await finishDay1(page);

  await expect(page.getByText(/Curious about recipes/i)).toBeVisible();
  const applied = await page.evaluate(() => {
    const shell = document.querySelector("div.min-h-screen") as HTMLElement | null;
    const root = document.documentElement;
    return {
      fontSize: shell ? getComputedStyle(shell).fontSize : "",
      fontScale: root.style.getPropertyValue("--font-scale"),
      reduce: root.classList.contains("reduce-motion"),
      contrast: root.classList.contains("high-contrast"),
      hints: root.classList.contains("sr-hints"),
    };
  });
  expect(applied.fontSize).toBe("20.8px");
  expect(applied.fontScale).toBe("1.3");
  expect(applied.reduce).toBe(true);
  expect(applied.contrast).toBe(true);
  expect(applied.hints).toBe(true);
  await expect(page.getByText(/Screen-reader hints are on/i)).toBeVisible();

  const callsBefore = await page.evaluate(() => (window as unknown as { __permCalls: number }).__permCalls);
  expect(callsBefore).toBe(0);

  await page.goto("/settings");
  await expect(page.getByRole("heading", { name: /^Settings$/i })).toBeVisible();
  await expect(page.getByText("Daily minutes", { exact: true })).toBeVisible();
  await page.getByRole("combobox", { name: "Theme" }).selectOption("dark");
  await expect.poll(() => page.evaluate(() => document.documentElement.classList.contains("dark"))).toBe(true);
  await expect(page.getByRole("checkbox", { name: /^recipes$/i })).toBeChecked();
  await page.getByRole("checkbox", { name: /^games$/i }).check();
  await page.getByLabel(/Text size/i).selectOption("1");
  await page.getByRole("checkbox", { name: /Stronger contrast/i }).uncheck();
  await page.getByLabel(/Preferred hour/i).fill("8");
  await page.getByRole("button", { name: /Turn on a browser reminder/i }).click();
  await expect(page.getByText(/blocked|denied|not available/i)).toBeVisible();
  const callsAfter = await page.evaluate(() => (window as unknown as { __permCalls: number }).__permCalls);
  expect(callsAfter).toBe(1);

  await page.reload();
  await expect(page.getByRole("checkbox", { name: /^games$/i })).toBeChecked();
  await expect(page.getByLabel(/Preferred hour/i)).toHaveValue("8");
  await expect.poll(() => page.evaluate(() => document.documentElement.classList.contains("high-contrast"))).toBe(false);
  await expect.poll(() => page.evaluate(() => document.documentElement.style.getPropertyValue("--font-scale"))).toBe("1");

  await page.setViewportSize({ width: 320, height: 720 });
  const fit = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
  expect(fit).toBe(true);

  await page.goto("/today");
  await expect(page.getByText(/Curious about recipes and games/i)).toBeVisible();
});

test("bad import is rejected and reset returns to onboarding", async ({ page }) => {
  await onboardToPath(page, "Maya", RIGHT_PROBES);
  await finishDay1(page);
  await page.goto("/settings");
  await page.locator('input[type="file"]').setInputFiles({
    name: "evil.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({ version: 1, history: "nope" })),
  });
  await expect(page.getByText(/does not look like a PyPath export/i)).toBeVisible();
  await expect(page.getByRole("heading", { name: /^Settings$/i })).toBeVisible();

  page.once("dialog", (d) => void d.accept());
  await page.getByRole("button", { name: /Reset all progress/i }).click();
  await expect(page.getByRole("heading", { name: /Welcome to PyPath/i })).toBeVisible();
});

test("reference search, roadmap jump, and projects all open", async ({ page }) => {
  await onboardToPath(page, "Maya", RIGHT_PROBES);
  await finishDay1(page);

  await page.goto("/reference");
  await page.getByLabel(/^Search$/i).fill("input()");
  await expect(page.getByRole("heading", { name: "input()", level: 2 })).toBeVisible();
  await expect(page.getByText(/Always returns a string/i)).toBeVisible();

  await page.goto("/roadmap");
  await expect(page.getByText(/^Locked$/).first()).toBeVisible();
  await page.goto("/learn/30");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByText(/That day is not in this pack/i)).toHaveCount(0);

  await page.goto("/projects");
  await expect(page.getByRole("heading", { name: /^Projects$/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /Open project/i }).first()).toBeVisible();
});

test("320px shell does not page-scroll sideways, but Settings starts off-screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await onboardToPath(page, "Maya", RIGHT_PROBES);
  await finishDay1(page);
  const fit = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
  expect(fit).toBe(true);

  const settings = page.getByRole("navigation", { name: /Primary mobile/i }).getByRole("link", { name: /^Settings$/i });
  const box = await settings.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.x).toBeGreaterThan(320);

  const fontSize = await settings.evaluate((el) => getComputedStyle(el).fontSize);
  expect(fontSize).toBe("12px");

  await settings.scrollIntoViewIfNeeded();
  await settings.click();
  await expect(page.getByRole("heading", { name: /^Settings$/i })).toBeVisible();
});

test("wrong blank program is named, then a correct one passes", async ({ page }) => {
  test.setTimeout(180_000);
  await onboardToPath(page, "Maya", WRONG_PROBES);
  await finishDay1(page);
  await openLesson(page);
  await page.getByRole("button", { name: /^Try$/i }).click();
  for (let i = 0; i < 2; i += 1) {
    await clickShowMe(page);
    await expect(page.getByText(/The answer is in the editor|The right answer is filled in/i)).toBeVisible();
    await page.getByTestId("submit-exercise").click();
    const next = page.getByRole("button", { name: /Next challenge/i }).first();
    await expect(next).toBeEnabled();
    await next.click();
  }
  await expect(page.getByRole("heading", { name: /Your first blank editor/i })).toBeVisible();

  const editor = page.locator(".cm-content");
  await editor.click();
  await page.keyboard.type('print("nope")');
  await page.getByRole("button", { name: /^Submit$/i }).first().click();
  await expect(page.getByText(/Not yet/i).first()).toBeVisible({ timeout: 120_000 });
  await expect(page.getByText(/Fail|Expected|Actual|test failed|errored/i).first()).toBeVisible();

  await page.getByRole("button", { name: /^Reset$/i }).click();
  await editor.click();
  await page.keyboard.press("Control+A");
  await page.keyboard.press("Backspace");
  await page.keyboard.type('print("Hello, PyPath")\nprint("Ready")');
  await page.getByRole("button", { name: /^Submit$/i }).first().click();
  await expect(page.getByText(/Your code matched the hidden tests/i).first()).toBeVisible({ timeout: 60_000 });
});

test("inline input() accepts a line on Day 4 Make", async ({ page }) => {
  test.setTimeout(180_000);
  const now = new Date().toISOString();
  await page.addInitScript((model) => {
    localStorage.setItem("pypath.learner.v1", JSON.stringify(model));
  }, {
    version: 1,
    profile: {
      name: "InputTester",
      dailyMinutes: 30,
      priorExperience: "none",
      interests: [],
      goal: "test",
      a11y: { fontScale: 1, reducedMotion: false, highContrast: false, screenReaderHints: false },
    },
    concepts: {},
    history: [{ at: now, type: "onboarded", detail: "InputTester" }],
    checkpoints: {},
    current: {
      dayId: 4,
      onboardingComplete: true,
      lesson: {
        dayId: 4,
        step: "make",
        completedExerciseIds: [],
        drafts: { "4:d4-make": "name = input()\nprint('Hi', name)" },
        answers: {},
        tutorLog: [],
        startedAt: now,
        lastActiveAt: now,
        minutesSpent: 1,
        warmupDone: true,
        predictedExampleIds: [],
      },
    },
    streak: { daysPracticed: 1, lastPracticeDate: localCalendarDay(), calendar: [localCalendarDay()] },
    settings: { theme: "system", codeFontSize: 14, reducedMotion: false, paceMode: "calm" },
    wins: [],
    editorDrafts: {},
    projectFiles: {},
  });
  await page.goto("/learn/4");
  await expect(page.getByRole("heading", { name: /Your two numbers/i })).toBeVisible({ timeout: 30_000 });
  const runBtn = page.getByRole("button", { name: /^Run$/i });
  await expect(runBtn).toBeEnabled({ timeout: 120_000 });
  await runBtn.click();
  const prompt = page.getByTestId("inline-input");
  await expect(prompt).toBeVisible({ timeout: 60_000 });
  await prompt.fill("Maya");
  await page.getByTestId("inline-input-send").click();
  await expect(page.getByText(/Hi Maya/i)).toBeVisible({ timeout: 60_000 });
});
