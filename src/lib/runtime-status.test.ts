import { describe, expect, it } from "vitest";
import { showRuntimeStatus } from "./runtime-status";

describe("showRuntimeStatus", () => {
  const loading = { fraction: 0.15, message: "Downloading Python runtime…" };

  it("shows an in-progress runtime message on lesson and practice", () => {
    expect(showRuntimeStatus(loading, "/learn/1")).toBe(true);
    expect(showRuntimeStatus(loading, "/practice")).toBe(true);
  });

  it("leaves Today to its own progress line", () => {
    expect(showRuntimeStatus(loading, "/today")).toBe(false);
  });

  it("hides a finished runtime so the message does not stick", () => {
    expect(showRuntimeStatus({ fraction: 1, message: "Python is ready." }, "/learn/1")).toBe(false);
    expect(showRuntimeStatus(null, "/practice")).toBe(false);
    expect(showRuntimeStatus({ fraction: 0.4, message: "   " }, "/practice")).toBe(false);
  });
});
