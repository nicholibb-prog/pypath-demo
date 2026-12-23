import type { PaceMode } from "../interfaces/learner";
/** Human-facing labels for concept and checkpoint ids. */

const CONCEPT_LABELS: Record<string, string> = {
  "print.basic": "print()",
  "str.quotes": "quotes and text",
  "program.run": "running a program",
  "var.name": "variable names",
  "assign.basic": "assignment (=)",
  "assign.eq": "= vs ==",
  "input.str": "input() is text",
  "int.div": "division and //",
  "modulo.sign": "remainder (%)",
  "if.else": "if / else",
  "and.or.chain": "and / or",
  "bool.truthy": "True / False values",
  "loop.for": "for loops",
  "loop.range": "range()",
  "loop.while": "while loops",
  "list.index": "list indexes",
  "list.alias": "list aliasing",
  "dict.lookup": "dictionaries",
  "func.return": "return values",
  "func.print.return": "print vs return",
  "func.scope": "function scope",
  "str.methods": "string methods",
  "mod.import": "import",
  "file.read": "reading files",
  "except.handle": "try / except",
  "except.bare": "bare except",
  "nest.list": "nested lists",
  "nest.dict": "nested dicts",
  "list.comp": "list comprehensions",
  "json.loads": "JSON",
  "assert.test": "assert",
  "tuple.set": "tuples and sets",
};

const CHECKPOINT_META: Record<string, { day: number; title: string; blurb: string }> = {
  d7: { day: 7, title: "Week 1 tools", blurb: "Convert, compute, branch" },
  d14: { day: 14, title: "Lists, loops, dicts", blurb: "Week 2 under light pressure" },
  d21: { day: 21, title: "Functions, files, debug", blurb: "Week 3 skills together" },
  d30: { day: 30, title: "Trail Journal finale", blurb: "Capstone polish + transfer" },
};

const MASTERY_LABELS: Record<string, string> = {
  learning: "Just started",
  practicing: "Getting practice",
  solid: "Solid",
};

export function conceptLabel(id: string): string {
  return CONCEPT_LABELS[id] ?? id.replaceAll(".", " / ");
}

/** Comma-separated learner names. Catalog ids such as `input.str` stay off the screen. */
export function formatConceptList(ids: string[]): string {
  return ids.map((id) => conceptLabel(id)).join(", ");
}

const DOTTED_ID = /\b[a-z][\w-]*(?:\.[a-z][\w-]*)+\b/gi;

/**
 * Planted-issue notes often start with a catalog id (`input.str: …`).
 * Relabel that prefix only, so a later code sample such as `json.loads(raw)` stays intact.
 */
export function learnerIssueText(text: string): string {
  const colon = text.indexOf(":");
  if (colon <= 0) return text;
  const head = text.slice(0, colon).replace(DOTTED_ID, (id) => conceptLabel(id));
  return head + text.slice(colon);
}

export function masteryLabel(m: string): string {
  return MASTERY_LABELS[m] ?? m;
}

export function checkpointMeta(id: string): { day: number; title: string; blurb: string } {
  return CHECKPOINT_META[id] ?? { day: 0, title: id, blurb: "" };
}

export function learningPaceLabel(mode: PaceMode): string {
  return mode === "push" ? "Push" : "Calm";
}

const LESSON_STEP_LABELS: Record<string, string> = {
  warmup: "Review",
  learn: "Learn",
  see: "See it",
  try: "Try",
  make: "Make it yours",
  recap: "Recap",
  done: "Done",
};

const RAW_STEP_ID = /\bd\d+-s\d+\b/;

/** Learner-facing name for a lesson step. Unknown ids never pass through. */
export function lessonStepLabel(step: string): string {
  return LESSON_STEP_LABELS[step] ?? "this step";
}

export function resumeStepPhrase(step: string, lessonTitle: string): string {
  const known = LESSON_STEP_LABELS[step];
  if (!known || RAW_STEP_ID.test(step)) return `You left off in ${lessonTitle}.`;
  return `You left off on the ${known} step.`;
}
