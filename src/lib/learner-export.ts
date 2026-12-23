import type { LearnerModel } from "../interfaces/learner";
import { normalizeLearnerModel } from "../learner/pace";
import { learnerStore } from "../learner/store";
import { getUiState } from "../store/app-store";
import { downloadJson } from "./download-json";
import { CANONICAL_ORIGIN } from "./origin";

/** Same envelope Settings already downloads. Built from memory so a full disk can still export. */
export function learnerExportJson(model: LearnerModel, exportedAt = new Date().toISOString()): string {
  return JSON.stringify(
    {
      pypath: 1,
      exportedAt,
      canonicalOrigin: CANONICAL_ORIGIN,
      model: normalizeLearnerModel(model),
    },
    null,
    2,
  );
}

export async function downloadLearnerProgress(): Promise<void> {
  const live = getUiState().model;
  const json = live ? learnerExportJson(live) : await learnerStore.export();
  downloadJson("pypath-learner.json", json);
}
