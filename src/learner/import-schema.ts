import { LEARNER_MODEL_VERSION, type LearnerModel } from "../interfaces/learner";
import { LearnerImportError, MAX_IMPORT_SIZE } from "./import-errors";
import { normalizeLearnerModel } from "./pace";
import { flag, listOf, nullable, number, oneOf, optional, recordOf, shape, shortText, text, wholeNumber } from "./shape";

export { LearnerImportError, MAX_IMPORT_SIZE };

const steps = oneOf("warmup", "learn", "see", "try", "make", "recap", "done");

const concept = shape(
  {
    conceptId: text,
    mastery: oneOf("learning", "practicing", "solid"),
    evidence: recordOf(number),
    lastSeenAt: shortText,
    nextReviewAt: shortText,
    intervalDays: number,
    easiness: number,
    repetitions: number,
    fromScratchDates: listOf(text),
    misconceptions: listOf(shape({ id: text, confidence: number, lastSeenAt: shortText, repaired: flag }, "open")),
    preferredContexts: optional(listOf(text)),
  },
  "closed",
);

const lesson = shape(
  {
    dayId: wholeNumber(),
    step: steps,
    completedExerciseIds: optional(listOf(text)),
    drafts: optional(recordOf(text)),
    answers: optional(recordOf(() => true)),
    tutorLog: optional(
      listOf(
        shape(
          {
            at: shortText,
            role: oneOf("tutor", "learner"),
            text,
            kind: optional(oneOf("nudge", "clue", "partial", "explain", "praise", "question", "stuck", "status")),
          },
          "open",
        ),
      ),
    ),
    startedAt: optional(shortText),
    lastActiveAt: optional(shortText),
    minutesSpent: optional(number),
    warmupDone: optional(flag),
    predictedExampleIds: optional(listOf(text)),
    tryIndex: optional(number),
    hintLevel: optional(number),
    furthestStep: optional(steps),
  },
  "closed",
);

/**
 * Structural check for imported progress files. Imports come from outside the app
 * (possibly someone else's file), and a wrong-typed field would be persisted and
 * crash every page load until storage is cleared.
 */
export const isLearnerRecord = shape(
  {
    version: wholeNumber(1),
    profile: shape(
      {
        name: text,
        dailyMinutes: number,
        priorExperience: text,
        interests: listOf(text),
        goal: text,
        a11y: shape(
          { fontScale: oneOf(1, 1.15, 1.3), reducedMotion: flag, highContrast: flag, screenReaderHints: flag },
          "open",
        ),
      },
      "open",
    ),
    concepts: recordOf(concept),
    history: listOf(
      shape(
        { at: shortText, type: text, dayId: optional(number), conceptId: optional(text), detail: optional(text) },
        "open",
      ),
    ),
    checkpoints: recordOf(shape({ takenAt: shortText, passed: flag }, "open")),
    current: shape({ dayId: wholeNumber(1, 30), lesson: optional(lesson), onboardingComplete: flag }, "open"),
    streak: shape({ daysPracticed: number, lastPracticeDate: nullable(text), calendar: listOf(text) }, "open"),
    settings: shape(
      {
        theme: oneOf("system", "light", "dark"),
        // Settings inputs store Number(value) unclamped; NaN round-trips through JSON as null.
        codeFontSize: nullable(number),
        reducedMotion: flag,
        reminderHour: optional(nullable(number)),
        paceMode: optional(oneOf("calm", "push")),
      },
      "open",
    ),
    wins: listOf(shape({ at: shortText, text }, "open")),
    editorDrafts: recordOf(text),
    projectFiles: recordOf(text),
    path: optional(
      shape(
        {
          focusDayId: optional(number),
          completedDayIds: optional(listOf(number)),
          lessons: optional(recordOf(lesson)),
        },
        "open",
      ),
    ),
  },
  "closed",
);

