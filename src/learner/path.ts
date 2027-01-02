import type { LearnerModel, LessonProgress, LessonStepId } from "../interfaces/learner";
import { PATH_DAY_MAX, PATH_DAY_MIN, isPathDayId, lessonSlots, normalizePath, pathSnapshot, type PathSnapshot } from "./path-core";

export { PATH_DAY_MAX, PATH_DAY_MIN, isPathDayId, normalizePath, pathSnapshot, type PathSnapshot };

const STEP_ORDER: LessonStepId[] = ["warmup", "learn", "see", "try", "make", "recap", "done"];

export function clampTryIndex(value: unknown): number {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0) return 0;
  return value;
}

export function clampHintLevel(value: unknown): 0 | 1 | 2 | 3 {
  if (value === 0 || value === 1 || value === 2 || value === 3) return value;
  return 0;
}

export function furtherStep(current: LessonStepId, next: LessonStepId): LessonStepId {
  const a = STEP_ORDER.indexOf(current);
  const b = STEP_ORDER.indexOf(next);
  if (a < 0) return b < 0 ? "warmup" : next;
  if (b < 0) return current;
  return b > a ? next : current;
}

export function remainingPracticeDays(snapshot: PathSnapshot): number {
  if (snapshot.pathComplete) return 0;
  return Math.max(0, PATH_DAY_MAX - snapshot.focusDayId + 1);
}

export function isAheadOfPath(snapshot: PathSnapshot, dayId: number): boolean {
  return isPathDayId(dayId) && dayId > snapshot.focusDayId;
}

export function lessonForDay(model: LearnerModel, dayId: number): LessonProgress | undefined {
  if (!isPathDayId(dayId)) return undefined;
  const current = model.current?.lesson?.dayId === dayId ? model.current.lesson : undefined;
  const slot = lessonSlots(model)[String(dayId)];
  if (current && slot) {
    return current.lastActiveAt >= slot.lastActiveAt ? current : slot;
  }
  return current ?? slot;
}

export function freshLesson(dayId: number, now = new Date()): LessonProgress {
  const at = now.toISOString();
  return {
    dayId,
    step: "warmup",
    furthestStep: "warmup",
    tryIndex: 0,
    hintLevel: 0,
    completedExerciseIds: [],
    drafts: {},
    answers: {},
    tutorLog: [],
    startedAt: at,
    lastActiveAt: at,
    minutesSpent: 0,
    warmupDone: false,
    predictedExampleIds: [],
  };
}

/** Point the open lesson at `dayId` without moving the frontier or dropping other days. */
export function activateDay(model: LearnerModel, dayId: number, now = new Date()): LearnerModel {
  if (!isPathDayId(dayId)) return model;
  if (
    model.path &&
    model.current.lesson?.dayId === dayId &&
    model.path.lessons?.[String(dayId)]?.dayId === dayId &&
    model.current.dayId === pathSnapshot(model).focusDayId
  ) {
    return model;
  }
  const normalized = normalizePath(model);
  const existing = normalized.path?.lessons[String(dayId)];
  const lesson = existing ?? freshLesson(dayId, now);
  return {
    ...normalized,
    current: { ...normalized.current, lesson },
    path: {
      ...normalized.path!,
      lessons: { ...normalized.path!.lessons, [String(dayId)]: lesson },
    },
  };
}

export function withLessonResume(
  model: LearnerModel,
  dayId: number,
  patch: Partial<Pick<LessonProgress, "tryIndex" | "hintLevel" | "furthestStep">>,
): LearnerModel {
  const lesson = lessonForDay(model, dayId);
  if (!lesson) return model;
  const nextTry = patch.tryIndex === undefined ? lesson.tryIndex : clampTryIndex(patch.tryIndex);
  const nextHint = patch.hintLevel === undefined ? lesson.hintLevel : clampHintLevel(patch.hintLevel);
  const nextFurthest = patch.furthestStep ?? lesson.furthestStep;
  if (nextTry === lesson.tryIndex && nextHint === lesson.hintLevel && nextFurthest === lesson.furthestStep) {
    return model;
  }
  const nextLesson: LessonProgress = {
    ...lesson,
    tryIndex: nextTry,
    hintLevel: nextHint,
    furthestStep: nextFurthest,
    lastActiveAt: new Date().toISOString(),
  };
  const base = model.path ? model : normalizePath(model);
  return normalizePath({
    ...base,
    current:
      base.current.lesson?.dayId === dayId ? { ...base.current, lesson: nextLesson } : base.current,
    path: {
      focusDayId: base.path?.focusDayId ?? base.current.dayId,
      completedDayIds: base.path?.completedDayIds ?? [],
      lessons: { ...(base.path?.lessons ?? {}), [String(dayId)]: nextLesson },
    },
  });
}

