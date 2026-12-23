import type { Exercise, ExerciseKind } from "../interfaces/content";
import type { RunnerStatusKind, RunResult } from "../interfaces/runner";
import { FALLBACK_COPY } from "../runner/fallback";
import { explainCoverage } from "../tutor/grade";

export const SLOW_PYTHON_DETAIL =
  "Python is still starting. The first load can take a minute, and your code is saved. Submit again when Run is ready. Prediction, Parsons, traces, and explanations still work.";

/** Shown when Submit is clicked before the runtime is ready. The check is queued, not dropped. */
export const QUEUED_PYTHON_DETAIL =
  "Python is still starting. The first load can take a minute, and your code is saved. This check will run as soon as Run is ready. Prediction, Parsons, traces, and explanations still work.";

export const UNAVAILABLE_PYTHON_DETAIL =
  "Run is unavailable, so this code was not graded. Your code is saved. Prediction, Parsons, traces, and explanations still work.";

export const EMPTY_CODE_DETAIL =
  "Write some Python first, then Run or Submit. Your draft is saved on this device.";

export type VerdictTone = "grade" | "blocked" | "empty";

export function isRunnableExercise(kind: ExerciseKind): boolean {
  return kind === "blank" || kind === "fix-bug" || kind === "modify";
}

export function choiceList(ex: Exercise) {
  return ex.predict?.choices ?? ex.choices ?? [];
}

/** Persistent note for code exercises while Python is down or still downloading. */
export function runnerBanner(kind: RunnerStatusKind, reason?: string): string | null {
  if (kind === "unavailable") {
    if (reason && !FALLBACK_COPY.includes(reason)) return `${FALLBACK_COPY} Details: ${reason}`;
    return FALLBACK_COPY;
  }
  if (kind === "idle" || kind === "loading") {
    return "Python is loading. Prediction, Parsons, traces, and explanations still work. Your code is saved until Run is available.";
  }
  return null;
}

export function shellGap(ex: Exercise): string | null {
  if ((ex.kind === "predict" || ex.kind === "mcq") && choiceList(ex).length === 0) {
    return "This question has no choices yet.";
  }
  if (ex.kind === "parsons" && !ex.parsons?.blocks.length) {
    return "This puzzle has no lines yet.";
  }
  if (ex.kind === "trace" && (!ex.trace || Object.keys(ex.trace.finalLocals).length === 0)) {
    return "This trace has no values to fill in.";
  }
  return null;
}

/** Shuffle Parsons lines, but don't hand the learner the solution order when another order exists. */
export function shuffleAvoidingSolution(ids: string[], solution: string[], random: () => number = Math.random): string[] {
  const order = [...ids];
  for (let i = order.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const tmp = order[i]!;
    order[i] = order[j]!;
    order[j] = tmp;
  }
  if (order.length > 1 && order.join("\0") === solution.join("\0")) {
    const tmp = order[0]!;
    order[0] = order[1]!;
    order[1] = tmp;
  }
  return order;
}

/** One stuck nudge per attempt — the 30s poll must not repeat it. */
export function shouldPingStuck(minutesOnStep: number, fails: number, alreadyPinged: boolean): boolean {
  return !alreadyPinged && minutesOnStep >= 4 && fails >= 1;
}

export function codeVerdictDetail(passed: boolean, result: RunResult): string {
  if (passed) {
    return result.tests?.length ? "Your code matched the hidden tests." : "That run finished without an error.";
  }
  if (result.timedOut) return result.stderr.trim() || "The run was stopped.";
  if (result.tests?.some((t) => !t.passed)) return "A test failed — compare Expected and Actual in Output.";
  if (result.stderr.trim()) return "The run hit an error — see Output for the details.";
  return "A test failed or the run errored — check Output below.";
}

export function explainBackStatus(text: string, ideas: string[]): string {
  if (!text.trim()) return "Write a sentence first. Mentioned ideas show up here after you type.";
  const { covered, missing } = explainCoverage(text, ideas);
  if (!missing.length) return `Key ideas you touched: ${covered.join(", ")} — you touched every idea.`;
  if (covered.length === 0) {
    return "Key ideas you touched: none yet — say what happens, and where, in your own words.";
  }
  return `Key ideas you touched: ${covered.join(", ")} — still open: ${missing.join(", ")}.`;
}

export interface ExplainBackResult {
  passed: boolean;
  covered: string[];
  missing: string[];
  detail: string;
}

/**
 * Grade the recap's explain-it-back answer. It is the same bar the `explain`
 * exercise uses (two key ideas, or one when only one is named), but the message
 * tells the learner which idea they already have and which one is missing —
 * "wrong" is not useful feedback for prose.
 */
export function gradeExplainBack(text: string, ideas: string[]): ExplainBackResult {
  const trimmed = text.trim();
  if (!trimmed) {
    return {
      passed: false,
      covered: [],
      missing: ideas,
      detail: "Write a sentence or two first, then check it.",
    };
  }
  const coverage = explainCoverage(trimmed, ideas);
  if (coverage.passed) {
    return {
      passed: true,
      covered: coverage.covered,
      missing: coverage.missing,
      detail: `That is a complete explanation. You connected ${coverage.covered.join(" and ")}. You can move on.`,
    };
  }
  if (coverage.covered.length > 0) {
    return {
      passed: false,
      covered: coverage.covered,
      missing: coverage.missing,
      detail: `You explained ${coverage.covered.join(", ")}. A complete answer also needs ${coverage.missing.join(" and ")}.`,
    };
  }
  const detail =
    trimmed.length < 16
      ? "A few words is enough. Say what the computer does with the words, and where they show up. You do not need a long paragraph."
      : "I can tell you are trying. Say what the computer does with the words, and where those words appear. One or two sentences is enough.";
  return {
    passed: false,
    covered: [],
    missing: coverage.missing,
    detail,
  };
}
