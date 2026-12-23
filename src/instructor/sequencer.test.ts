import { describe, expect, it } from "vitest";
import type { NarratorEvent } from "../voice/types";
import type { InstructorState, InstructorStep } from "./types";
import { InstructorSequencer } from "./sequencer";

interface Spoken {
  text: string;
  id: string;
}

interface FakeSpeaker {
  calls: Spoken[];
  cancelCount: () => number;
  speak: (text: string, id: string) => void;
  cancel: () => void;
  lastID: () => string;
}

function fakeSpeaker(): FakeSpeaker {
  const calls: Spoken[] = [];
  let cancels = 0;
  return {
    calls,
    cancelCount: () => cancels,
    speak(text: string, id: string) {
      calls.push({ text, id });
    },
    cancel() {
      cancels += 1;
    },
    lastID() {
      return calls[calls.length - 1]?.id ?? "";
    },
  };
}

const STEPS: InstructorStep[] = [
  { id: "intro", title: "Intro", body: "Intro body.", narration: "Spoken intro.", gate: "narration" },
  { id: "plain", title: "Plain", body: "Plain body.", narration: "Spoken plain.", gate: "manual" },
  { id: "locked", title: "Locked", body: "Locked body.", narration: "Spoken locked.", gate: "narration", skippable: false },
  { id: "clicky", title: "Clicky", body: "Clicky body.", narration: "Spoken clicky.", gate: "manual" },
];

function setup(steps: InstructorStep[] = STEPS) {
  const speaker = fakeSpeaker();
  const seq = new InstructorSequencer(steps, speaker);
  return { seq, speaker };
}

