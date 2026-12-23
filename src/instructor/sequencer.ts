/**
 * Guided-tour state machine.
 *
 * The sequencer owns the step cursor and the "what is unlocked" rules. It knows
 * nothing about React, the DOM, or the Web Speech API: narration goes out
 * through a tiny Speaker port and comes back as NarratorEvents.
 *
 * Every utterance carries a sequence-prefixed id. Any event whose id is not the
 * live utterance is ignored, so pressing Next mid-sentence can never advance
 * two steps. A cancelled utterance is invalidated the same way.
 */

import type { NarratorEvent } from "../voice/types";
import type { InstructorPhase, InstructorState, InstructorStep } from "./types";

export interface Speaker {
  speak(text: string, id: string): void;
  cancel(): void;
}

interface Listener {
  (state: InstructorState): void;
}

export class InstructorSequencer {
  private readonly steps: InstructorStep[];
  private readonly speaker: Speaker;
  private readonly listeners: Set<Listener> = new Set();
  private phase: InstructorPhase = "idle";
  private index = -1;
  private step: InstructorStep | null = null;
  private seen: string[] = [];
  private captionsOnly = false;
  /** Every utterance id is `${sequence}:${step.id}`, with sequence strictly rising. */
  private sequence = 0;
  private utteranceId: string | null = null;
  private disposed = false;

  constructor(steps: InstructorStep[], speaker: Speaker) {
    this.steps = steps.slice();
    this.speaker = speaker;
  }

  getState(): InstructorState {
    return {
      phase: this.phase,
      index: this.index,
      total: this.steps.length,
      step: this.step,
      seen: this.seen.slice(),
      captionsOnly: this.captionsOnly,
    };
  }

  subscribe(fn: (state: InstructorState) => void): () => void {
    if (this.disposed) return () => {};
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  /** Enter the tour at `atIndex` (clamped). Re-entering re-narrates. */
  start(atIndex = 0): void {
    if (this.disposed) return;
    if (this.steps.length === 0) {
      this.phase = "done";
      this.step = null;
      this.emit();
      return;
    }
    if (this.utteranceId !== null) this.cancelSpeech();
    const requested = Number.isFinite(atIndex) ? Math.trunc(atIndex) : 0;
    const target = Math.min(Math.max(requested, 0), this.steps.length - 1);
    this.enter(target);
  }

  next(): void {
    if (this.disposed) return;
    if (this.phase === "idle" || this.phase === "done") return;
    if (this.utteranceId !== null) this.cancelSpeech();
    const target = this.index + 1;
    if (target >= this.steps.length) {
      this.finish();
      return;
    }
    this.enter(target);
  }

  back(): void {
    if (this.disposed) return;
    if (this.phase === "idle" || this.phase === "done") return;
    if (this.index <= 0) return;
    if (this.utteranceId !== null) this.cancelSpeech();
    this.enter(this.index - 1);
  }

  skipStep(): void {
    if (this.disposed) return;
    if (this.phase !== "narrating" && this.phase !== "ready") return;
    const step = this.step;
    if (step === null) return;
    if (step.skippable === false) return;
    this.next();
  }

  skipAll(): void {
    if (this.disposed) return;
    if (this.phase === "done" && this.step === null) return;
    if (this.utteranceId !== null) this.cancelSpeech();
    if (this.index >= 0) this.index = this.steps.length;
    this.phase = "done";
    this.step = null;
    this.emit();
  }

  onNarratorEvent(event: NarratorEvent): void {
    if (this.disposed) return;
    if (event.type === "voices" || event.type === "status") return;

    // Download progress carries no speech state.
    if (event.type === "progress") return;

    if (event.type === "start") {
      if (event.id === this.utteranceId) return;
      // Someone else (the tutor panel, the Settings test button) took the
      // speech channel, so our utterance was preempted and will never emit
      // `end`. Unlock rather than deadlock — the tour must never strand the
      // learner on narration that cannot arrive.
      if (this.phase === "narrating") {
        this.utteranceId = null;
        this.phase = "ready";
        this.emit();
      }
      return;
    }

    if (this.utteranceId === null || event.id !== this.utteranceId) return;

    if (event.type === "end") {
      // The utterance is over; a late duplicate of this id is now stale.
      this.utteranceId = null;
      if (this.phase !== "narrating") return;
      this.phase = "ready";
      this.emit();
      return;
    }

    // Audio failed. Captions are the only channel from here on, and the tour
    // must never stay locked on narration that will not arrive.
    this.utteranceId = null;
    this.captionsOnly = true;
    if (this.phase === "narrating") this.phase = "ready";
    this.emit();
  }

  setCaptionsOnly(value: boolean): void {
    if (this.disposed) return;
    if (this.captionsOnly === value) return;
    this.captionsOnly = value;
    if (value && this.phase === "narrating") this.phase = "ready";
    this.emit();
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.listeners.clear();
    if (this.utteranceId !== null) {
      this.utteranceId = null;
      this.sequence += 1;
      try {
        this.speaker.cancel();
      } catch {
        // Teardown must not throw even if the speaker is already gone.
      }
    }
  }

  private enter(index: number): void {
    const step = this.steps[index];
    if (step === undefined) {
      this.finish();
      return;
    }
    this.index = index;
    this.step = step;
    if (!this.seen.includes(step.id)) this.seen.push(step.id);
    const gate = step.gate ?? "narration";
    // With narration unavailable, captions carry the step, so never gate on audio.
    const narrates = gate === "narration" && !this.captionsOnly;
    // Set the phase before speak(): a synchronous narrator callback must win.
    this.phase = narrates ? "narrating" : "ready";
    if (!this.captionsOnly) this.narrate(step);
    this.emit();
  }

  private narrate(step: InstructorStep): void {
    this.sequence += 1;
    const id = `${this.sequence}:${step.id}`;
    this.utteranceId = id;
    this.speaker.speak(step.narration, id);
  }

  /** Drop the live utterance and invalidate its id so late callbacks are ignored. */
  private cancelSpeech(): void {
    this.utteranceId = null;
    this.sequence += 1;
    this.speaker.cancel();
  }

  private finish(): void {
    this.index = this.steps.length;
    this.phase = "done";
    this.step = null;
    this.emit();
  }

  private emit(): void {
    if (this.disposed) return;
    const state = this.getState();
    for (const listener of this.listeners) {
      listener(state);
    }
  }
}
