import type { ContentPack, DayContent, Exercise } from "../interfaces/content";
import { CONTENT_PACK_VERSION } from "../interfaces/content";
import { DAY_SUMMARIES, type DaySummary } from "./day-index";
import { DRILLS } from "./drills";
import { MISCONCEPTIONS } from "./misconceptions";
import { REFERENCE } from "./reference";

/** Vite splits each day file into its own chunk; main bundle keeps only the loaders. */
const dayLoaders = import.meta.glob("./days/day-*.ts") as Record<string, () => Promise<Record<string, DayContent>>>;

const dayCache = new Map<number, DayContent>();

function dayModulePath(id: number): string {
  return `./days/day-${String(id).padStart(2, "0")}.ts`;
}

function dayExportKey(id: number): string {
  return `day${String(id).padStart(2, "0")}`;
}

export function daySummaries(): readonly DaySummary[] {
  return DAY_SUMMARIES;
}

export function daySummaryById(id: number): DaySummary | undefined {
  return DAY_SUMMARIES.find((d) => d.id === id);
}

/** Full day body (exercises, learn copy). Cached after first load. Offline: chunks ship with the app. */
/** Fire-and-forget warm cache for day±1 while the learner is on day N. */
export function prefetchNeighborDays(id: number): void {
  for (const n of [id - 1, id + 1]) {
    if (n < 1 || n > 30) continue;
    if (dayCache.has(n)) continue;
    void loadDay(n);
  }
}

export async function loadDay(id: number): Promise<DayContent | undefined> {
  const hit = dayCache.get(id);
  if (hit) return hit;
  const loader = dayLoaders[dayModulePath(id)];
  if (!loader) return undefined;
  const mod = await loader();
  const day = mod[dayExportKey(id)];
  if (!day) return undefined;
  dayCache.set(id, day);
  return day;
}

export async function loadAllDays(): Promise<DayContent[]> {
  const days = await Promise.all(Array.from({ length: 30 }, (_, i) => loadDay(i + 1)));
  return days.filter((d): d is DayContent => Boolean(d));
}

/** Sync pack shell: drills, reference, misconceptions, day cards — no exercise bodies. */
export function loadContentShell(): {
  version: number;
  days: readonly DaySummary[];
  misconceptions: typeof MISCONCEPTIONS;
  reference: typeof REFERENCE;
  drills: typeof DRILLS;
} {
  return {
    version: CONTENT_PACK_VERSION,
    days: DAY_SUMMARIES,
    misconceptions: MISCONCEPTIONS,
    reference: REFERENCE,
    drills: DRILLS,
  };
}

/** Full ContentPack including every day body. Prefer loadDay for lessons; use in tests. */
export async function loadContent(): Promise<ContentPack> {
  const days = await loadAllDays();
  return {
    version: CONTENT_PACK_VERSION,
    days,
    misconceptions: MISCONCEPTIONS,
    reference: REFERENCE,
    drills: DRILLS,
  };
}

/** Sync lookup of an already-loaded day (Lesson after ensure). */
export function dayById(id: number): DayContent | undefined {
  return dayCache.get(id);
}

export function rememberDay(day: DayContent): void {
  dayCache.set(day.id, day);
}

export function getLoadedDays(): DayContent[] {
  return [...dayCache.values()];
}

export function exercisesOnDay(day: DayContent): Exercise[] {
  return [
    ...day.warmup,
    day.see.predict,
    ...day.see.investigate,
    ...day.try,
    day.makeItYours,
    ...day.recap.masteryCheck,
    ...(day.levelUp ?? []),
  ];
}

export async function allExercises(): Promise<Exercise[]> {
  const days = await loadAllDays();
  const list = [...DRILLS];
  for (const day of days) list.push(...exercisesOnDay(day));
  return list;
}

/** Sync: drills + any days already loaded into the cache (lesson session). */
export function findLoadedExercise(id?: string): Exercise | undefined {
  if (!id) return undefined;
  for (const day of dayCache.values()) {
    const hit = exercisesOnDay(day).find((e) => e.id === id);
    if (hit) return hit;
  }
  return DRILLS.find((e) => e.id === id);
}
