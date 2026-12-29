import { setRunnerProgress } from "../store/app-store";

/** Day body only. Hover-safe: does not start the Python runtime download. */
export function prefetchDay(dayId: number): void {
  if (dayId < 1 || dayId > 30) return;
  void import("../content/day-loader").then(({ loadDay }) => loadDay(dayId));
}

/**
 * Start the Pyodide worker. `init` dedupes, so the lesson page joins the same boot
 * if the learner already pressed the Today call-to-action.
 */
export function prefetchPython(): void {
  void import("../runner/pyodide-adapter").then(({ runnerAdapter }) => {
    void runnerAdapter.init((p) => setRunnerProgress({ fraction: p.fraction, message: p.message }));
  });
}
