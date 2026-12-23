import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  globalSetup: "./e2e/global-setup.ts",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 2,
  timeout: 180_000,
  expect: { timeout: 10_000 },
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: "http://127.0.0.1:4173",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  webServer: {
    // Build first so a clean checkout does not preview a missing dist as 404.
    command: "npm run build && npm run preview",
    url: "http://127.0.0.1:4173",
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
      testIgnore: [/security-csp\.spec\.ts/, /acceptance-journey\.spec\.ts/],
    },
    {
      // Cold Pyodide (CDN download + wasm compile) can take several minutes.
      // Keep the default 180s timeout for every other spec.
      name: "chromium-pyodide",
      use: { ...devices["Desktop Chrome"] },
      testMatch: [/security-csp\.spec\.ts/, /acceptance-journey\.spec\.ts/],
      timeout: 720_000,
    },
  ],
});
