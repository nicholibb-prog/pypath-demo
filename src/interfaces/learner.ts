export type Mastery = "learning" | "practicing" | "solid";
export type DailyMinutes = 30 | 45 | 60;
export type CheckpointId = "d7" | "d14" | "d21" | "d30";

export interface A11yPrefs {
  fontScale: 1 | 1.15 | 1.3;
  reducedMotion: boolean;
  highContrast: boolean;
  screenReaderHints: boolean;
}

export interface LearnerProfile {
  name: string;
  dailyMinutes: DailyMinutes;
  priorExperience: "none" | "seen-code" | "other-language" | "some-python";
  interests: string[];
  goal: string;
  a11y: A11yPrefs;
}

export interface MisconceptionHit {
  id: string;
  confidence: number;
  lastSeenAt: string;
  repaired: boolean;
}

export interface ConceptEvidence {
  correct: number;
  incorrect: number;
  fromScratch: number;
  withHints: number;
  transferCorrect: number;
}

export interface ConceptState {
  conceptId: string;
  mastery: Mastery;
  evidence: ConceptEvidence;
  lastSeenAt: string;
  nextReviewAt: string;
  intervalDays: number;
  easiness: number;
  repetitions: number;
  fromScratchDates: string[];
  misconceptions: MisconceptionHit[];
  preferredContexts?: string[];
}

export type LearnerEventType =
  | "onboarded"
  | "warmup"
  | "predict"
  | "run"
  | "hint"
  | "submit"
  | "transfer"
  | "explain-back"
  | "checkpoint"
  | "review"
  | "day-complete"
  | "stuck-nudge";

export interface LearnerEvent {
  at: string;
  type: LearnerEventType;
  dayId?: number;
  conceptId?: string;
  exerciseId?: string;
  misconceptionIds?: string[];
  hintLevel?: number;
  correct?: boolean;
  fromScratch?: boolean;
  detail?: string;
}

export type SkillBand = "learning" | "practicing" | "solid";

export interface CheckpointResult {
  takenAt: string;
  passed: boolean;
  attempts: number;
  skillBands: Record<string, SkillBand>;
  reviewPlan?: string;
  scores: Record<string, number | boolean | string>;
}

export interface LessonProgress {
  dayId: number;
  step: LessonStepId;
  completedExerciseIds: string[];
  drafts: Record<string, string>;
  answers: Record<string, unknown>;
  tutorLog: { at: string; role: "tutor" | "learner"; text: string; kind?: string }[];
  startedAt: string;
  lastActiveAt: string;
  minutesSpent: number;
  warmupDone: boolean;
  predictedExampleIds: string[];
  /** Try-step challenge index. Restored after reload. */
  tryIndex?: number;
  /** Last hint rung on this day. */
  hintLevel?: 0 | 1 | 2 | 3;
  /** Furthest lesson step opened. Earlier steps stay available. */
  furthestStep?: LessonStepId;
}

/** Durable path frontier. Optional so saves from before this field still load. */
export interface PathProgress {
  focusDayId: number;
  completedDayIds: number[];
  /** One slot per day so reviewing another day does not wipe the frontier lesson. */
  lessons: Record<string, LessonProgress>;
}

export type LessonStepId =
  | "warmup"
  | "learn"
  | "see"
  | "try"
  | "make"
  | "recap"
  | "done";


export type PaceMode = "calm" | "push";

export interface LearnerSettings {
  theme: "system" | "light" | "dark";
  codeFontSize: number;
  reducedMotion: boolean;
  reminderHour?: number;
  /** Set only after the learner clicks the reminder button. */
  reminderEnabled?: boolean;
  /** Calm = finishability (transfers in Level Up). Push = transfer in core. Same pass bars. */
  paceMode: PaceMode;
}

export interface LearnerModel {
  version: number;
  profile: LearnerProfile;
  concepts: Record<string, ConceptState>;
  history: LearnerEvent[];
  checkpoints: Partial<Record<CheckpointId, CheckpointResult>>;
  current: {
    dayId: number;
    lesson?: LessonProgress;
    onboardingComplete: boolean;
  };
  path?: PathProgress;
  streak: {
    daysPracticed: number;
    lastPracticeDate: string | null;
    calendar: string[];
  };
  settings: LearnerSettings;
  wins: { at: string; text: string }[];
  editorDrafts: Record<string, string>;
  projectFiles: Record<string, string>;
}

export const LEARNER_MODEL_VERSION = 1;
