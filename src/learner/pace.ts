import type { DayContent, Exercise } from "../interfaces/content";
import type { LearnerModel, LearnerSettings, PaceMode } from "../interfaces/learner";
import { normalizePath } from "./path-core";

export type { PaceMode };

export function isTransferExercise(ex: Exercise): boolean {
  return Boolean(ex.isTransfer);
}

/** Core Try list. Calm parks transfers in Level Up; Push keeps authored try. */
export function coreTryExercises(day: DayContent, mode: PaceMode): Exercise[] {
  if (mode === "push") return day.try;
  return day.try.filter((ex) => !isTransferExercise(ex));
}

/** Level Up list. Calm prepends deferred transfers; Push keeps authored Level Up. */
export function levelUpExercises(day: DayContent, mode: PaceMode): Exercise[] {
  const base = day.levelUp ?? [];
  if (mode === "push") return base;
  const deferred = day.try.filter(isTransferExercise);
  const seen = new Set(deferred.map((e) => e.id));
  return [...deferred, ...base.filter((e) => !seen.has(e.id))];
}

/** Calm can jump to full reveal; Push always climbs one rung. */
export function nextHintLevel(
  mode: PaceMode,
  current: 0 | 1 | 2 | 3,
  justShowMe: boolean,
): 0 | 1 | 2 | 3 {
  if (justShowMe && mode === "calm") return 3;
  return Math.min(3, current + 1) as 0 | 1 | 2 | 3;
}

/** Calm offers Just-show-me immediately; Push after two hint rungs. */
export function showJustShowMe(mode: PaceMode, hintLevel: 0 | 1 | 2 | 3): boolean {
  if (hintLevel >= 3) return false;
  return mode === "calm" || hintLevel >= 2;
}

/** Tutor stuck nudge after this many failed submits. */
export function failsBeforeStuckHint(mode: PaceMode): number {
  return mode === "calm" ? 2 : 3;
}

/** Push prompts Level Up open; Calm keeps it collapsed for finishability. */
export function levelUpOpenByDefault(mode: PaceMode): boolean {
  return mode === "push";
}

/** Ensure older saves and partial patches always carry a paceMode. */
export function normalizeLearnerSettings(
  settings: Omit<LearnerSettings, "paceMode"> & { paceMode?: PaceMode },
): LearnerSettings {
  return {
    ...settings,
    paceMode: settings.paceMode === "push" ? "push" : "calm",
  };
}

/** Apply pace defaults and a stable path frontier to a model from storage or import. */
export function normalizeLearnerModel(model: LearnerModel): LearnerModel {
  return normalizePath({
    ...model,
    settings: normalizeLearnerSettings(model.settings),
  });
}

/** Calm gentler; Push brisk. Same pass bars — copy only. */
export function verdictHeadline(mode: PaceMode, passed: boolean): string {
  if (passed) return mode === "calm" ? "Nice work." : "Correct.";
  return mode === "calm" ? "Not yet — you're close." : "Not yet.";
}

export function failNudge(mode: PaceMode): string {
  return mode === "calm"
    ? "Change one thing, then Submit again — or tap Hint if you want a nudge."
    : "Make one change and try again.";
}

export function passNudge(mode: PaceMode, continueLabel: string): string {
  return mode === "calm"
    ? `Whenever you're ready, tap ${continueLabel}.`
    : `Tap ${continueLabel} to keep moving.`;
}
