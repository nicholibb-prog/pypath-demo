/**
 * The whole course in one piece, for tests and the content check. App code uses
 * day-loader.ts, so a lesson page does not download parts it never shows.
 */
import type { ContentPack, Exercise } from "../interfaces/content";
import { CONTENT_PACK_VERSION } from "../interfaces/content";
import { DAY_SUMMARIES, type DaySummary } from "./day-index";
import { exercisesOnDay, loadAllDays } from "./day-loader";
import { DRILLS } from "./drills";
import { MISCONCEPTIONS } from "./misconceptions";
import { REFERENCE } from "./reference";

export * from "./day-loader";
export { findLoadedExercise } from "./find-exercise";
export { daySummaryById } from "./day-index";

/** Sync pack shell: drills, reference, misconceptions, day cards — no exercise bodies. */
export function loadContentShell(): {
  version: number;
  days: readonly DaySummary[];
  misconceptions: typeof MISCONCEPTIONS;
  reference: typeof REFERENCE;
  drills: typeof DRILLS;
} {
  return {
    version: CONTENT_PACK_VERSION,
    days: DAY_SUMMARIES,
    misconceptions: MISCONCEPTIONS,
    reference: REFERENCE,
    drills: DRILLS,
  };
}

/** Full ContentPack including every day body. Prefer loadDay for lessons; use in tests. */
export async function loadContent(): Promise<ContentPack> {
  const days = await loadAllDays();
  return {
    version: CONTENT_PACK_VERSION,
    days,
    misconceptions: MISCONCEPTIONS,
    reference: REFERENCE,
    drills: DRILLS,
  };
}

export async function allExercises(): Promise<Exercise[]> {
  const days = await loadAllDays();
  const list = [...DRILLS];
  for (const day of days) list.push(...exercisesOnDay(day));
  return list;
}
