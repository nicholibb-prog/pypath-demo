/**
 * Turning "something went wrong" into "this specific idea is wrong".
 *
 * The app already detects misconceptions from tracebacks, source patterns and
 * choice tags. What it did not do was *choose* feedback from them: the tutor
 * read only the first id and always used the same catalog paragraph, no matter
 * how much help the learner had already had.
 *
 * This module keeps that decision pure and testable:
 *  - order detections by confidence, so a wrong click outranks a weak regex,
 *  - lead with the idea's name, not a paragraph of theory,
 *  - match the depth to the hint rung (name it, explain the model, show a repair),
 *  - say which of two competing ideas to fix first.
 */
import { MISCONCEPTION_BY_ID } from "../content/misconceptions";
import type { Exercise, Misconception } from "../interfaces/content";
import type { HintLevel } from "../interfaces/tutor";
import type { Detection } from "./detectors";

/** More than two competing explanations is noise, not teaching. */
export const MAX_DIAGNOSES = 2;

export interface Diagnosis {
  id: string;
  entry: Misconception;
  confidence: number;
}

/**
 * Keep only ids the catalog knows, dedupe, and sort strongest first. Without
 * confidence data (for example a Parsons distractor tag) a repaired id is
 * still worth naming, so it gets a middling score.
 */
export function orderDiagnoses(ids: string[], detections: Detection[] = []): Diagnosis[] {
  const scores = new Map<string, number>();
  for (const detection of detections) {
    const previous = scores.get(detection.id) ?? 0;
    if (detection.confidence > previous) scores.set(detection.id, detection.confidence);
  }

  const seen = new Set<string>();
  const found: Diagnosis[] = [];
  for (const id of ids) {
    if (seen.has(id)) continue;
    seen.add(id);
    const entry = MISCONCEPTION_BY_ID[id];
    if (!entry) continue;
    found.push({ id, entry, confidence: scores.get(id) ?? 0.55 });
  }
  return found.sort((a, b) => b.confidence - a.confidence).slice(0, MAX_DIAGNOSES);
}

/** Name the idea before explaining it. A name is something the learner can hold onto. */
export function diagnosisLead(diagnoses: Diagnosis[]): string {
  if (diagnoses.length === 0) return "";
  if (diagnoses.length === 1) return `This looks like ${diagnoses[0]!.entry.name}.`;
  const [first, second] = diagnoses;
  return `Two ideas are getting mixed up here: ${first!.entry.name}, and ${second!.entry.name}. Fix the first one before the second.`;
}

/**
 * Depth follows the hint rung, not a fixed paragraph:
 *  0 — name and explain the idea in beginner words,
 *  1 — add the mental model,
 *  2 — show a worked repair,
 *  3 — the repair plus the transfer question, which checks understanding.
 */
export function repairFor(entry: Misconception, level: HintLevel): string {
  if (level <= 0) return entry.beginnerExplanation;
  if (level === 1) return `${entry.notionalMachine}\n\n${entry.beginnerExplanation}`;
  if (level === 2) return `${entry.repairExample}\n\n${entry.beginnerExplanation}`;
  return `${entry.repairExample}\n\nNow answer this without running it: ${entry.transferPrompt}`;
}

/** A concrete next action, tied to what was just diagnosed. */
export function nextStepFor(diagnoses: Diagnosis[], level: HintLevel, exercise?: Exercise): string {
  const first = diagnoses[0];
  if (first && level >= 3) return `Answer the variant above, then change your line and run again.`;
  if (first && level >= 2) return `Copy the shape of the repair, then run again.`;
  if (first) return `Find the one line that shows ${first.entry.name.toLowerCase()}. Change it, then run again.`;
  if (exercise) return "Change one line, then run again.";
  return "Say the idea in your own words, then try a small example.";
}

/**
 * Compose the failed-attempt message. A choice-local `whyWrong` leads because
 * it names the exact option the learner chose; diagnosis and ladder follow.
 */
export function composeFeedback(opts: {
  diagnoses: Diagnosis[];
  whyWrong?: string;
  ladder?: string;
  level: HintLevel;
  line?: number;
}): { text: string; nextStep: string; misconceptionId?: string } {
  const { diagnoses, whyWrong, ladder, level, line } = opts;
  const first = diagnoses[0];
  const parts: string[] = [];

  if (whyWrong) parts.push(whyWrong);
  const lead = diagnosisLead(diagnoses);
  if (lead && lead !== whyWrong) parts.push(lead);

  for (const diagnosis of diagnoses) {
    const repair = repairFor(diagnosis.entry, level);
    if (!parts.some((part) => part.includes(repair))) parts.push(repair);
  }

  if (!first && line) parts.push(`Look at line ${line}.`);
  if (!first && ladder) parts.push(ladder);
  if (!first && !ladder && !line) {
    parts.push("Look at the line the traceback names. What type lives there, and what shape does the next step expect?");
  }

  return {
    text: parts.filter((part) => part.trim().length > 0).join("\n\n"),
    nextStep: nextStepFor(diagnoses, level),
    misconceptionId: first?.id,
  };
}

/**
 * For "I'm stuck": name the diagnosis, then give the authored rung. The rung is
 * still the exercise's own teaching voice; the diagnosis keeps it honest.
 */
export function composePrompt(opts: {
  exercise?: Exercise;
  level: HintLevel;
  diagnoses: Diagnosis[];
  fallback: string;
}): { text: string; kind: "nudge" | "clue" | "partial" | "explain" } {
  const kinds = ["nudge", "clue", "partial", "explain"] as const;
  const kind = kinds[opts.level];
  const rung = opts.exercise?.hintLadder[opts.level] ?? opts.fallback;
  const lead = diagnosisLead(opts.diagnoses);
  if (!lead) return { text: rung, kind };

  const repair = repairFor(opts.diagnoses[0]!.entry, opts.level);
  return { text: `${lead}\n\n${repair}\n\n${rung}`, kind };
}
