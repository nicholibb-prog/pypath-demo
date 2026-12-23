import { LEARNER_MODEL_VERSION, type LearnerModel, type LearnerProfile } from "../interfaces/learner";
import { localDay } from "./habit";
import { pathSnapshot } from "./path";
import { emptyConcept } from "./scheduler";

export function createLearner(profile: LearnerProfile, seedConcepts: string[] = []): LearnerModel {
  const now = new Date().toISOString();
  const concepts: LearnerModel["concepts"] = {};
  for (const id of seedConcepts) concepts[id] = emptyConcept(id);
  return {
    version: LEARNER_MODEL_VERSION,
    profile,
    concepts,
    history: [{ at: now, type: "onboarded", detail: profile.name }],
    checkpoints: {},
    current: { dayId: 1, onboardingComplete: true },
    streak: { daysPracticed: 0, lastPracticeDate: null, calendar: [] },
    settings: {
      theme: "system",
      codeFontSize: 14,
      reducedMotion: profile.a11y.reducedMotion,
      paceMode: "calm",
    },
    wins: [],
    editorDrafts: {},
    projectFiles: {},
  };
}

/** Frontier day. Ignores invalid ids and does not follow a reviewed or skipped day. */
export function todayDayId(model: LearnerModel): number {
  return pathSnapshot(model).focusDayId;
}

export function markPracticed(model: LearnerModel, now = new Date()): LearnerModel {
  const day = localDay(now);
  if (model.streak.lastPracticeDate === day) return model;
  const calendar = [...model.streak.calendar, day].slice(-120);
  return {
    ...model,
    streak: {
      daysPracticed: model.streak.daysPracticed + 1,
      lastPracticeDate: day,
      calendar,
    },
  };
}

export function capHistory(model: LearnerModel, max = 400): LearnerModel {
  if (model.history.length <= max) return model;
  return { ...model, history: model.history.slice(-max) };
}

export function encouragement(model: LearnerModel): string {
  const recent = [...model.history].reverse().find((e) => e.type === "submit" && e.correct);
  if (recent?.detail) return recent.detail;
  const lastWin = model.wins[model.wins.length - 1];
  if (lastWin) return lastWin.text;
  if (model.streak.daysPracticed > 0) {
    return `You have practiced on ${model.streak.daysPracticed} day${model.streak.daysPracticed === 1 ? "" : "s"}. Missing a day never takes that away.`;
  }
  return "One small program at a time. I'll be right here.";
}
