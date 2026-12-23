import { localCalendarDay } from "./local-day";
import { test, expect } from "@playwright/test";
import { CONTENT_SECURITY_POLICY, PRODUCTION_HEADERS } from "../security-headers";
import { waitForPythonStatus } from "./python-ready";

// A CORS-enabled third-party file. Only the CSP can block it, because the
// app no longer allowlists any remote script origin.
const OFF_PATH_URL = "https://cdn.jsdelivr.net/npm/left-pad@1.3.0/package.json";

test.describe("Content-Security-Policy", () => {
  test("is served and blocks off-allowlist fetches from the page", async ({ page }) => {
    const res = await page.goto("/");
    const csp = res?.headers()["content-security-policy"] ?? "";
    expect(csp).toBe(CONTENT_SECURITY_POLICY);
    expect(csp).toContain("style-src 'self' 'unsafe-inline'");
    const scriptSrc = csp.split(";").map((part) => part.trim()).find((part) => part.startsWith("script-src")) ?? "";
    expect(scriptSrc).toBe("script-src 'self' 'wasm-unsafe-eval'");
    expect(scriptSrc).not.toMatch(/'unsafe-inline'|'unsafe-eval'/);
    expect(csp).not.toContain("cdn.jsdelivr.net");
    expect(res?.headers()["x-content-type-options"]).toBe(PRODUCTION_HEADERS["X-Content-Type-Options"]);
    expect(res?.headers()["x-frame-options"]).toBe("DENY");
    expect(res?.headers()["referrer-policy"]).toBe("no-referrer");

    const outcome = await page.evaluate(async (url) => {
      try {
        await fetch(url);
        return "fetched";
      } catch {
        return "blocked";
      }
    }, OFF_PATH_URL);
    expect(outcome).toBe("blocked");
  });

  test("Python still runs under the CSP, but learner code cannot fetch off-allowlist URLs", async ({ page }) => {
    const now = new Date().toISOString();
    const code = [
      "import js",
      "try:",
      `    await js.fetch("${OFF_PATH_URL}")`,
      "    print('CSP-' + 'LEAKED')",
      "except Exception:",
      "    print('CSP-' + 'BLOCKED')",
    ].join("\n");
    const model = {
      version: 1,
      profile: {
        name: "CspTester",
        dailyMinutes: 45,
        priorExperience: "none",
        interests: [],
        goal: "test",
        a11y: { fontScale: 1, reducedMotion: false, highContrast: false, screenReaderHints: false },
      },
      concepts: {},
      history: [{ at: now, type: "onboarded", detail: "CspTester" }],
      checkpoints: {},
      current: { dayId: 1, onboardingComplete: true },
      streak: { daysPracticed: 1, lastPracticeDate: localCalendarDay(), calendar: [localCalendarDay()] },
      settings: { theme: "system", codeFontSize: 14, reducedMotion: false, paceMode: "calm" },
      wins: [],
      editorDrafts: {},
      projectFiles: {},
    };
    await page.addInitScript((m) => {
      localStorage.setItem("pypath.learner.v1", JSON.stringify(m));
      try {
        indexedDB.deleteDatabase("pypath");
      } catch {
        /* ignore */
      }
    }, model);

    // Only the Lesson page boots the runner; then move to Practice client-side to keep it.
    await page.goto("/learn/1");
    await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Practice" }).click();
    await expect(page.getByRole("heading", { name: /Practice lab/i })).toBeVisible({ timeout: 30000 });
    // Practice opens on prediction drills. The pager Next drill is enabled until the
    // last drill. Stop at the first code drill (data-python-status) and never click
    // a disabled Next.
    const nextDrill = page.getByRole("button", { name: "Next drill", exact: true, disabled: false });
    for (let n = 0; n < 20 && (await page.locator("[data-python-status]").count()) === 0; n += 1) {
      await expect(nextDrill, "code drill should appear while Next drill is still enabled").toBeVisible();
      await nextDrill.click();
    }
    await waitForPythonStatus(page, "ready");
    const editor = page.getByRole("textbox", { name: "Python editor" });
    await expect(editor).toBeVisible();
    const runBtn = page.getByRole("button", { name: /^Run$/i });
    await expect(runBtn).toBeEnabled();
    await expect(page.getByText(/Python is loading/i)).toHaveCount(0);

    await editor.click();
    await page.keyboard.press("ControlOrMeta+A");
    await page.keyboard.press("Delete");
    await page.keyboard.insertText(code);
    await runBtn.click();

    await expect(page.getByText("CSP-BLOCKED")).toBeVisible({ timeout: 60000 });
    await expect(page.getByText("CSP-LEAKED")).toHaveCount(0);
  });
});
