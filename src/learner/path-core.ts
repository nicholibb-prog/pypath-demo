/** The part of the path that every page needs to open saved progress. The rest is in path.ts. */
import type { LearnerModel, LessonProgress } from "../interfaces/learner";

export const PATH_DAY_MIN = 1;
export const PATH_DAY_MAX = 30;

export interface PathSnapshot {
  /** Day the learner should resume. Stays put when an earlier day is reviewed. */
  focusDayId: number;
  /** Days treated as finished. Days before the focus count even if history was trimmed. */
  completedDayIds: number[];
  /**
   * Last day that is on today's mission or earlier.
   * Later days can still be opened for practice; completing them does not skip ahead.
   */
  unlockedThrough: number;
  pathComplete: boolean;
}

export function isPathDayId(id: unknown): id is number {
  return typeof id === "number" && Number.isInteger(id) && id >= PATH_DAY_MIN && id <= PATH_DAY_MAX;
}

function numberedSet(ids: number[] | undefined): Set<number> {
  const out = new Set<number>();
  if (!Array.isArray(ids)) return out;
  for (const id of ids) if (isPathDayId(id)) out.add(id);
  return out;
}

function historyCompletes(model: LearnerModel): Set<number> {
  const ids = new Set<number>();
  const history = Array.isArray(model.history) ? model.history : [];
  for (const event of history) {
    if (event?.type === "day-complete" && isPathDayId(event.dayId)) ids.add(event.dayId);
  }
  return ids;
}

/** Longest 1..k run. A lone day 30 does not count as finishing days 1–29. */
function contiguousPrefix(ids: Set<number>): number {
  let n = 0;
  while (n < PATH_DAY_MAX && ids.has(n + 1)) n += 1;
  return n;
}

export function pathSnapshot(model: LearnerModel): PathSnapshot {
  const durable = numberedSet(model.path?.completedDayIds);
  const fromHistory = historyCompletes(model);
  const legacy = isPathDayId(model.current?.dayId) ? model.current.dayId : PATH_DAY_MIN;
  const stored = isPathDayId(model.path?.focusDayId) ? model.path.focusDayId : PATH_DAY_MIN;
  const prefix = contiguousPrefix(new Set([...durable, ...fromHistory]));
  const prefixFocus = prefix >= PATH_DAY_MAX ? PATH_DAY_MAX : prefix + 1;
  const focus = Math.min(PATH_DAY_MAX, Math.max(legacy, stored, prefixFocus));
  // A stray day-30 event must not finish the path once a durable frontier exists.
  // First load of a real finish (no path yet, already on day 30) still counts.
  const legacyFinish =
    !model.path && fromHistory.has(PATH_DAY_MAX) && (legacy === PATH_DAY_MAX || prefix === PATH_DAY_MAX);
  const pathComplete = focus === PATH_DAY_MAX && (durable.has(PATH_DAY_MAX) || legacyFinish);
  const completedDayIds: number[] = [];
  for (let day = PATH_DAY_MIN; day < focus; day += 1) completedDayIds.push(day);
  if (pathComplete) completedDayIds.push(PATH_DAY_MAX);
  return {
    focusDayId: focus,
    completedDayIds,
    unlockedThrough: focus,
    pathComplete,
  };
}

export function lessonSlots(model: LearnerModel): Record<string, LessonProgress> {
  const lessons: Record<string, LessonProgress> = {};
  const raw = model.path?.lessons;
  if (raw && typeof raw === "object") {
    for (const lesson of Object.values(raw)) {
      if (!lesson || typeof lesson !== "object" || !isPathDayId(lesson.dayId)) continue;
      lessons[String(lesson.dayId)] = lesson;
    }
  }
  return lessons;
}

export function normalizePath(model: LearnerModel): LearnerModel {
  const snap = pathSnapshot(model);
  const lessons = lessonSlots(model);
  const active = model.current?.lesson;
  if (active && isPathDayId(active.dayId)) {
    lessons[String(active.dayId)] = active;
  }
  return {
    ...model,
    current: { ...model.current, dayId: snap.focusDayId },
    path: {
      focusDayId: snap.focusDayId,
      completedDayIds: snap.completedDayIds,
      lessons,
    },
  };
}
