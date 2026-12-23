import type { Detection } from "../tutor/detectors";

export type HintLevel = 0 | 1 | 2 | 3;

export interface TutorMessage {
  id: string;
  at: string;
  kind: "nudge" | "clue" | "partial" | "explain" | "praise" | "question" | "stuck" | "status";
  text: string;
  line?: number;
  misconceptionId?: string;
  nextStep?: string;
  revealCode?: string;
  level?: HintLevel;
}

export interface TutorContext {
  dayId: number;
  conceptId: string;
  exerciseId?: string;
  step: string;
  hintLevel: HintLevel;
  minutesOnStep: number;
  failedRuns: number;
  /** Misconceptions still open from the learner's last graded attempt. */
  misconceptionIds?: string[];
  /** The learner pressed "I'm stuck": advance one rung now, without faking elapsed time. */
  escalate?: boolean;
  /** Current editor text, when this step is a code exercise. */
  code?: string;
  /** Traceback from the last run, when there is one. */
  stderr?: string;
  /** Choice id or other non-code answer from the last submit. */
  answer?: unknown;
  /** How many submits in a row had the same normalized answer. */
  sameMistakeCount?: number;
}

export interface AttemptContext {
  dayId: number;
  conceptId: string;
  exerciseId: string;
  code?: string;
  answer?: unknown;
  stdout?: string;
  stderr?: string;
  passed?: boolean;
  traceback?: string;
  line?: number;
  misconceptionIds: string[];
  /** Confidences from the detector, so ordering reflects evidence rather than array order. */
  detections?: Detection[];
  hintLevel: HintLevel;
  fromScratch: boolean;
  /** Failed submits on this exercise, including this one. */
  failedRuns?: number;
  /** Consecutive submits of the same code or answer. */
  sameMistakeCount?: number;
}

export interface TutorProvider {
  nextPrompt(context: TutorContext): TutorMessage;
  feedback(attempt: AttemptContext): TutorMessage;
  explain(conceptId: string, level: HintLevel): TutorMessage;
  /** A typed question: "why?", "I give up", or a very short note. */
  reply(utterance: string, context: TutorContext): TutorMessage;
}
