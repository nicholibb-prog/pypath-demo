import { useSyncExternalStore } from "react";
import type { LearnerModel } from "../interfaces/learner";
import { capHistory } from "../learner/history";
import { normalizePath } from "../learner/path-core";
import { describeStorageReport, learnerStore } from "../learner/store";
import { clearOnboardingDraft } from "../lib/clear-onboarding-draft";
import { createSaveSequencer } from "./save-queue";

export interface UiState {
  model: LearnerModel | null;
  hydrated: boolean;
  quotaError: string | null;
  storageNotice: string | null;
  runnerProgress: { fraction: number; message: string } | null;
}

let state: UiState = {
  model: null,
  hydrated: false,
  quotaError: null,
  storageNotice: null,
  runnerProgress: null,
};

const listeners = new Set<() => void>();

/** Bumped on every setModel/reset so a slow save cannot clobber a newer one. */
let saveGen = 0;
let saveChain: Promise<void> = Promise.resolve();

const enqueuePersist = createSaveSequencer(async (job: { gen: number; model: LearnerModel }) => {
  if (job.gen !== saveGen) return;
  try {
    await learnerStore.save(job.model);
  } catch (err) {
    if (job.gen !== saveGen) return;
    const message = err instanceof Error ? err.message : "Could not save.";
    state = { ...state, quotaError: message };
    emit();
  }
});

function enqueueSave(gen: number, model: LearnerModel): Promise<void> {
  const job = enqueuePersist({ gen, model });
  saveChain = job.then(
    () => undefined,
    () => undefined,
  );
  return job;
}

function emit() {
  for (const l of listeners) l();
}

export function getUiState(): UiState {
  return state;
}

export function subscribeUi(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function useAppState(): UiState {
  return useSyncExternalStore(subscribeUi, getUiState, getUiState);
}

export async function hydrate(): Promise<void> {
  const model = await learnerStore.load();
  state = { ...state, model, hydrated: true, storageNotice: describeStorageReport(learnerStore.lastReport) };
  emit();
}

/** Join the save queue. Page-hide flushes cannot finish ahead of an older write. */
export function persistCurrentModel(): Promise<void> {
  const model = state.model;
  if (!model) return Promise.resolve();
  return enqueueSave(saveGen, model);
}

export async function setModel(model: LearnerModel | null): Promise<void> {
  let next = model;
  if (next) next = capHistory(normalizePath(next));
  const gen = ++saveGen;
  state = { ...state, model: next, quotaError: null };
  emit();
  if (!next) return;
  await enqueueSave(gen, next);
}

export function patchModel(fn: (m: LearnerModel) => LearnerModel): void {
  if (!state.model) return;
  void setModel(fn(state.model));
}

export function setRunnerProgress(p: UiState["runnerProgress"]) {
  state = { ...state, runnerProgress: p };
  emit();
}

export async function resetAll(): Promise<void> {
  saveGen += 1;
  const drained = saveChain;
  await drained;
  await learnerStore.clear();
  clearOnboardingDraft();
  state = { ...state, model: null, quotaError: null, storageNotice: null };
  emit();
}