/**
 * Suggested "continue from" day. Days 1–2 offer Day 3; later days offer the next one.
 * The learner still confirms before anything is marked complete.
 */
export function defaultSkipTarget(focusDayId: number): number {
  if (!isPathDayId(focusDayId) || focusDayId < 3) return 3;
  return Math.min(PATH_DAY_MAX, focusDayId + 1);
}

/** Button name for an intentional skip that lands on `startDayId`. */
export function skipAheadButtonLabel(startDayId: number): string {
  const last = startDayId - 1;
  if (!isPathDayId(startDayId) || last < PATH_DAY_MIN) return "Mark earlier days complete";
  if (last === 1) return "Mark day 1 complete";
  return `Mark days 1–${last} complete`;
}

/**
 * Move the frontier forward to `startDayId` on purpose.
 * Days before that day count as finished, the same way a placed frontier does.
 * Concept mastery, checkpoints, streaks, XP, drafts, and project files stay.
 * Earlier days can still be opened for review. The frontier never moves backward.
 * `completeDay` still ignores a day ahead of the frontier, so a lesson cannot skip the path.
 * Returns the same model reference when the request does not advance the path.
 */
export function skipToDay(model: LearnerModel, startDayId: number, _now = new Date()): LearnerModel {
  if (!isPathDayId(startDayId)) return model;
  const snap = pathSnapshot(model);
  if (snap.pathComplete || startDayId <= snap.focusDayId) return model;
  const base = normalizePath(model);
  const existing = lessonForDay(base, startDayId);
  const lessons = { ...(base.path?.lessons ?? {}) };
  if (existing) lessons[String(startDayId)] = existing;
  return normalizePath({
    ...base,
    current: {
      ...base.current,
      dayId: startDayId,
      lesson: existing ?? base.current.lesson,
    },
    path: {
      focusDayId: startDayId,
      completedDayIds: base.path?.completedDayIds ?? [],
      lessons,
    },
  });
}

/**
 * Record a finished day.
 * Reviewing an earlier day does not pull the frontier backward.
 * A day ahead of the frontier is ignored so a jump cannot skip the path.
 * Returns the same model reference when nothing is recorded.
 */
export function completeDay(model: LearnerModel, dayId: number, now = new Date()): LearnerModel {
  if (!isPathDayId(dayId)) return model;
  const snap = pathSnapshot(model);
  if (dayId > snap.focusDayId) return model;
  const at = now.toISOString();
  const base = normalizePath(model);
  const lesson = lessonForDay(base, dayId);
  const doneLesson = lesson
    ? { ...lesson, step: "done" as const, furthestStep: "done" as const, lastActiveAt: at }
    : undefined;
  const advancing = dayId === snap.focusDayId && !snap.pathComplete;
  const focus = advancing ? Math.min(PATH_DAY_MAX, dayId + 1) : snap.focusDayId;
  const completed = new Set<number>(snap.completedDayIds);
  completed.add(dayId);
  for (let day = PATH_DAY_MIN; day < focus; day += 1) completed.add(day);
  if (dayId === PATH_DAY_MAX) completed.add(PATH_DAY_MAX);
  const lessons = { ...base.path!.lessons };
  if (doneLesson) lessons[String(dayId)] = doneLesson;
  return normalizePath({
    ...base,
    current: {
      ...base.current,
      dayId: focus,
      lesson: doneLesson && base.current.lesson?.dayId === dayId ? doneLesson : base.current.lesson,
    },
    path: {
      focusDayId: focus,
      completedDayIds: [...completed].sort((a, b) => a - b),
      lessons,
    },
    history: [...base.history, { at, type: "day-complete", dayId }],
  });
}
