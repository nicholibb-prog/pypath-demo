import { z } from "zod";
import { createLearner } from "./model";
import { isLearnerRecord } from "./import-schema";
import { emptyConcept } from "./scheduler";

/** The same rules written in Zod. The app ships the small checks; this keeps them honest. */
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

const learnerImportSchema = z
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


function fullRecord(): Record<string, unknown> {
  const at = "2026-10-01T10:00:00.000Z";
  const lesson = {
    dayId: 4,
    step: "make",
    completedExerciseIds: ["d4-try"],
    drafts: { "4:d4-make": "name = input()" },
    answers: { "d4-predict": "3", "explain-back": { passed: true, at } },
    tutorLog: [{ at, role: "tutor", text: "Nice.", kind: "praise" }],
    startedAt: at,
    lastActiveAt: at,
    minutesSpent: 12,
    warmupDone: true,
    predictedExampleIds: ["d4-pred"],
    tryIndex: 1,
    hintLevel: 2,
    furthestStep: "recap",
  };
  const model = createLearner(
    {
      name: "Maya",
      dailyMinutes: 45,
      priorExperience: "none",
      interests: ["games"],
      goal: "automate chores",
      a11y: { fontScale: 1.15, reducedMotion: false, highContrast: false, screenReaderHints: true },
    },
    ["print.basic"],
  );
  return JSON.parse(
    JSON.stringify({
      ...model,
      concepts: {
        "print.basic": {
          ...emptyConcept("print.basic"),
          fromScratchDates: ["2026-10-01"],
          misconceptions: [{ id: "input.str", confidence: 0.5, lastSeenAt: at, repaired: false }],
          preferredContexts: ["games"],
        },
      },
      history: [{ at, type: "submit", dayId: 4, conceptId: "print.basic", detail: "ok" }],
      checkpoints: { d7: { takenAt: at, passed: true, attempts: 1 } },
      current: { dayId: 4, onboardingComplete: true, lesson },
      streak: { daysPracticed: 1, lastPracticeDate: "2026-10-01", calendar: ["2026-10-01"] },
      settings: { ...model.settings, codeFontSize: 14, reminderHour: 19, paceMode: "calm" },
      wins: [{ at, text: "First program" }],
      editorDrafts: { practice: "print('hi')" },
      projectFiles: { "notes.txt": "hello" },
      path: { focusDayId: 4, completedDayIds: [1, 2, 3], lessons: { 4: lesson } },
    }),
  ) as Record<string, unknown>;
}

type Path = (string | number)[];

function pathsOf(value: unknown, here: Path = []): Path[] {
  if (value === null || typeof value !== "object") return [here];
  return [here, ...Object.entries(value).flatMap(([key, child]) => pathsOf(child, [...here, key]))];
}

const WRONG_VALUES = [null, 0, 1, 1.5, -1, 31, "", "calm", "x".repeat(65), true, [], [1], ["a"], {}, { a: 1 }, { a: "b" }, [{}], [null]];

describe("saved progress checks", () => {
  it("accept a full record and agree with the Zod rules on every damaged one", () => {
    expect(isLearnerRecord(fullRecord())).toBe(true);
    expect(learnerImportSchema.safeParse(fullRecord()).success).toBe(true);

    const disagreements: string[] = [];
    let accepted = 0;
    let refused = 0;
    const compare = (record: unknown, what: string) => {
      const mine = isLearnerRecord(record);
      if (mine) accepted += 1;
      else refused += 1;
      if (mine !== learnerImportSchema.safeParse(record).success) disagreements.push(what);
    };

    for (const path of pathsOf(fullRecord())) {
      if (path.length === 0) continue;
      const edit = (change: (parent: Record<string, unknown>, key: string) => void) => {
        const record = fullRecord();
        let parent: Record<string, unknown> = record;
        for (const key of path.slice(0, -1)) parent = parent[key] as Record<string, unknown>;
        change(parent, String(path.at(-1)));
        return record;
      };
      const name = path.join(".");
      for (const value of WRONG_VALUES) compare(edit((o, k) => (o[k] = value)), `${name} = ${JSON.stringify(value)}`);
      compare(edit((o, k) => (Array.isArray(o) ? o.splice(Number(k), 1) : delete o[k])), `${name} removed`);
      compare(
        edit((o, k) => {
          const target = o[k];
          if (target && typeof target === "object" && !Array.isArray(target)) (target as Record<string, unknown>).surprise = 1;
        }),
        `${name}.surprise added`,
      );
    }
    expect(disagreements).toEqual([]);
    expect(accepted).toBeGreaterThan(100);
    expect(refused).toBeGreaterThan(1000);
  });
});
