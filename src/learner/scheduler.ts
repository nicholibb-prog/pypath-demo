import type { ConceptState, Mastery } from "../interfaces/learner";
import { localDay } from "./habit";

/** Local calendar day. UTC `toISOString().slice(0, 10)` splits one evening of practice across two mastery days. */
function isoDay(d = new Date()): string {
  return localDay(d);
}

export function emptyConcept(conceptId: string, now = new Date()): ConceptState {
  return {
    conceptId,
    mastery: "learning",
    evidence: { correct: 0, incorrect: 0, fromScratch: 0, withHints: 0, transferCorrect: 0 },
    lastSeenAt: now.toISOString(),
    nextReviewAt: now.toISOString(),
    intervalDays: 0,
    easiness: 2.5,
    repetitions: 0,
    fromScratchDates: [],
    misconceptions: [],
  };
}

export function reviewQuality(opts: {
  correct: boolean;
  hintLevel: number;
  fromScratch: boolean;
}): number {
  if (!opts.correct) return 1;
  if (opts.hintLevel >= 3) return 3;
  if (opts.hintLevel >= 1) return 4;
  return opts.fromScratch ? 5 : 4;
}

export function applyReview(
  state: ConceptState,
  opts: {
    correct: boolean;
    hintLevel: number;
    fromScratch: boolean;
    isTransfer: boolean;
    misconceptionIds?: string[];
    now?: Date;
  },
): ConceptState {
  const now = opts.now ?? new Date();
  const next: ConceptState = {
    ...state,
    evidence: { ...state.evidence },
    misconceptions: state.misconceptions.map((m) => ({ ...m })),
    fromScratchDates: [...state.fromScratchDates],
  };
  const q = reviewQuality(opts);
  next.lastSeenAt = now.toISOString();
  if (opts.correct) next.evidence.correct += 1;
  else next.evidence.incorrect += 1;
  if (opts.fromScratch && opts.correct) {
    next.evidence.fromScratch += 1;
    const day = isoDay(now);
    if (!next.fromScratchDates.includes(day)) next.fromScratchDates.push(day);
  }
  if (opts.hintLevel > 0) next.evidence.withHints += 1;
  if (opts.isTransfer && opts.correct) next.evidence.transferCorrect += 1;

  for (const id of opts.misconceptionIds ?? []) {
    const existing = next.misconceptions.find((m) => m.id === id);
    if (existing) {
      existing.confidence = Math.min(1, existing.confidence + (opts.correct ? -0.35 : 0.25));
      existing.lastSeenAt = now.toISOString();
      existing.repaired = opts.correct && existing.confidence < 0.3;
    } else if (!opts.correct) {
      next.misconceptions.push({
        id,
        confidence: 0.55,
        lastSeenAt: now.toISOString(),
        repaired: false,
      });
    }
  }

  if (q < 3) {
    next.repetitions = 0;
    next.intervalDays = 1;
    if (next.mastery === "solid") next.mastery = "practicing";
  } else {
    if (next.repetitions === 0) next.intervalDays = 1;
    else if (next.repetitions === 1) next.intervalDays = 6;
    else next.intervalDays = Math.round(next.intervalDays * next.easiness);
    next.repetitions += 1;
    next.easiness = Math.max(
      1.3,
      next.easiness + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)),
    );
  }
  const due = new Date(now);
  due.setDate(due.getDate() + Math.max(1, next.intervalDays));
  next.nextReviewAt = due.toISOString();

  if (q < 3 && state.mastery === "solid") {
    next.mastery = "practicing";
  } else {
    const computed = computeMastery(next);
    next.mastery = q < 3 && computed === "solid" ? "practicing" : computed;
  }
  return next;
}

export function computeMastery(state: ConceptState): Mastery {
  const uniqueDays = new Set(state.fromScratchDates).size;
  if (uniqueDays >= 2 && state.evidence.transferCorrect >= 1 && state.repetitions >= 2) {
    return "solid";
  }
  if (state.evidence.fromScratch >= 1 || state.evidence.correct >= 3) return "practicing";
  return "learning";
}

export function dueConcepts(
  concepts: Record<string, ConceptState>,
  now = new Date(),
  limit = 6,
): ConceptState[] {
  const t = now.getTime();
  return Object.values(concepts)
    // Due means the review date has passed. Treating "not yet solid" as due
    // forever made the same few weak concepts win every warmup while the rest
    // of the graph starved — spacing on paper, cramming in practice.
    .filter((c) => new Date(c.nextReviewAt).getTime() <= t)
    .sort((a, b) => {
      const aMis = a.misconceptions.filter((m) => !m.repaired).length;
      const bMis = b.misconceptions.filter((m) => !m.repaired).length;
      if (bMis !== aMis) return bMis - aMis;
      return new Date(a.nextReviewAt).getTime() - new Date(b.nextReviewAt).getTime();
    })
    .slice(0, limit);
}
