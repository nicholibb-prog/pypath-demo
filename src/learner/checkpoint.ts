import type { DayContent, Exercise } from "../interfaces/content";
import type {
  CheckpointId,
  CheckpointResult,
  LearnerModel,
  SkillBand,
} from "../interfaces/learner";

/** Graded exercises for a day (Level Up stays optional and is excluded). */
export function coreCheckpointExercises(day: DayContent): Exercise[] {
  return [
    ...day.warmup,
    day.see.predict,
    ...day.see.investigate,
    ...day.try,
    day.makeItYours,
    ...day.recap.masteryCheck,
  ];
}

/** Pass-bar items: non-transfer try work plus explain mastery checks. */
export function requiredCheckpointExercises(day: DayContent): Exercise[] {
  const tryRequired = day.try.filter((ex) => !ex.isTransfer);
  const explainRequired = day.recap.masteryCheck.filter((ex) => ex.kind === "explain");
  const required = [...tryRequired, ...explainRequired];
  if (required.length > 0) return required;
  return coreCheckpointExercises(day);
}

export function exerciseCompletedOnDay(
  model: LearnerModel,
  dayId: number,
  exerciseId: string,
): boolean {
  const slot = model.path?.lessons?.[String(dayId)];
  if (slot?.dayId === dayId && slot.completedExerciseIds.includes(exerciseId)) {
    return true;
  }
  const lesson = model.current.lesson;
  if (lesson?.dayId === dayId && lesson.completedExerciseIds.includes(exerciseId)) {
    return true;
  }
  return model.history.some(
    (e) =>
      e.type === "submit" &&
      e.dayId === dayId &&
      e.exerciseId === exerciseId &&
      e.correct === true,
  );
}

function bandFromRatio(ratio: number): SkillBand {
  if (ratio >= 0.8) return "solid";
  if (ratio >= 0.4) return "practicing";
  return "learning";
}

function skillRelated(skill: string, conceptId: string): boolean {
  const s = skill.toLowerCase();
  const c = conceptId.toLowerCase();
  if (c.includes(s)) return true;
  // Light aliases between day.skills labels and concept ids.
  if (s === "conditionals" && (c.includes("if.") || c.includes("else"))) return true;
  if (s === "arithmetic" && (c.includes("int.") || c.includes("div") || c.includes("modulo"))) return true;
  if (s === "aliasing" && c.includes("alias")) return true;
  if (s === "loops" && c.includes("loop")) return true;
  if (s === "lists" && c.includes("list")) return true;
  if (s === "dicts" && c.includes("dict")) return true;
  if (s === "functions" && c.includes("func")) return true;
  if (s === "files" && (c.includes("file") || c.includes("except") || c.includes("json"))) return true;
  if (s === "debugging" && (c.includes("debug") || c.includes("except"))) return true;
  if (s === "input" && c.includes("input")) return true;
  if (s === "json" && c.includes("json")) return true;
  if (s === "capstone" && c.includes("capstone")) return true;
  return false;
}

function skillBandFor(
  skill: string,
  day: DayContent,
  model: LearnerModel,
  core: Exercise[],
): SkillBand {
  const relatedConcepts = day.conceptIds.filter(
    (id) => !id.startsWith("checkpoint.") && skillRelated(skill, id),
  );
  const conceptBands = relatedConcepts
    .map((id) => model.concepts[id]?.mastery)
    .filter((m): m is SkillBand => Boolean(m));
  if (conceptBands.includes("solid")) return "solid";
  if (conceptBands.includes("practicing")) return "practicing";
  if (conceptBands.includes("learning") && conceptBands.length === relatedConcepts.length && relatedConcepts.length > 0) {
    return "learning";
  }

  const relatedExercises = core.filter((ex) =>
    ex.conceptIds.some((cid) => skillRelated(skill, cid) || relatedConcepts.includes(cid)),
  );
  const pool = relatedExercises.length > 0 ? relatedExercises : core;
  const done = pool.filter((ex) => exerciseCompletedOnDay(model, day.id, ex.id)).length;
  return bandFromRatio(pool.length ? done / pool.length : 0);
}

export function buildCheckpointResult(
  model: LearnerModel,
  day: DayContent,
  now = new Date(),
): CheckpointResult {
  if (!day.checkpoint) {
    throw new Error(`Day ${day.id} is not a checkpoint day`);
  }
  const core = coreCheckpointExercises(day);
  const required = requiredCheckpointExercises(day);
  const completedIds = core
    .filter((ex) => exerciseCompletedOnDay(model, day.id, ex.id))
    .map((ex) => ex.id);
  const requiredDone = required.filter((ex) => exerciseCompletedOnDay(model, day.id, ex.id));
  const passed = required.length > 0 && requiredDone.length === required.length;

  const skills = day.skills.filter((s) => s !== "checkpoint");
  const skillBands: Record<string, SkillBand> = {};
  for (const skill of skills) {
    skillBands[skill] = skillBandFor(skill, day, model, core);
  }

  const weakSkills = skills.filter((s) => skillBands[s] === "learning");
  const missing = required
    .filter((ex) => !exerciseCompletedOnDay(model, day.id, ex.id))
    .map((ex) => ex.title);

  let reviewPlan: string | undefined;
  if (!passed) {
    const parts: string[] = [];
    if (missing.length) parts.push(`finish: ${missing.slice(0, 3).join("; ")}`);
    if (weakSkills.length) parts.push(`review ${weakSkills.join(", ")}`);
    reviewPlan = parts.length
      ? parts.join(" · ")
      : "Retry the pass-bar items, then mark the day complete again.";
  } else if (weakSkills.length) {
    reviewPlan = `Passed — keep drilling ${weakSkills.join(", ")}.`;
  }

  const submits = model.history.filter(
    (e) => e.type === "submit" && e.dayId === day.id,
  );
  const correct = submits.filter((e) => e.correct).length;
  const incorrect = submits.filter((e) => e.correct === false).length;
  const prev = model.checkpoints[day.checkpoint];

  return {
    takenAt: now.toISOString(),
    passed,
    attempts: (prev?.attempts ?? 0) + 1,
    skillBands,
    reviewPlan,
    scores: {
      completed: completedIds.length,
      required: required.length,
      requiredDone: requiredDone.length,
      total: core.length,
      correctSubmits: correct,
      incorrectSubmits: incorrect,
    },
  };
}

/** Persist CheckpointResult for days 7/14/21/30; no-op for other days. */
export function withCheckpointOnComplete(
  model: LearnerModel,
  day: DayContent,
  now = new Date(),
): LearnerModel {
  const checkpointId = day.checkpoint as CheckpointId | undefined;
  if (!checkpointId || day.kind !== "checkpoint") return model;
  const result = buildCheckpointResult(model, day, now);
  return {
    ...model,
    checkpoints: {
      ...model.checkpoints,
      [checkpointId]: result,
    },
    history: [
      ...model.history,
      {
        at: now.toISOString(),
        type: "checkpoint",
        dayId: day.id,
        correct: result.passed,
        detail: result.passed
          ? `Checkpoint ${checkpointId} passed`
          : `Checkpoint ${checkpointId} — ${result.reviewPlan ?? "review"}`,
      },
    ],
  };
}
