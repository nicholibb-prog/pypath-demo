import { describe, expect, it } from "vitest";
import { InstructorSequencer } from "./sequencer";
import type { InstructorStep } from "./types";

/**
 * Regression tests for the deadlock the adversarial review found.
 *
 * The narrating voice is a single shared channel. When the tutor panel (or the
 * Settings "Test voice" button) speaks, the browser cancels whatever was
 * playing — and cancellation emits no `end` event. Without the preemption rule
 * the sequencer sat in "narrating" forever with Next disabled.
 */

const STEPS: InstructorStep[] = [
  { id: "a", title: "A", body: "A body.", narration: "Spoken a.", gate: "narration" },
  { id: "b", title: "B", body: "B body.", narration: "Spoken b.", gate: "narration" },
];

function setup() {
  const calls: string[] = [];
  let cancels = 0;
  const seq = new InstructorSequencer(STEPS, {
    speak: (_text, id) => {
      calls.push(id);
    },
    cancel: () => {
      cancels += 1;
    },
  });
  return { seq, calls, cancels: () => cancels };
}

describe("sequencer narration preemption", () => {
  it("unlocks a narration-gated step when another speaker takes the channel", () => {
    const { seq, calls } = setup();
    seq.start();
    expect(seq.getState().phase).toBe("narrating");
    const own = calls[0] ?? "";
    expect(own).not.toBe("");

    // The tutor panel starts its own utterance: a start for a different id.
    seq.onNarratorEvent({ type: "start", id: "tutor:message-1" });

    const state = seq.getState();
    expect(state.phase).toBe("ready");
    // Preemption is not failure: narration must still be used on later steps.
    expect(state.captionsOnly).toBe(false);
  });

  it("ignores its own start event", () => {
    const { seq, calls } = setup();
    seq.start();
    seq.onNarratorEvent({ type: "start", id: calls[0] ?? "" });
    expect(seq.getState().phase).toBe("narrating");
  });

  it("can still advance after a preemption", () => {
    const { seq } = setup();
    seq.start();
    seq.onNarratorEvent({ type: "start", id: "tutor:other" });
    seq.next();
    expect(seq.getState().index).toBe(1);
    expect(seq.getState().phase).toBe("narrating");
  });

  it("does not unlock a manual step that was preempted", () => {
    const manual: InstructorStep[] = [
      { id: "m", title: "M", body: "M body.", narration: "Spoken m.", gate: "manual" },
    ];
    const seq = new InstructorSequencer(manual, { speak: () => {}, cancel: () => {} });
    seq.start();
    expect(seq.getState().phase).toBe("ready");
    seq.onNarratorEvent({ type: "start", id: "tutor:other" });
    expect(seq.getState().phase).toBe("ready");
  });

  it("stays in captions-only after an error and stops speaking", () => {
    const { seq, calls } = setup();
    seq.start();
    seq.onNarratorEvent({ type: "error", id: calls[0] ?? "", reason: "boom" });
    expect(seq.getState().captionsOnly).toBe(true);
    expect(seq.getState().phase).toBe("ready");

    seq.next();
    // No further utterance is attempted while captions are the only channel,
    // so a single engine failure silences the rest of the tour (documented).
    expect(calls).toHaveLength(1);
    expect(seq.getState().captionsOnly).toBe(true);
  });
});
