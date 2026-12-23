import { describe, expect, it } from "vitest";
import { FALLBACK_COPY, fallbackRunResult } from "./fallback";

describe("fallback runner", () => {
  it("returns a failed run that preserves the reason and does not look like a timeout", () => {
    const result = fallbackRunResult("Worker failed to start");
    expect(result).toEqual({
      ok: false,
      stdout: "",
      stderr: "Worker failed to start",
      truncated: false,
      timedOut: false,
      cancelled: false,
      durationMs: 0,
      blocked: true,
    });
  });

  it("tells the learner which exercises still work offline", () => {
    expect(FALLBACK_COPY).toMatch(/Prediction questions, Parsons puzzles, traces, and explanations still work/);
    expect(FALLBACK_COPY).toMatch(/code is saved/);
  });
});
