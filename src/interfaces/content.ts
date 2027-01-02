import type { CheckpointId } from "./learner";

export type ExerciseKind =
  | "predict"
  | "mcq"
  | "explain"
  | "completion"
  | "parsons"
  | "fix-bug"
  | "blank"
  | "trace"
  | "modify";

export type DayKind = "lesson" | "project" | "checkpoint" | "capstone";

export interface HintLadder {
  0: string;
  1: string;
  2: string;
  3: string;
}

export interface TestCase {
  id: string;
  stdin?: string;
  files?: Record<string, string>;
  expectedStdout?: string;
  expectedStdoutContains?: string[];
  expectedReturn?: string;
  hide?: boolean;
  label?: string;
}

export interface WorkedExample {
  id: string;
  title: string;
  code: string;
  subgoals: { lineStart: number; lineEnd: number; label: string }[];
  whyItMatters: string;
  precomputedOutput?: string;
  precomputedTrace?: TraceFrame[];
}

export interface TraceFrame {
  line: number;
  locals: Record<string, string>;
  aliases?: [string, string][];
  stack?: string[];
  stdout: string;
  note?: string;
}

export interface Choice {
  id: string;
  text: string;
  correct?: boolean;
  misconceptionId?: string;
  /** Shown immediately when this wrong choice is picked. Names that mistake, not a neighboring one. */
  whyWrong?: string;
}

export interface Exercise {
  id: string;
  kind: ExerciseKind;
  conceptIds: string[];
  title: string;
  prompt: string;
  contextTag?: string;
  estimatedMinutes: number;
  starterCode?: string;
  blanks?: { id: string; answer: string; label?: string }[];
  parsons?: {
    blocks: { id: string; text: string; indent: number; distractor?: boolean; misconceptionId?: string }[];
    solution: string[];
    /** Other orders that work just as well. scripts/check-content.mjs finds any that are missing. */
    alternatives?: string[][];
  };
  bugDescription?: string;
  tests?: TestCase[];
  /** For a change the output cannot show, such as closing a file. Each mustMatch is a regular expression. */
  codeRules?: { mustMatch: string; message: string }[];
  referenceSolution?: string;
  transferOf?: string;
  isTransfer?: boolean;
  fromScratch?: boolean;
  hintLadder: HintLadder;
  explainBack?: {
    prompt: string;
    keyIdeas: string[];
  };
  choices?: Choice[];
  trace?: {
    code: string;
    finalLocals: Record<string, string>;
    frames?: TraceFrame[];
  };
  keywordRule?: string[];
  predict?: {
    code: string;
    choices: Choice[];
  };
}

export interface DayContent {
  id: number;
  week: 1 | 2 | 3 | 4;
  kind: DayKind;
  title: string;
  subtitle: string;
  skills: string[];
  conceptIds: string[];
  estimatedMinutes: { core: number; levelUp: number };
  checkpoint?: CheckpointId;
  warmup: Exercise[];
  learn: {
    bigIdea: string;
    plainEnglish: string;
    analogy: { setup: string; mapping: string };
    whyItMatters: string;
    workedExample: WorkedExample;
  };
  see: {
    predict: Exercise;
    investigate: Exercise[];
  };
  try: Exercise[];
  makeItYours: Exercise;
  recap: {
    bullets: string[];
    explainBack: { prompt: string; keyIdeas: string[] };
    masteryCheck: Exercise[];
  };
  levelUp?: Exercise[];
  tutor: {
    simpler: string;
    anotherExample: WorkedExample;
    reviewYesterday: string;
  };
}

export interface ReferenceEntry {
  id: string;
  term: string;
  summary: string;
  example: string;
  dayId: number;
  conceptId: string;
}

export interface Misconception {
  id: string;
  name: string;
  beginnerExplanation: string;
  repairExample: string;
  transferPrompt: string;
  notionalMachine: string;
  detect: {
    tracebackIncludes?: string[];
    sourcePatterns?: string[];
    unusedResultPatterns?: string[];
  };
  levelUpOnly?: boolean;
}

export interface ContentPack {
  version: number;
  days: DayContent[];
  misconceptions: Misconception[];
  reference: ReferenceEntry[];
  drills: Exercise[];
}

export const CONTENT_PACK_VERSION = 1;
