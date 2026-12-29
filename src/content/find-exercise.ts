import type { Exercise } from "../interfaces/content";
import { exercisesOnDay, getLoadedDays } from "./day-loader";
import { DRILLS } from "./drills";

/** Looks in the drills and in the days opened so far. */
export function findLoadedExercise(id?: string): Exercise | undefined {
  if (!id) return undefined;
  for (const day of getLoadedDays()) {
    const hit = exercisesOnDay(day).find((e) => e.id === id);
    if (hit) return hit;
  }
  return DRILLS.find((e) => e.id === id);
}
