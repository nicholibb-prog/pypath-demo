import type { Exercise } from "../interfaces/content";
import type { ConceptState } from "../interfaces/learner";
import { dueConcepts } from "./scheduler";

export type MixWarmupOpts = {
  base: Exercise[];
  concepts: Record<string, ConceptState>;
  drills: Exercise[];
  now?: Date;
  /** How many struggle drills to inject at the front (default 1). */
  maxInject?: number;
};

/**
 * Cross-day adjust-tomorrow: put due / open-misconception drills at the front
 * of the next day's warmup, then keep authored items (deduped, capped at 4).
 * Pure — does not mutate base or drills.
 */
/**
 * Warmup the lesson page should show.
 * Day 1 (no completed day yet) keeps the authored items, including concepts
 * introduced today. Later days use mixWarmup and keep injected drills even
 * when that concept was not taught on an earlier day.
 */
export function lessonWarmup(opts: MixWarmupOpts & { hasCompletedADay: boolean }): Exercise[] {
  if (!opts.hasCompletedADay) return opts.base;
  return mixWarmup(opts);
}

export function mixWarmup(opts: MixWarmupOpts): Exercise[] {
  const maxInject = opts.maxInject ?? 1;
  const base = opts.base;
  if (!base.length) return base;

  const due = dueConcepts(opts.concepts, opts.now ?? new Date(), 8);
  if (!due.length || maxInject <= 0) return base.slice(0, 4);

  const weakKeys = new Set<string>();
  for (const c of due) {
    weakKeys.add(c.conceptId);
    for (const m of c.misconceptions) {
      if (!m.repaired) weakKeys.add(m.id);
    }
  }

  const baseConceptIds = new Set(base.flatMap((e) => e.conceptIds));
  const baseIds = new Set(base.map((e) => e.id));

  const candidates = opts.drills.filter((d) => {
    if (baseIds.has(d.id)) return false;
    return d.conceptIds.some((cid) => weakKeys.has(cid));
  });

  candidates.sort((a, b) => {
    const aNew = a.conceptIds.some((c) => !baseConceptIds.has(c)) ? 0 : 1;
    const bNew = b.conceptIds.some((c) => !baseConceptIds.has(c)) ? 0 : 1;
    if (aNew !== bNew) return aNew - bNew;
    const openMis = (ex: Exercise) =>
      ex.conceptIds.some((cid) =>
        due.some(
          (x) =>
            x.misconceptions.some((m) => !m.repaired && m.id === cid) ||
            (!x.misconceptions.every((m) => m.repaired) && x.conceptId === cid),
        ),
      );
    const aMis = openMis(a) ? 0 : 1;
    const bMis = openMis(b) ? 0 : 1;
    return aMis - bMis;
  });

  const injected: Exercise[] = [];
  for (const d of candidates) {
    if (injected.length >= maxInject) break;
    injected.push({
      ...d,
      title: d.title.startsWith("Review:") ? d.title : `Review: ${d.title}`,
      contextTag: d.contextTag ?? "warmup-mix",
    });
  }

  if (!injected.length) return base.slice(0, 4);

  const room = Math.max(3, 4 - injected.length);
  const kept = base.filter((e) => !injected.some((i) => i.id === e.id)).slice(0, room);
  const mixed = [...injected, ...kept].slice(0, 4);
  return mixed.length >= 3 ? mixed : base.slice(0, 4);
}
