import type { LearnerModel } from "../interfaces/learner";

export function localDay(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function shift(day: string, by: number): string {
  const [y, m, d] = day.split("-").map(Number);
  return localDay(new Date(y!, m! - 1, d! + by));
}

/** Consecutive practiced days ending today, or yesterday if today isn't done yet (so it never looks broken in the morning). */
export function currentRun(calendar: readonly string[], now = new Date()): number {
  const set = new Set(calendar);
  const today = localDay(now);
  let cursor = set.has(today) ? today : shift(today, -1);
  let run = 0;
  while (set.has(cursor)) {
    run++;
    cursor = shift(cursor, -1);
  }
  return run;
}

export function bestRun(calendar: readonly string[]): number {
  const days = [...new Set(calendar)].sort();
  let best = 0;
  let run = 0;
  for (let i = 0; i < days.length; i++) {
    run = i > 0 && shift(days[i - 1]!, 1) === days[i] ? run + 1 : 1;
    best = Math.max(best, run);
  }
  return best;
}

export function lastWeek(calendar: readonly string[], now = new Date()): { day: string; label: string; done: boolean }[] {
  const set = new Set(calendar);
  const today = localDay(now);
  return Array.from({ length: 7 }, (_, i) => {
    const day = shift(today, i - 6);
    const [y, m, d] = day.split("-").map(Number);
    const label = new Date(y!, m! - 1, d!).toLocaleDateString(undefined, { weekday: "narrow" });
    return { day, label, done: set.has(day) };
  });
}

type Event = LearnerModel["history"][number];

export function xpFor(e: Event): number {
  if (e.type === "day-complete") return 50;
  if (e.type !== "submit" || !e.correct) return 0;
  if ((e.hintLevel ?? 0) >= 3) return 3;
  return e.hintLevel ? 6 : 10;
}

export function totalXp(model: LearnerModel): number {
  return model.history.reduce((n, e) => n + xpFor(e), 0);
}

export function xpToday(model: LearnerModel, now = new Date()): number {
  const today = localDay(now);
  return model.history.filter((e) => localDay(new Date(e.at)) === today).reduce((n, e) => n + xpFor(e), 0);
}

const TITLES = ["Hatchling", "Tinkerer", "Scripter", "Looper", "Builder", "Debugger", "Pythonista", "Sensei"];

/** Each level costs a bit more than the last: 100, 150, 200, ... */
export function levelInfo(xp: number): { level: number; title: string; into: number; need: number } {
  let level = 1;
  let need = 100;
  let rest = xp;
  while (rest >= need) {
    rest -= need;
    level++;
    need += 50;
  }
  return { level, title: TITLES[Math.min(level - 1, TITLES.length - 1)]!, into: rest, need };
}

export const DAILY_GOAL_XP = 30;
