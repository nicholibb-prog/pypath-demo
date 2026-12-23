import { describe, expect, it } from "vitest";
import {
  capOutput,
  classifyStderr,
  normalizeInputLines,
  normalizeOut,
  scoreTest,
  splitStdin,
  summarizeTestRuns,
} from "./harness";

const clean = { stderr: "", timedOut: false, cancelled: false };

describe("splitStdin", () => {
  it("treats a trailing newline as the end of the last line", () => {
    expect(splitStdin("left\n")).toEqual(["left"]);
    expect(splitStdin("bridge\nleft\n")).toEqual(["bridge", "left"]);
    expect(splitStdin("a\r\nb\r\n")).toEqual(["a", "b"]);
  });

  it("keeps a blank line in the middle and an empty queue for empty stdin", () => {
    expect(splitStdin("a\n\nb")).toEqual(["a", "", "b"]);
    expect(splitStdin("")).toEqual([]);
  });

  it("drops only a trailing empty row from queued lines", () => {
    expect(normalizeInputLines(["Maya", ""])).toEqual(["Maya"]);
    expect(normalizeInputLines(["a", "", "b"])).toEqual(["a", "", "b"]);
  });
});

describe("scoreTest", () => {
  it("matches stdout after trailing spaces and CRLF", () => {
    const scored = scoreTest(
      { id: "t", expectedStdout: "Hello, PyPath\nReady\n" },
      { ...clean, stdout: "Hello, PyPath  \r\nReady\r\n" },
    );
    expect(scored.passed).toBe(true);
    expect(normalizeOut("Hello, PyPath  \r\nReady\r\n")).toBe("Hello, PyPath\nReady");
  });

  it("requires every contains needle and still checks exact stdout when both are set", () => {
    const both = scoreTest(
      { id: "t", expectedStdout: "1\n2\n", expectedStdoutContains: ["1", "2"] },
      { ...clean, stdout: "1\n2\n" },
    );
    expect(both.passed).toBe(true);
    const missingNeedle = scoreTest(
      { id: "t", expectedStdout: "1\n2\n", expectedStdoutContains: ["1", "9"] },
      { ...clean, stdout: "1\n2\n" },
    );
    expect(missingNeedle.passed).toBe(false);
    const wrongExact = scoreTest(
      { id: "t", expectedStdout: "1\n2\n", expectedStdoutContains: ["1"] },
      { ...clean, stdout: "1\n" },
    );
    expect(wrongExact.passed).toBe(false);
  });

  it("fails a crash even when stdout matches", () => {
    const scored = scoreTest(
      { id: "t", expectedStdout: "hi\n" },
      {
        stdout: "hi\n",
        stderr: 'File "main.py", line 2\nZeroDivisionError: division by zero',
        exitError: classifyStderr('File "main.py", line 2\nZeroDivisionError: division by zero'),
        timedOut: false,
        cancelled: false,
      },
    );
    expect(scored.passed).toBe(false);
    expect(scored.error).toMatch(/ZeroDivisionError/);
  });

  it("fails a timeout and a cancel", () => {
    expect(scoreTest({ id: "t", expectedStdout: "" }, { ...clean, stdout: "", timedOut: true }).passed).toBe(false);
    expect(scoreTest({ id: "t" }, { ...clean, stdout: "", cancelled: true }).passed).toBe(false);
  });

  it("passes a clean run when the test only asks that it ran", () => {
    expect(scoreTest({ id: "t" }, { ...clean, stdout: "" }).passed).toBe(true);
  });
});

describe("classifyStderr and capOutput", () => {
  it("labels syntax, runtime, and timeout", () => {
    const syntax = classifyStderr("SyntaxError: invalid syntax");
    const runtime = classifyStderr('File "main.py", line 4\nNameError: name');
    const timeout = classifyStderr("KeyboardInterrupt");
    expect(syntax?.type).toBe("syntax");
    expect(runtime?.line).toBe(4);
    expect(timeout?.type).toBe("timeout");
    expect(classifyStderr("")).toBeUndefined();
  });

  it("caps long stdout once", () => {
    const capped = capOutput("x".repeat(25), 10);
    expect(capped.truncated).toBe(true);
    expect(capped.text.startsWith("x".repeat(10))).toBe(true);
    expect(capped.text.endsWith("output truncated")).toBe(true);
  });
});

describe("summarizeTestRuns", () => {
  it("keeps timeout and a failed test visible on the combined result", () => {
    const summary = summarizeTestRuns(
      [
        { id: "a", passed: true, actual: "ok\n" },
        { id: "b", passed: false, actual: "", error: "KeyboardInterrupt" },
      ],
      [
        { truncated: false, timedOut: false, cancelled: false, needsInput: false, durationMs: 10, stderr: "" },
        { truncated: false, timedOut: true, cancelled: true, needsInput: false, durationMs: 5000, stderr: "KeyboardInterrupt" },
      ],
    );
    expect(summary.ok).toBe(false);
    expect(summary.timedOut).toBe(true);
    expect(summary.cancelled).toBe(true);
    expect(summary.stderr).toContain("KeyboardInterrupt");
    expect(summary.durationMs).toBe(5010);
  });
});
