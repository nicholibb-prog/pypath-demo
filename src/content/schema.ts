import { z } from "zod";

export const hintLadderSchema = z.object({
  0: z.string().min(8),
  1: z.string().min(8),
  2: z.string().min(8),
  3: z.string().min(8),
});

export const testCaseSchema = z.object({
  id: z.string(),
  stdin: z.string().optional(),
  files: z.record(z.string(), z.string()).optional(),
  expectedStdout: z.string().optional(),
  expectedStdoutContains: z.array(z.string()).optional(),
  expectedReturn: z.string().optional(),
  hide: z.boolean().optional(),
  label: z.string().optional(),
});

export const choiceSchema = z.object({
  id: z.string(),
  text: z.string(),
  correct: z.boolean().optional(),
  misconceptionId: z.string().optional(),
  whyWrong: z.string().min(12).optional(),
});

export const exerciseSchema = z
  .object({
    id: z.string(),
    kind: z.enum([
      "predict",
      "mcq",
      "explain",
      "completion",
      "parsons",
      "fix-bug",
      "blank",
      "trace",
      "modify",
    ]),
    conceptIds: z.array(z.string()).min(1),
    title: z.string(),
    prompt: z.string().min(8),
    contextTag: z.string().optional(),
    estimatedMinutes: z.number().positive(),
    starterCode: z.string().optional(),
    blanks: z
      .array(z.object({ id: z.string(), answer: z.string(), label: z.string().optional() }))
      .optional(),
    parsons: z
      .object({
        blocks: z.array(
          z.object({
            id: z.string(),
            text: z.string(),
            indent: z.number().int().nonnegative(),
            distractor: z.boolean().optional(),
            misconceptionId: z.string().optional(),
          }),
        ),
        solution: z.array(z.string()).min(1),
        alternatives: z.array(z.array(z.string()).min(1)).optional(),
      })
      .optional(),
    bugDescription: z.string().optional(),
    tests: z.array(testCaseSchema).optional(),
    codeRules: z.array(z.object({ mustMatch: z.string(), message: z.string().min(12) })).optional(),
    referenceSolution: z.string().optional(),
    transferOf: z.string().optional(),
    isTransfer: z.boolean().optional(),
    fromScratch: z.boolean().optional(),
    hintLadder: hintLadderSchema,
    explainBack: z
      .object({ prompt: z.string(), keyIdeas: z.array(z.string()).min(2) })
      .optional(),
    choices: z.array(choiceSchema).optional(),
    trace: z
      .object({
        code: z.string(),
        finalLocals: z.record(z.string(), z.string()),
        frames: z.array(z.any()).optional(),
      })
      .optional(),
    keywordRule: z.array(z.string()).optional(),
    predict: z
      .object({
        code: z.string(),
        choices: z.array(choiceSchema).min(2),
      })
      .optional(),
  })
  .superRefine((ex, ctx) => {
    if ((ex.kind === "blank" || ex.kind === "fix-bug" || ex.kind === "modify") && !ex.tests) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: `${ex.id} coding exercise needs tests` });
    }
    if (ex.kind === "parsons" && !ex.parsons) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: `${ex.id} missing parsons blocks` });
    }
    if (ex.kind === "predict" && !ex.predict) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: `${ex.id} missing predict block` });
    }
    if (ex.isTransfer && !ex.transferOf) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: `${ex.id} transfer needs transferOf` });
    }
  });

export const daySchema = z.object({
  id: z.number().int().min(1).max(30),
  week: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  kind: z.enum(["lesson", "project", "checkpoint", "capstone"]),
  title: z.string(),
  subtitle: z.string(),
  skills: z.array(z.string()).min(1),
  conceptIds: z.array(z.string()).min(1),
  estimatedMinutes: z.object({ core: z.number().max(45), levelUp: z.number() }),
  checkpoint: z.enum(["d7", "d14", "d21", "d30"]).optional(),
  warmup: z.array(exerciseSchema).min(3).max(4),
  learn: z.object({
    bigIdea: z.string(),
    plainEnglish: z.string().min(40),
    analogy: z.object({ setup: z.string(), mapping: z.string() }),
    whyItMatters: z.string(),
    workedExample: z.object({
      id: z.string(),
      title: z.string(),
      code: z.string().min(10),
      subgoals: z.array(
        z.object({ lineStart: z.number(), lineEnd: z.number(), label: z.string() }),
      ),
      whyItMatters: z.string(),
      precomputedOutput: z.string().optional(),
      precomputedTrace: z.array(z.any()).optional(),
    }),
  }),
  see: z.object({
    predict: exerciseSchema,
    investigate: z.array(exerciseSchema).min(1),
  }),
  try: z.array(exerciseSchema).min(2).max(4),
  makeItYours: exerciseSchema,
  recap: z.object({
    bullets: z.array(z.string()).min(3),
    explainBack: z.object({ prompt: z.string(), keyIdeas: z.array(z.string()).min(2) }),
    masteryCheck: z.array(exerciseSchema).min(3).max(5),
  }),
  levelUp: z.array(exerciseSchema).optional(),
  tutor: z.object({
    simpler: z.string().min(20),
    anotherExample: z.object({
      id: z.string(),
      title: z.string(),
      code: z.string(),
      subgoals: z.array(z.any()),
      whyItMatters: z.string(),
    }),
    reviewYesterday: z.string(),
  }),
});

export const misconceptionSchema = z.object({
  id: z.string(),
  name: z.string(),
  beginnerExplanation: z.string().min(20),
  repairExample: z.string().min(8),
  transferPrompt: z.string().min(8),
  notionalMachine: z.string().min(12),
  detect: z.object({
    tracebackIncludes: z.array(z.string()).optional(),
    sourcePatterns: z.array(z.string()).optional(),
    unusedResultPatterns: z.array(z.string()).optional(),
  }),
  levelUpOnly: z.boolean().optional(),
});

export const contentPackSchema = z
  .object({
    version: z.literal(1),
    days: z.array(daySchema).length(30),
    misconceptions: z.array(misconceptionSchema).min(40),
    reference: z.array(z.any()).min(20),
    drills: z.array(exerciseSchema).min(10),
  })
  .superRefine((pack, ctx) => {
    const ids = pack.days.map((d) => d.id);
    if (new Set(ids).size !== 30) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Day ids must be unique 1–30" });
    }
    for (const day of pack.days) {
      if (day.id >= 8) {
        const hasBlank = [...day.try, day.makeItYours].some((e) => e.kind === "blank" && e.fromScratch);
        if (!hasBlank && day.kind === "lesson") {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `Day ${day.id} needs a from-scratch blank-editor task`,
          });
        }
      }
    }
  });
