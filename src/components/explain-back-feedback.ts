import { explainCoverage } from "../tutor/grade";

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
