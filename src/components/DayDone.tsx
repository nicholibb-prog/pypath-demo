import { daySummaryById } from "../content/day-index";
import type { LearnerModel } from "../interfaces/learner";
import { Celebration } from "./Habit";

/** End-of-day card. Loaded at the end of a lesson, not with it. */
export default function DayDone({ model, nextDayId }: { model: LearnerModel; nextDayId?: number }) {
  return <Celebration model={model} tomorrow={nextDayId ? daySummaryById(nextDayId) : undefined} />;
}