describe("InstructorSequencer", () => {
  it("starts idle with nothing seen", () => {
    const { seq } = setup();
    expect(seq.getState()).toEqual({
      phase: "idle",
      index: -1,
      total: 4,
      step: null,
      seen: [],
      captionsOnly: false,
    });
  });

  it("never hands out the internal seen array", () => {
    const { seq } = setup();
    seq.start();
    const snapshot = seq.getState();
    snapshot.seen.push("tampered");
    expect(seq.getState().seen).toEqual(["intro"]);
  });

  it("enters step zero, narrates it, and notifies subscribers", () => {
    const { seq, speaker } = setup();
    const phases: string[] = [];
    seq.subscribe((state: InstructorState) => phases.push(state.phase));

    seq.start();

    expect(speaker.calls).toHaveLength(1);
    expect(speaker.calls[0]?.text).toBe("Spoken intro.");
    expect(speaker.lastID()).toMatch(/^\d+:intro$/);
    expect(seq.getState()).toMatchObject({
      phase: "narrating",
      index: 0,
      total: 4,
      step: { id: "intro" },
      seen: ["intro"],
      captionsOnly: false,
    });
    expect(phases).toEqual(["narrating"]);
  });

  it("enters a manual step ready without waiting for narration", () => {
    const { seq } = setup();
    seq.start(1);
    expect(seq.getState()).toMatchObject({ phase: "ready", index: 1, step: { id: "plain" } });
  });

  it("unlocks the step when the current narration ends", () => {
    const { seq, speaker } = setup();
    const phases: string[] = [];
    seq.subscribe((state) => phases.push(state.phase));

    seq.start();
    seq.onNarratorEvent({ type: "end", id: speaker.lastID() });

    expect(seq.getState().phase).toBe("ready");
    expect(phases).toEqual(["narrating", "ready"]);
  });

  it("ignores start, voices, and status events", () => {
    const { seq, speaker } = setup();
    seq.start();
    const id = speaker.lastID();
    const events: NarratorEvent[] = [
      { type: "start", id },
      { type: "voices", options: [] },
      { type: "status", status: "ready" },
    ];
    for (const event of events) seq.onNarratorEvent(event);
    expect(seq.getState().phase).toBe("narrating");
  });

  it("cancels live speech on Next and ignores the cancelled utterance's late end", () => {
    const { seq, speaker } = setup();
    seq.start();
    const staleId = speaker.lastID();

    seq.next();

    expect(speaker.cancelCount()).toBe(1);
    expect(seq.getState()).toMatchObject({ phase: "ready", index: 1, step: { id: "plain" } });
    expect(speaker.lastID()).not.toBe(staleId);
    expect(speaker.lastID()).toMatch(/^\d+:plain$/);

    // The cancelled utterance finally reports "end": it must not advance anything.
    seq.onNarratorEvent({ type: "end", id: staleId });
    expect(seq.getState()).toMatchObject({ phase: "ready", index: 1 });
  });

  it("cannot double-advance from a stale end after two quick Next presses", () => {
    const { seq, speaker } = setup();
    seq.start();
    const staleId = speaker.lastID();
    seq.next();
    seq.next();

    expect(seq.getState()).toMatchObject({ phase: "narrating", index: 2, step: { id: "locked" } });

    seq.onNarratorEvent({ type: "end", id: staleId });
    expect(seq.getState()).toMatchObject({ phase: "narrating", index: 2 });

    seq.onNarratorEvent({ type: "end", id: speaker.lastID() });
    expect(seq.getState()).toMatchObject({ phase: "ready", index: 2 });
  });

  it("turns on captions and unlocks the step on a narrator error", () => {
    const { seq, speaker } = setup();
    seq.start();
    let notifications = 0;
    seq.subscribe(() => {
      notifications += 1;
    });

    seq.onNarratorEvent({ type: "error", id: speaker.lastID(), reason: "no voices" });

    expect(seq.getState()).toMatchObject({ phase: "ready", captionsOnly: true, index: 0 });
    expect(notifications).toBe(1);

    seq.next();
    expect(seq.getState().index).toBe(1);
  });

  it("ignores an error from a stale utterance", () => {
    const { seq } = setup();
    seq.onNarratorEvent({ type: "error", id: "99:ghost", reason: "stale" });
    expect(seq.getState().captionsOnly).toBe(false);
    expect(seq.getState().phase).toBe("idle");
  });

  it("forces ready when captions-only is switched on mid-sentence", () => {
    const { seq, speaker } = setup();
    seq.start();
    const id = speaker.lastID();

    seq.setCaptionsOnly(true);

    expect(seq.getState()).toMatchObject({ phase: "ready", captionsOnly: true, index: 0 });
    // The utterance was not cancelled, only demoted; its end is harmless.
    expect(speaker.cancelCount()).toBe(0);
    seq.onNarratorEvent({ type: "end", id });
    expect(seq.getState()).toMatchObject({ phase: "ready", captionsOnly: true });
  });

  it("does not gate a narration step on audio when captions are already on", () => {
    const { seq, speaker } = setup();
    seq.setCaptionsOnly(true);
    seq.start(2);
    expect(seq.getState()).toMatchObject({ phase: "ready", index: 2, captionsOnly: true });
    expect(speaker.calls).toHaveLength(0);
  });

  it("skips a skippable step and refuses a non-skippable one", () => {
    const { seq, speaker } = setup();

    seq.start(2);
    const lockedId = speaker.lastID();
    seq.skipStep();
    expect(seq.getState()).toMatchObject({ phase: "narrating", index: 2 });
    expect(speaker.lastID()).toBe(lockedId);
    expect(speaker.cancelCount()).toBe(0);

    seq.skipAll();
    seq.start(1);
    seq.skipStep();
    expect(seq.getState()).toMatchObject({ phase: "narrating", index: 2 });
  });

  it("skips everything, invalidates speech, and stays done on repeats", () => {
    const { seq, speaker } = setup();
    seq.start();
    const staleId = speaker.lastID();

    seq.skipAll();
    expect(seq.getState()).toMatchObject({ phase: "done", index: 4, step: null });
    expect(speaker.cancelCount()).toBe(1);

    const done = seq.getState();
    seq.skipAll();
    expect(seq.getState()).toEqual(done);
    expect(speaker.cancelCount()).toBe(1);

    seq.onNarratorEvent({ type: "end", id: staleId });
    expect(seq.getState().phase).toBe("done");
  });

  it("can skip everything from idle", () => {
    const { seq } = setup();
    expect(() => seq.skipAll()).not.toThrow();
    expect(seq.getState()).toMatchObject({ phase: "done", step: null, index: -1 });
  });

  it("goes back and re-narrates with a fresh sequence id", () => {
    const { seq, speaker } = setup();
    seq.start();
    const firstId = speaker.lastID();
    seq.next();

    seq.back();

    const againId = speaker.lastID();
    expect(seq.getState()).toMatchObject({ phase: "narrating", index: 0, step: { id: "intro" } });
    expect(seq.getState().seen).toEqual(["intro", "plain"]);
    expect(againId).toMatch(/:intro$/);
    expect(againId).not.toBe(firstId);
    expect(Number(againId.split(":")[0])).toBeGreaterThan(Number(firstId.split(":")[0]));
  });

  it("goes back from a non-skippable step", () => {
    const { seq, speaker } = setup();
    seq.start(2);
    const lockedId = speaker.lastID();
    seq.back();
    expect(seq.getState()).toMatchObject({ phase: "ready", index: 1, step: { id: "plain" } });
    expect(speaker.lastID()).not.toBe(lockedId);
  });

  it("does nothing on back at the first step or after finishing", () => {
    const { seq } = setup();
    seq.start();
    seq.back();
    expect(seq.getState().index).toBe(0);

    seq.skipAll();
    const done = seq.getState();
    seq.back();
    expect(seq.getState()).toEqual(done);
  });

  it("finishes after the last step and ignores further Next presses", () => {
    const { seq } = setup();
    seq.start(3);
    seq.next();
    expect(seq.getState()).toMatchObject({ phase: "done", index: 4, step: null });
    expect(seq.getState().seen).toEqual(["clicky"]);

    seq.next();
    expect(seq.getState()).toMatchObject({ phase: "done", index: 4 });
  });

  it("clamps start and restarts without duplicating seen ids", () => {
    const { seq } = setup();
    seq.start(99);
    expect(seq.getState().index).toBe(3);
    seq.start(-4);
    expect(seq.getState().index).toBe(0);
    seq.next();
    seq.start(0);
    expect(seq.getState().seen).toEqual(["clicky", "intro", "plain"]);
  });

  it("handles an empty step list without speaking", () => {
    const { seq, speaker } = setup([]);
    seq.start();
    expect(seq.getState()).toMatchObject({ phase: "done", index: -1, total: 0, step: null });
    expect(speaker.calls).toHaveLength(0);
  });

  it("ignores a narrator error that arrived before start", () => {
    const { seq } = setup();
    seq.onNarratorEvent({ type: "error", id: "0:none", reason: "stale" });
    seq.start();
    expect(seq.getState()).toMatchObject({ phase: "narrating", captionsOnly: false });
  });

  it("unsubscribes and stays inert after dispose", () => {
    const { seq, speaker } = setup();
    let notifications = 0;
    seq.subscribe(() => {
      notifications += 1;
    });
    seq.start();
    expect(notifications).toBe(1);

    seq.dispose();
    expect(speaker.cancelCount()).toBe(1);

    expect(() => {
      seq.start();
      seq.next();
      seq.back();
      seq.skipStep();
      seq.skipAll();
      seq.setCaptionsOnly(true);
      seq.onNarratorEvent({ type: "end", id: speaker.lastID() });
    }).not.toThrow();

    expect(notifications).toBe(1);
    expect(seq.getState().phase).toBe("narrating");

    const unsubscribe = seq.subscribe(() => {
      notifications += 1;
    });
    unsubscribe();
    expect(notifications).toBe(1);
  });

  it("stops notifying after unsubscribe", () => {
    const { seq } = setup();
    let notifications = 0;
    const unsubscribe = seq.subscribe(() => {
      notifications += 1;
    });
    seq.start();
    unsubscribe();
    seq.onNarratorEvent({ type: "end", id: "1:whatever" });
    seq.next();
    expect(notifications).toBe(1);
  });
});
