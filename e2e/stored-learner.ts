import type { Page } from "@playwright/test";

/**
 * `pypath.learner.v1` is a `{ kind: "pypath-storage", model }` envelope.
 * Legacy seeds wrote the learner object itself.
 */
export async function readStoredLearner<T>(page: Page): Promise<T | null> {
  return page.evaluate(() => {
    const raw = localStorage.getItem("pypath.learner.v1");
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw) as { kind?: string; model?: unknown };
      if (
        parsed &&
        typeof parsed === "object" &&
        parsed.kind === "pypath-storage" &&
        parsed.model &&
        typeof parsed.model === "object"
      ) {
        return parsed.model as T;
      }
      return parsed as T;
    } catch {
      return null;
    }
  });
}
