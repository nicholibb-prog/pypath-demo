import type { LearnerModel } from "../interfaces/learner";

export function capHistory(model: LearnerModel, max = 400): LearnerModel {
  if (model.history.length <= max) return model;
  return { ...model, history: model.history.slice(-max) };
}
