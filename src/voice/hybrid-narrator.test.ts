import { describe, expect, it, vi } from "vitest";
import { HybridNarrator } from "./hybrid-narrator";
import type {
  Narrator,
  NarratorEvent,
  NarratorListener,
  VoiceOption,
  VoiceStatus,
} from "./types";

class FakeNarrator implements Narrator {
  spoken: string[] = [];
  calls: string[] = [];
  state: VoiceStatus = "ready";
  options: VoiceOption[];
  disposed = false;
  allowOnline: boolean | null = null;
  private readonly listeners = new Set<NarratorListener>();

  constructor(
    readonly name: string,
    options: VoiceOption[],
  ) {
    this.options = options;
  }

  status(): VoiceStatus {
    return this.state;
  }
  available(): boolean {
    return this.state !== "unsupported";
  }
  voices(): VoiceOption[] {
    return this.options;
  }
  setVoice(voiceId: string | null): void {
    this.calls.push(`voice:${voiceId ?? "null"}`);
  }
  setRate(rate: number): void {
    this.calls.push(`rate:${rate}`);
  }
  setAllowOnlineVoices(allow: boolean): void {
    this.allowOnline = allow;
    this.calls.push(`online:${allow}`);
  }
  speak(text: string, id: string): void {
    this.spoken.push(text);
    this.emit({ type: "start", id });
    this.emit({ type: "end", id });
  }
  cancel(): void {
    this.calls.push("cancel");
  }
  pause(): void {
    this.calls.push("pause");
  }
  resume(): void {
    this.calls.push("resume");
  }
  subscribe(listener: NarratorListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
  dispose(): void {
    this.disposed = true;
    this.calls.push("dispose");
  }
  emit(event: NarratorEvent): void {
    for (const listener of Array.from(this.listeners)) listener(event);
  }
}

function systemVoice(id: string): VoiceOption {
  return { id, label: `System ${id}`, lang: "en-US", local: true };
}
function neuralVoice(id: string): VoiceOption {
  return { id, label: `Neural ${id}`, lang: "en", local: true };
}

function setup() {
  const system = new FakeNarrator("system", [systemVoice("s1")]);
  const neural = new FakeNarrator("neural", [neuralVoice("n1")]);
  const createNeural = vi.fn(() => neural);
  const narrator = new HybridNarrator(system, createNeural);
  return { narrator, system, neural, createNeural };
}

function record(narrator: HybridNarrator): NarratorEvent[] {
  const events: NarratorEvent[] = [];
  narrator.subscribe((event) => events.push(event));
  return events;
}

describe("HybridNarrator", () => {
  it("speaks through the device engine by default and never builds the model", () => {
    const { narrator, system, createNeural } = setup();

    expect(narrator.status()).toBe("ready");
    expect(narrator.voices()).toEqual([systemVoice("s1")]);
    narrator.speak("Hello", "u1");

    expect(system.spoken).toEqual(["Hello"]);
    expect(createNeural).not.toHaveBeenCalled();
  });

  it("switches to the neural engine on request and routes speech there", () => {
    const { narrator, system, neural, createNeural } = setup();
    const events = record(narrator);

    narrator.setEngine("neural");

    expect(createNeural).toHaveBeenCalledTimes(1);
    expect(narrator.voices()).toEqual([neuralVoice("n1")]);
    expect(events).toContainEqual({ type: "voices", options: [neuralVoice("n1")] });

    narrator.speak("Hello", "u1");
    expect(neural.spoken).toEqual(["Hello"]);
    expect(system.spoken).toEqual([]);
  });

  it("does not build a second model when the engine is selected again", () => {
    const { narrator, createNeural } = setup();
    narrator.setEngine("neural");
    narrator.setEngine("neural");
    expect(createNeural).toHaveBeenCalledTimes(1);
  });

  it("falls back to the device voice when the model reports unsupported", () => {
    const { narrator, system, neural } = setup();
    narrator.setEngine("neural");
    neural.state = "unsupported";

    expect(narrator.status()).toBe("ready");
    expect(narrator.available()).toBe(true);
    expect(narrator.voices()).toEqual([systemVoice("s1")]);

    narrator.speak("Still works", "u1");
    expect(system.spoken).toEqual(["Still works"]);
    expect(neural.spoken).toEqual([]);
  });

  it("forwards events only from the engine that is speaking", () => {
    const { narrator, system, neural } = setup();
    narrator.setEngine("neural");
    const events = record(narrator);
    events.length = 0;

    system.emit({ type: "start", id: "stale" });
    neural.emit({ type: "start", id: "live" });

    expect(events).toEqual([{ type: "start", id: "live" }]);
  });

  it("cancels the other engine when switching so two voices never overlap", () => {
    const { narrator, system, neural } = setup();
    narrator.speak("Device", "u1");
    narrator.setEngine("neural");
    narrator.setEngine("system");

    expect(system.calls).toContain("cancel");
    expect(neural.calls).toContain("cancel");
  });

  it("passes voice, rate and transport controls to the active engine", () => {
    const { narrator, system, neural } = setup();
    narrator.setEngine("neural");

    narrator.setVoice("n1");
    narrator.setRate(1.4);
    narrator.pause();
    narrator.resume();
    narrator.cancel();

    expect(neural.calls).toEqual(["voice:n1", "rate:1.4", "pause", "resume", "cancel"]);
    expect(system.calls).not.toContain("voice:n1");
  });

  it("forwards online-voice consent to the device engine only", () => {
    const { narrator, system, neural } = setup();
    narrator.setEngine("neural");

    narrator.setAllowOnlineVoices(true);

    expect(system.allowOnline).toBe(true);
    expect(neural.allowOnline).toBeNull();
  });

  it("disposes both engines and stops forwarding afterwards", () => {
    const { narrator, system, neural } = setup();
    narrator.setEngine("neural");
    const events = record(narrator);

    narrator.dispose();
    neural.emit({ type: "start", id: "late" });

    expect(system.disposed).toBe(true);
    expect(neural.disposed).toBe(true);
    expect(events).toEqual([]);
  });
});
