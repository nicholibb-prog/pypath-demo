/**
 * Instructor (guided walkthrough) contracts.
 *
 * A step is gated on one of two things:
 *  - "narration": Next unlocks when the spoken narration finishes.
 *  - "manual":    Next is available immediately (explain-only steps).
 *
 * Gating on a learner clicking a specific anchor was attempted and removed: the
 * overlay is click-through by design, so a click could never be observed
 * reliably across the panel/portal boundary. Steps that invite a click use
 * "manual" and enable Next straight away.
 *
 * The sequencer invalidates stale narration events by sequence number, so a
 * learner clicking Next mid-sentence can never advance two steps.
 */

export type StepGate = "narration" | "manual";

export interface InstructorStep {
  /** Stable id, also used for the "already seen" set. */
  id: string;
  title: string;
  /** Caption text. Always rendered, so the tour works with sound off. */
  body: string;
  /** Spoken text. May differ from body (shorter, spoken-friendly). */
  narration: string;
  /**
   * Optional worked example shown under the body. Plain text, rendered in a
   * <pre>, so a step can show real code and a real error instead of pointing
   * at a button.
   */
  code?: string;
  /** One short caption under the code: what to notice in it. */
  codeNote?: string;
  /** CSS selector for the element to spotlight. Omit for a centred card. */
  anchor?: string;
  /** Defaults to true. */
  skippable?: boolean;
  /** Defaults to "narration". */
  gate?: StepGate;
}

export type InstructorPhase = "idle" | "narrating" | "ready" | "done";

export interface InstructorState {
  phase: InstructorPhase;
  /** Zero-based index of the current step. -1 while idle. */
  index: number;
  total: number;
  step: InstructorStep | null;
  /** Ids the learner has been shown, in order. */
  seen: string[];
  /** True when narration is unavailable and captions are the only channel. */
  captionsOnly: boolean;
}
