import { expect, type Locator, type Page } from "@playwright/test";

/**
 * Cold Pyodide download + compile. A QA probe on this VM saw Run enable
 * around four minutes, so the wait sits above that and below the
 * chromium-pyodide project timeout.
 */
export const PYTHON_READY_TIMEOUT_MS = 480_000;

type Scope = Page | Locator;

/** Run button on a code exercise. `data-python-status` is idle | loading | ready | running | unavailable. */
export function pythonStatus(scope: Scope, status?: "ready" | "unavailable" | "loading" | "idle" | "running") {
  const selector = status ? `[data-python-status="${status}"]` : "[data-python-status]";
  return scope.locator(selector);
}

export async function waitForPythonStatus(
  scope: Scope,
  status: "ready" | "unavailable",
  timeout = status === "ready" ? PYTHON_READY_TIMEOUT_MS : 30_000,
) {
  await expect(pythonStatus(scope, status).first()).toBeVisible({ timeout });
}
