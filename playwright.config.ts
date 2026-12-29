import { defineConfig, devices } from "@playwright/test";

/** A browser that is already installed. Without it Playwright uses the one from `npx playwright install chromium`. */
const executablePath = process.env.PYPATH_CHROMIUM || undefined;
const chrome = { ...devices["Desktop Chrome"], launchOptions: { executablePath } };

const APP = "http://127.0.0.1:4173";
/** The same build as the public demo, served without headers from a sub-folder, the way GitHub Pages does it. */
const PAGES = "http://127.0.0.1:4174/pypath-demo/";
const ONLY_PAGES = process.env.PYPATH_E2E === "pages";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 4 : 3,
  timeout: 120_000,
  expect: { timeout: 10_000 },
  reporter: process.env.CI ? [["github"], ["list"], ["html", { open: "never" }]] : "list",
  use: { trace: "on-first-retry", screenshot: "only-on-failure" },
  webServer: [
    {
      command: "npm run build && npm run preview",
      url: APP,
      reuseExistingServer: !process.env.CI,
      timeout: 180_000,
    },
    {
      command: "npm run build:pages && npm run preview:pages",
      url: PAGES,
      reuseExistingServer: !process.env.CI,
      timeout: 180_000,
    },
  ].slice(ONLY_PAGES ? 1 : 0),
  projects: [
    {
      name: "app",
      // These specs replace network answers, which a service worker would hide from them.
      use: { ...chrome, baseURL: APP, serviceWorkers: "block" as const },
      testIgnore: /pages\//,
    },
    { name: "pages", use: { ...chrome, baseURL: PAGES }, testMatch: /pages\/.*\.spec\.ts/ },
  ].slice(ONLY_PAGES ? 1 : 0),
});
