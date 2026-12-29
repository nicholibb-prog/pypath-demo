import type { DayContent, Exercise } from "../interfaces/content";

/** Vite splits each day file into its own chunk; main bundle keeps only the loaders. */
const dayLoaders = import.meta.glob("./days/day-*.ts") as Record<string, () => Promise<Record<string, DayContent>>>;

const dayCache = new Map<number, DayContent>();

function dayModulePath(id: number): string {
  return `./days/day-${String(id).padStart(2, "0")}.ts`;
}

function dayExportKey(id: number): string {
  return `day${String(id).padStart(2, "0")}`;
}

/** Fire-and-forget warm cache for day±1 while the learner is on day N. */
export function prefetchNeighborDays(id: number): void {
  for (const n of [id - 1, id + 1]) {
    if (n < 1 || n > 30) continue;
    if (dayCache.has(n)) continue;
    void loadDay(n);
  }
}

/** Full day body (exercises, learn copy). Cached after first load. Offline: chunks ship with the app. */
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
