import type { Exercise } from "../interfaces/content";
import type { RunResult } from "../interfaces/runner";
import { FALLBACK_COPY } from "../runner/fallback";
import { normalizeOut } from "../runner/harness";

export { normalizeOut };

const CODE_KINDS = new Set<Exercise["kind"]>(["blank", "fix-bug", "modify"]);

export function isCodeExercise(kind: Exercise["kind"]): boolean {
  return CODE_KINDS.has(kind);
}

/** Non-code kinds stay usable when Pyodide cannot start. */
export const NON_CODE_KINDS = ["predict", "mcq", "explain", "parsons", "trace", "completion"] as const;

export function explainKeys(ex: Exercise): string[] {
  if (ex.keywordRule && ex.keywordRule.length > 0) return ex.keywordRule;
  if (ex.explainBack?.keyIdeas && ex.explainBack.keyIdeas.length > 0) return ex.explainBack.keyIdeas;
  return [];
}

/** Compare trace answers loosely: spacing, quote style, and True/False/None casing. */
export function normalizeTraceValue(raw: string): string {
  return raw
    .trim()
    .replace(/"/g, "'")
    .replace(/\s+/g, "")
    .replace(/\btrue\b/gi, "True")
    .replace(/\bfalse\b/gi, "False")
    .replace(/\bnone\b/gi, "None");
}

/**
 * Everyday words a beginner uses for a key idea. Matching is on the idea, so
 * "monitor" can cover "screen" without making every sentence pass.
 */
const IDEA_PARAPHRASES: Record<string, readonly string[]> = {
  instruction: ["command", "commands"],
  screen: ["monitor", "display", "window"],
  quotes: ["quote", "quotes", "quotation", "quotations"],
  shows: ["show", "shows", "showing", "appear", "appears"],
  output: ["screen", "monitor", "panel"],
  text: ["word", "words", "message", "characters"],
  print: ["prints", "printed"],
  input: ["keyboard", "typed", "typing"],
};

function paraphraseHit(text: string, alias: string): boolean {
  if (alias.includes(" ")) return text.toLowerCase().includes(alias);
  return new RegExp(`\\b${alias}\\b`, "i").test(text);
}

/** Keyword hit. Punctuated ideas such as copy() also match the bare word. */
export function ideaMentioned(text: string, idea: string): boolean {
  const lower = text.toLowerCase();
  const needle = idea.toLowerCase();
  if (lower.includes(needle)) return true;
  if (/[^a-z0-9]/i.test(idea)) {
    const stem = needle.replace(/[^a-z0-9]+/g, "");
    if (stem.length >= 3 && new RegExp(`\\b${stem}\\b`, "i").test(text)) return true;
  }
  const aliases = IDEA_PARAPHRASES[needle] ?? [];
  return aliases.some((alias) => paraphraseHit(text, alias));
}

/** Drop comments, so a note such as "# missing: x = 1" never counts as the learner's code. A # inside quotes stays. */
export function withoutComments(code: string): string {
  return code.replace(/("""|''')[\s\S]*?\1|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|#[^\n]*/g, (part) =>
    part.startsWith("#") ? "" : part,
  );
}

function compactCode(s: string): string {
  return withoutComments(s).replace(/\r\n/g, "\n").replace(/'/g, '"').replace(/\s+/g, "");
}

function sameIds(order: string[], solution: string[]): boolean {
  return order.length === solution.length && order.every((id, i) => id === solution[i]);
}

/** The usual order, or another one that works just as well. */
export function acceptedOrders(ex: Exercise): string[][] {
  return ex.parsons ? [ex.parsons.solution, ...(ex.parsons.alternatives ?? [])] : [];
}

/** What the task asked for in the code itself, when the output alone cannot show it. Returns the first rule not met. */
export function unmetCodeRule(ex: Exercise | undefined, code: string): string | undefined {
  const source = withoutComments(code);
  return ex?.codeRules?.find((rule) => !new RegExp(rule.mustMatch).test(source))?.message;
}

function gradeChoice(
  choice: { correct?: boolean; misconceptionId?: string; whyWrong?: string } | undefined,
  passedDetail: string,
  failedDetail: string,
): { passed: boolean; misconceptionIds: string[]; detail: string } {
  const passed = Boolean(choice?.correct);
  const why = choice?.whyWrong?.trim();
  return {
    passed,
    misconceptionIds: choice?.misconceptionId ? [choice.misconceptionId] : [],
    detail: passed ? passedDetail : why || failedDetail,
  };
}

export interface ExplainCoverage {
  covered: string[];
  missing: string[];
  needed: number;
  passed: boolean;
}

/**
 * Shared by the graded explain exercises and the recap's explain-it-back box,
 * so both apply the same bar. Two ideas is enough to show understanding; one
 * idea is enough when the exercise only names one.
 */
export function explainCoverage(text: string, keys: string[]): ExplainCoverage {
  const covered = keys.filter((key) => ideaMentioned(text, key));
  const missing = keys.filter((key) => !covered.includes(key));
  const needed = Math.min(2, keys.length);
  return { covered, missing, needed, passed: covered.length >= needed };
}

export function gradeNonCode(
  ex: Exercise,
  answer: unknown,
): { passed: boolean; misconceptionIds: string[]; detail: string } {
  if (ex.kind === "predict" || ex.kind === "mcq") {
    const choices = ex.predict?.choices ?? ex.choices ?? [];
    if (!choices.length) {
      return { passed: false, misconceptionIds: [], detail: "This question has no choices yet." };
    }
    const id = String(answer ?? "");
    if (!id) return { passed: false, misconceptionIds: [], detail: "Pick an answer first, then Submit." };
    const choice = choices.find((c) => c.id === id);
    if (ex.kind === "predict") {
      return gradeChoice(choice, "You predicted the actual output.", "That output is not what Python does.");
    }
    return gradeChoice(choice, "That matches the idea.", "Not that one — ask the tutor for a nudge.");
  }
  if (ex.kind === "explain") {
    const text = String(answer ?? "").trim();
    if (!text) return { passed: false, misconceptionIds: [], detail: "Write one sentence, then Submit." };
    const keys = explainKeys(ex);
    if (keys.length === 0) {
      return { passed: false, misconceptionIds: [], detail: "This explanation has no key ideas to check." };
    }
    const coverage = explainCoverage(text, keys);
    let detail: string;
    if (coverage.passed) {
      detail = `You hit the key ideas: ${coverage.covered.join(", ")}.`;
    } else if (coverage.covered.length > 0) {
      detail = `You have ${coverage.covered.join(", ")}. Add one more: ${coverage.missing.join(" or ")}.`;
    } else {
      detail = `Mention at least ${coverage.needed} of: ${keys.join(", ")}.`;
    }
    return { passed: coverage.passed, misconceptionIds: [], detail };
  }
  if (ex.kind === "parsons" && ex.parsons) {
    const order = Array.isArray(answer) ? (answer as string[]) : [];
    const solution = ex.parsons.solution;
    const passed = acceptedOrders(ex).some((accepted) => sameIds(order, accepted));
    const extra = order.filter((id) => ex.parsons!.blocks.find((b) => b.id === id)?.distractor);
    const missing = solution.filter((id) => !order.includes(id));
    const misconceptionIds = extra
      .map((id) => ex.parsons!.blocks.find((b) => b.id === id)?.misconceptionId)
      .filter((x): x is string => Boolean(x));
    let detail = "That order does not match yet. Ask what has to exist before each line can run.";
    if (passed) detail = "That order works. Nice.";
    else if (!order.length) detail = "Put the real lines back into the program, then Submit.";
    else if (extra.length && missing.length) detail = "Leave out the extra line and include every needed line.";
    else if (extra.length) detail = "A line that does not belong is still in the program.";
    else if (missing.length) detail = "A needed line is still left out.";
    return { passed, misconceptionIds, detail };
  }
  if (ex.kind === "completion" && ex.blanks) {
    const code = compactCode(String(answer ?? ""));
    if (!code) return { passed: false, misconceptionIds: [], detail: "A required line is still missing." };
    const passed = ex.blanks.every((b) => code.includes(compactCode(b.answer)));
    return { passed, misconceptionIds: [], detail: passed ? "Those lines are in." : "A required line is still missing." };
  }
  if (ex.kind === "trace" && ex.trace) {
    const locals = (answer ?? {}) as Record<string, string>;
    const names = Object.keys(ex.trace.finalLocals);
    const missing = names.filter((name) => !String(locals[name] ?? "").trim());
    if (missing.length) {
      return {
        passed: false,
        misconceptionIds: [],
        detail: `Fill in a value for ${missing.join(", ")}, then Submit.`,
      };
    }
    const wrong = names.filter(
      (name) => normalizeTraceValue(String(locals[name] ?? "")) !== normalizeTraceValue(String(ex.trace!.finalLocals[name])),
    );
    const passed = wrong.length === 0;
    return {
      passed,
      misconceptionIds: [],
      detail: passed ? "Final state matches." : `Check ${wrong.join(", ")}.`,
    };
  }
  return { passed: false, misconceptionIds: [], detail: "Submit an answer first." };
}

export interface CodeGrade {
  passed: boolean;
  detail: string;
  misconceptionIds: string[];
  /** Set when the attempt should not count as a wrong program. */
  blocked?: "unavailable" | "needs-input" | "timeout";
  /** The output is right, but the change the task asked for is not in the code. */
  unmetRule?: boolean;
}

const UNAVAILABLE_STDERR = /unavailable|could not start|blocked the Python|Web Worker|offline first load|Precomputed examples|quizzes still work/i;

export function gradeCodeResult(
  result: RunResult | null | undefined,
  opts?: { runnerUnavailable?: boolean; exercise?: Exercise; code?: string },
): CodeGrade {
  if (!result) {
    return { passed: false, misconceptionIds: [], detail: "Python did not return a result. Check the output panel." };
  }
  if (result.needsInput) {
    return {
      passed: false,
      blocked: "needs-input",
      misconceptionIds: [],
      detail: "The program is waiting for input(). Type a line in Output, then Submit again.",
    };
  }
  if (result.timedOut || result.cancelled) {
    return {
      passed: false,
      blocked: "timeout",
      misconceptionIds: [],
      detail: result.stderr.trim() || "Stopped. Check for an infinite loop, then Run again.",
    };
  }
  if (result.tests && result.tests.length > 0) {
    const passed = result.tests.every((t) => t.passed);
    const unmet = passed && opts?.code !== undefined ? unmetCodeRule(opts.exercise, opts.code) : undefined;
    if (unmet) return { passed: false, misconceptionIds: [], detail: unmet, unmetRule: true };
    return {
      passed,
      misconceptionIds: [],
      detail: passed ? "Your code matched the hidden tests." : describeFailedTest(result.tests),
    };
  }
  if (result.ok) {
    return { passed: true, misconceptionIds: [], detail: "Your code ran." };
  }
  if (opts?.runnerUnavailable || result.blocked || UNAVAILABLE_STDERR.test(result.stderr)) {
    return { passed: false, blocked: "unavailable", misconceptionIds: [], detail: FALLBACK_COPY };
  }
  return {
    passed: false,
    misconceptionIds: [],
    detail: result.stderr.trim() || "Python did not finish the run.",
  };
}

function clip(value: string | undefined, limit = 70): string {
  const text = (value ?? "").replace(/\s+/g, " ").trim();
  if (text.length <= limit) return text;
  return `${text.slice(0, limit - 1)}…`;
}

/**
 * A failed test used to collapse to "a test failed". Naming the case and the
 * first difference turns the output panel into something the learner can act
 * on: it says *what* to compare, not just that something is wrong.
 */
function describeFailedTest(tests: Array<{ id: string; passed: boolean; expected?: string; actual?: string; error?: string }>): string {
  const failed = tests.find((test) => !test.passed);
  if (!failed) return "A test failed or the run errored — check Output below.";
  const label = failed.id ? `Test "${failed.id}"` : "A test";
  const error = clip(failed.error, 90);
  if (error) return `${label} stopped with an error: ${error}. Check Output below.`;
  const expected = clip(failed.expected);
  const actual = clip(failed.actual);
  if (!expected && !actual) return `${label} did not produce the expected output. Check Output below.`;
  return `${label} expected ${expected || "(no output)"} but got ${actual || "(no output)"}. Compare them in Output.`;
}

export function parsonsCode(ex: Exercise, order: string[]): string {
  if (!ex.parsons) return "";
  const byId = new Map(ex.parsons.blocks.map((b) => [b.id, b]));
  return order
    .map((id) => {
      const b = byId.get(id);
      if (!b) return "";
      return `${"    ".repeat(b.indent)}${b.text}`;
    })
    .join("\n");
}

/** Text Show me can drop into an explain box so Submit can pass. */
export function explainReveal(ex: Exercise, hintFallback: string): string {
  const keys = explainKeys(ex);
  if (keys.length === 0) return hintFallback;
  return `Remember: ${keys.join(", ")}.`;
}
