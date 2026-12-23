import { z } from "zod";
import { LEARNER_MODEL_VERSION, type LearnerModel } from "../interfaces/learner";
import { LearnerImportError, MAX_IMPORT_SIZE } from "./import-errors";
import { normalizeLearnerModel } from "./pace";

export { LearnerImportError, MAX_IMPORT_SIZE };

const isoish = z.string().max(64);
const stringRecord = z.record(z.string(), z.string());

const conceptSchema = z
  .object({
    conceptId: z.string(),
    mastery: z.enum(["learning", "practicing", "solid"]),
    evidence: z.record(z.string(), z.number()),
    lastSeenAt: isoish,
    nextReviewAt: isoish,
    intervalDays: z.number(),
    easiness: z.number(),
    repetitions: z.number(),
    fromScratchDates: z.array(z.string()),
    misconceptions: z.array(z.object({ id: z.string(), confidence: z.number(), lastSeenAt: isoish, repaired: z.boolean() }).passthrough()),
    preferredContexts: z.array(z.string()).optional(),
  })
  .strict();

const lessonSchema = z
  .object({
    dayId: z.number().int(),
    step: z.enum(["warmup", "learn", "see", "try", "make", "recap", "done"]),
    completedExerciseIds: z.array(z.string()).optional(),
    drafts: stringRecord.optional(),
    answers: z.record(z.string(), z.unknown()).optional(),
    tutorLog: z.array(z.object({
      at: isoish,
      role: z.enum(["tutor", "learner"]),
      text: z.string(),
      kind: z.enum(["nudge", "clue", "partial", "explain", "praise", "question", "stuck", "status"]).optional(),
    }).passthrough()).optional(),
    startedAt: isoish.optional(),
    lastActiveAt: isoish.optional(),
    minutesSpent: z.number().optional(),
    warmupDone: z.boolean().optional(),
    predictedExampleIds: z.array(z.string()).optional(),
    tryIndex: z.number().optional(),
    hintLevel: z.number().optional(),
    furthestStep: z.enum(["warmup", "learn", "see", "try", "make", "recap", "done"]).optional(),
  })
  .strict();

/**
 * Structural check for imported progress files. Imports come from outside the app
 * (possibly someone else's file), and a wrong-typed field would be persisted and
 * crash every page load until storage is cleared.
 */
export const learnerImportSchema = z
  .object({
    version: z.number().int().positive(),
    profile: z
      .object({
        name: z.string(),
        dailyMinutes: z.number(),
        priorExperience: z.string(),
        interests: z.array(z.string()),
        goal: z.string(),
        a11y: z
          .object({
            fontScale: z.union([z.literal(1), z.literal(1.15), z.literal(1.3)]),
            reducedMotion: z.boolean(),
            highContrast: z.boolean(),
            screenReaderHints: z.boolean(),
          })
          .passthrough(),
      })
      .passthrough(),
    concepts: z.record(z.string(), conceptSchema),
    history: z.array(
      z
        .object({
          at: isoish,
          type: z.string(),
          dayId: z.number().optional(),
          conceptId: z.string().optional(),
          detail: z.string().optional(),
        })
        .passthrough(),
    ),
    checkpoints: z.record(z.string(), z.object({ takenAt: isoish, passed: z.boolean() }).passthrough()),
    current: z
      .object({
        dayId: z.number().int().min(1).max(30),
        lesson: lessonSchema.optional(),
        onboardingComplete: z.boolean(),
      })
      .passthrough(),
    streak: z
      .object({
        daysPracticed: z.number(),
        lastPracticeDate: z.string().nullable(),
        calendar: z.array(z.string()),
      })
      .passthrough(),
    settings: z
      .object({
        theme: z.enum(["system", "light", "dark"]),
        // Settings inputs store Number(value) unclamped; NaN round-trips through JSON as null.
        codeFontSize: z.number().nullable(),
        reducedMotion: z.boolean(),
        reminderHour: z.number().nullable().optional(),
        paceMode: z.enum(["calm", "push"]).optional(),
      })
      .passthrough(),
    wins: z.array(z.object({ at: isoish, text: z.string() }).passthrough()),
    editorDrafts: stringRecord,
    projectFiles: stringRecord,
    path: z
      .object({
        focusDayId: z.number().optional(),
        completedDayIds: z.array(z.number()).optional(),
        lessons: z.record(z.string(), lessonSchema).optional(),
      })
      .passthrough()
      .optional(),
  })
  .strict();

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

  const parsed = learnerImportSchema.safeParse(record);
  if (!parsed.success) {
    throw new LearnerImportError("That file does not look like a PyPath export.");
  }

  let model = normalizeLearnerModel(parsed.data as unknown as LearnerModel);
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
