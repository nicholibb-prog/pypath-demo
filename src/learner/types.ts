import type { LearnerModel } from "../interfaces/learner";

export interface LearnerModelStore {
  load(): Promise<LearnerModel | null>;
  save(model: LearnerModel): Promise<void>;
  export(): Promise<string>;
  import(json: string): Promise<LearnerModel>;
}
