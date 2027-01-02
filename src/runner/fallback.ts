import type { RunResult } from "../interfaces/runner";

export function fallbackRunResult(reason: string): RunResult {
  return {
    ok: false,
    stdout: "",
    stderr: reason,
    truncated: false,
    timedOut: false,
    cancelled: false,
    durationMs: 0,
    blocked: true,
  };
}

export const FALLBACK_COPY =
  "Run is unavailable in this browser. Python needs a Web Worker and a first-time download of the runtime (about 14 MB). Prediction questions, Parsons puzzles, traces, and explanations still work. Your code is saved and will run when Python is available.";