export interface MigrationResult {
  model: LearnerModel;
  /** 0 when the record had no numeric version. */
  fromVersion: number;
  /** True when version, pace, or another legacy field had to be repaired. */
  migrated: boolean;
}

const DANGEROUS_KEYS = new Set(["__proto__", "constructor", "prototype"]);

/** Own enumerable keys only. `__proto__` from JSON.parse is an own key in Node. */
function containsDangerousKey(value: unknown, depth = 0): boolean {
  if (depth > 40 || value === null || typeof value !== "object") return false;
  if (Array.isArray(value)) return value.some((item) => containsDangerousKey(item, depth + 1));
  for (const key of Object.keys(value)) {
    if (DANGEROUS_KEYS.has(key)) return true;
    if (containsDangerousKey((value as Record<string, unknown>)[key], depth + 1)) return true;
  }
  return false;
}

function ownData(source: object): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const key of Object.keys(source)) {
    if (DANGEROUS_KEYS.has(key)) continue;
    out[key] = (source as Record<string, unknown>)[key];
  }
  return out;
}

/** Export files may be a raw learner model or `{ pypath, exportedAt, canonicalOrigin, model }`. */
export function unwrapExportEnvelope(raw: unknown): unknown {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return raw;
  const record = raw as Record<string, unknown>;
  if (!("model" in record)) return raw;
  if ("profile" in record || "concepts" in record) return raw;
  if (!("pypath" in record) && !("exportedAt" in record) && !("canonicalOrigin" in record)) return raw;
  const model = record.model;
  if (!model || typeof model !== "object" || Array.isArray(model)) {
    throw new LearnerImportError("That file does not look like a PyPath export.");
  }
  return model;
}

/**
 * Bring an older or slightly damaged learner record up to the current shape.
 * Unknown keys are rejected, including prototype-pollution payloads. A newer
 * version number is kept when the known shape still matches.
 */
export function migrateLearnerRecord(raw: unknown): MigrationResult {
  if (containsDangerousKey(raw)) {
    throw new LearnerImportError("That file does not look like a PyPath export.");
  }
  const unwrapped = unwrapExportEnvelope(raw);
  if (!unwrapped || typeof unwrapped !== "object" || Array.isArray(unwrapped)) {
    throw new LearnerImportError("That file does not look like a PyPath export.");
  }

  const record = ownData(unwrapped);
  const storedVersion = record.version;
  const fromVersion = typeof storedVersion === "number" && Number.isFinite(storedVersion) ? storedVersion : 0;
  const versionNeedsStamp =
    typeof storedVersion !== "number" || !Number.isInteger(storedVersion) || storedVersion < 1;

  let paceAdjusted = false;
  const settings = record.settings;
  if (settings && typeof settings === "object" && !Array.isArray(settings)) {
    const mode = (settings as Record<string, unknown>).paceMode;
    if (mode !== "calm" && mode !== "push") {
      paceAdjusted = true;
      if (mode !== undefined) {
        record.settings = { ...ownData(settings), paceMode: "calm" };
      }
    }
  }

  if (versionNeedsStamp) record.version = LEARNER_MODEL_VERSION;

  if (!isLearnerRecord(record)) {
    throw new LearnerImportError("That file does not look like a PyPath export.");
  }

  let model = normalizeLearnerModel(record as unknown as LearnerModel);
  if (fromVersion < LEARNER_MODEL_VERSION) {
    model = { ...model, version: LEARNER_MODEL_VERSION };
  }

  return {
    model,
    fromVersion,
    migrated: versionNeedsStamp || fromVersion < LEARNER_MODEL_VERSION || paceAdjusted,
  };
}

export function parseLearnerImport(json: string): LearnerModel {
  if (json.length > MAX_IMPORT_SIZE) {
    throw new LearnerImportError("That file is too large to be a PyPath export.");
  }
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    throw new LearnerImportError("That file is not valid JSON.");
  }
  return migrateLearnerRecord(raw).model;
}
