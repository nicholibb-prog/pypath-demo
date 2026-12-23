import type { RunResult, TestResult } from "../interfaces/runner";
import { STDOUT_LIMIT } from "./constants";

/** Compare stdout the way the grader and the worker both do. */
export function normalizeOut(s: string) {
  return s.replace(/\r\n/g, "\n").replace(/[ \t]+$/gm, "").trimEnd();
}

/**
 * One input() line per row. A final newline is the line ending, not an extra blank read.
 * A blank line in the middle is kept.
 */
export function splitStdin(stdin: string): string[] {
  if (stdin === "") return [];
  const lines = stdin.replace(/\r\n/g, "\n").split("\n");
  if (lines[lines.length - 1] === "") lines.pop();
  return lines;
}

/** Drop a trailing empty row from a textarea that ends with Enter. */
export function normalizeInputLines(lines: string[]): string[] {
  if (lines.length > 0 && lines[lines.length - 1] === "") return lines.slice(0, -1);
  return lines;
}

export function capOutput(text: string, limit = STDOUT_LIMIT): { text: string; truncated: boolean } {
  if (text.length <= limit) return { text, truncated: false };
  return { text: `${text.slice(0, limit)}\n… output truncated`, truncated: true };
}

export function classifyStderr(stderr: string): RunResult["exitError"] {
  if (!stderr.trim()) return undefined;
  const lineMatch = [...stderr.matchAll(/line (\d+)/g)].pop();
  const line = lineMatch ? Number(lineMatch[1]) : undefined;
  let type: NonNullable<RunResult["exitError"]>["type"] = "other";
  if (/SyntaxError|IndentationError|TabError/i.test(stderr)) type = "syntax";
  else if (/KeyboardInterrupt|timed out/i.test(stderr)) type = "timeout";
  else if (/Error/i.test(stderr)) type = "runtime";
  return { type, message: stderr.trim().split("\n").slice(-1)[0] ?? stderr, line, traceback: stderr };
}

export interface ScoreRun {
  stdout: string;
  stderr: string;
  exitError?: RunResult["exitError"];
  timedOut: boolean;
  cancelled: boolean;
}

export interface ScoreSpec {
  id: string;
  stdin?: string;
  expectedStdout?: string;
  expectedStdoutContains?: string[];
}

/** Hidden tests: a crash does not pass just because stdout happens to match. Equality and contains both apply. */
export function scoreTest(spec: ScoreSpec, run: ScoreRun): TestResult {
  const fatal = Boolean(run.timedOut || run.cancelled || (run.exitError && run.exitError.type !== "other"));
  let passed = !fatal;
  let expected: string | undefined;
  if (spec.expectedStdout !== undefined) {
    passed = passed && normalizeOut(run.stdout) === normalizeOut(spec.expectedStdout);
    expected = spec.expectedStdout;
  }
  if (spec.expectedStdoutContains) {
    passed = passed && spec.expectedStdoutContains.every((needle) => run.stdout.includes(needle));
    const contains = spec.expectedStdoutContains.join(" AND ");
    expected = expected !== undefined ? `${expected} AND contains ${contains}` : contains;
  }
  return {
    id: spec.id,
    passed,
    stdin: spec.stdin,
    expected,
    actual: fatal && run.stderr ? run.stderr : run.stdout,
    error: run.exitError?.message,
  };
}

export function summarizeTestRuns(
  tests: TestResult[],
  runs: Pick<RunResult, "truncated" | "timedOut" | "cancelled" | "needsInput" | "durationMs" | "stderr">[],
): RunResult {
  const failed = tests.filter((t) => !t.passed);
  const stderr =
    failed
      .map((t) => t.error ?? "")
      .filter(Boolean)
      .join("\n") || runs.map((r) => r.stderr).filter(Boolean).join("\n");
  const last = tests[tests.length - 1];
  return {
    ok: tests.length > 0 && tests.every((t) => t.passed),
    stdout: last?.actual ?? "",
    stderr,
    truncated: runs.some((r) => r.truncated),
    timedOut: runs.some((r) => r.timedOut),
    cancelled: runs.some((r) => r.cancelled),
    tests,
    durationMs: runs.reduce((sum, r) => sum + r.durationMs, 0),
    needsInput: runs.some((r) => r.needsInput),
    inputPrompt: runs.some((r) => r.needsInput) ? "Program is waiting for input()" : undefined,
  };
}

export function cancelledRunResult(message = "Stopped."): RunResult {
  return {
    ok: false,
    stdout: "",
    stderr: message,
    truncated: false,
    timedOut: false,
    cancelled: true,
    durationMs: 0,
  };
}
