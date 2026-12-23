import { describe, expect, it, vi } from "vitest";
import { NeuralNarrator } from "./neural-narrator";
import type { NeuralEngine, SynthesizedAudio } from "./neural/kokoro";
import type { NarratorEvent } from "./types";

const LONG_ONE = "The first sentence is comfortably longer than the merge threshold.";
const LONG_TWO = "The second sentence is also longer than the merge threshold.";

class FakeBuffer {
  readonly data: Float32Array;
  constructor(
    readonly length: number,
    readonly sampleRate: number,
  ) {
    this.data = new Float32Array(length);
  }
  getChannelData(): Float32Array {
    return this.data;
  }
}

class FakeSource {
  buffer: FakeBuffer | null = null;
  onended: (() => void) | null = null;
  playbackRate = { value: 1 };
  started = false;
  stopped = false;
  constructor(private readonly autoEnd: boolean) {}
  start = (): void => {
    this.started = true;
    if (this.autoEnd) this.onended?.();
  };
  stop = (): void => {
    this.stopped = true;
  };
}

function fakeAudio(options: { autoEnd?: boolean } = {}): { context: AudioContext; sources: FakeSource[] } {
  const autoEnd = options.autoEnd !== false;
  const sources: FakeSource[] = [];
  const context = {
    state: "running",
    createBuffer: (_channels: number, length: number, sampleRate: number) =>
      new FakeBuffer(length, sampleRate),
    createBufferSource: () => {
      const source = new FakeSource(autoEnd);
      sources.push(source);
      return source;
    },
    resume: async () => undefined,
    suspend: async () => undefined,
    close: async () => undefined,
  } as unknown as AudioContext;
  return { context, sources };
}

function engineStub(synthesize: NeuralEngine["synthesize"]): NeuralEngine {
  return { synthesize, dispose: vi.fn() };
}

function record(narrator: NeuralNarrator): NarratorEvent[] {
  const events: NarratorEvent[] = [];
  narrator.subscribe((event) => events.push(event));
  return events;
}

async function waitForEnd(events: NarratorEvent[], id: string): Promise<void> {
  await vi.waitFor(() => {
    expect(events.some((event) => event.type === "end" && event.id === id)).toBe(true);
  });
}

describe("NeuralNarrator", () => {
  it("synthesizes each utterance, plays it, and reports start then end", async () => {
    const calls: Array<{ text: string; voice: string; speed: number }> = [];
    const engine = engineStub(async (text, voice, speed) => {
      calls.push({ text, voice, speed });
      return { samples: new Float32Array([0.1, -0.1, 0.05]), sampleRate: 24000 } satisfies SynthesizedAudio;
    });
    const { context, sources } = fakeAudio();
    const narrator = new NeuralNarrator({
      loadEngine: async () => engine,
      createAudioContext: () => context,
    });
    narrator.setVoice("bf_emma");
    narrator.setRate(1.2);
    const events = record(narrator);

    narrator.speak(`${LONG_ONE} ${LONG_TWO}`, "u1");
    await waitForEnd(events, "u1");

    expect(calls).toHaveLength(2);
    expect(calls[0]).toEqual({ text: LONG_ONE, voice: "bf_emma", speed: 1.2 });
    expect(calls[1]?.text).toBe(LONG_TWO);
    expect(sources).toHaveLength(2);
    expect(sources.every((source) => source.started && source.buffer?.sampleRate === 24000)).toBe(true);
    expect(events.filter((event) => event.type === "start")).toEqual([{ type: "start", id: "u1" }]);
    expect(events.filter((event) => event.type === "end")).toEqual([{ type: "end", id: "u1" }]);
  });

  it("falls back to the default voice for an unknown id", async () => {
    const calls: string[] = [];
    const engine = engineStub(async (_text, voice) => {
      calls.push(voice);
      return { samples: new Float32Array([0.1]), sampleRate: 24000 };
    });
    const narrator = new NeuralNarrator({
      loadEngine: async () => engine,
      createAudioContext: () => fakeAudio().context,
    });
    narrator.setVoice("not-a-real-speaker");
    const events = record(narrator);

    narrator.speak(LONG_ONE, "u1");
    await waitForEnd(events, "u1");

    expect(calls).toEqual(["af_heart"]);
  });

  it("reports download progress while the model loads", async () => {
    const onProgressSeen: number[] = [];
    const engine = engineStub(async () => ({ samples: new Float32Array([0.1]), sampleRate: 24000 }));
    const narrator = new NeuralNarrator({
      loadEngine: async (onProgress) => {
        onProgress(30);
        onProgress(75);
        return engine;
      },
      createAudioContext: () => fakeAudio().context,
    });
    narrator.subscribe((event) => {
      if (event.type === "progress") onProgressSeen.push(event.percent);
    });
    const events = record(narrator);

    narrator.speak(LONG_ONE, "u1");
    await waitForEnd(events, "u1");

    expect(onProgressSeen).toEqual([30, 75]);
    expect(narrator.loadProgress()).toBe(100);
  });

  it("reports a clear error when the model cannot load", async () => {
    const narrator = new NeuralNarrator({
      loadEngine: async () => {
        throw new Error("no-network");
      },
      createAudioContext: () => fakeAudio().context,
    });
    const events = record(narrator);

    narrator.speak(LONG_ONE, "u1");
    await vi.waitFor(() => {
      expect(events.some((event) => event.type === "error" && event.id === "u1")).toBe(true);
    });

    expect(events).toContainEqual({ type: "error", id: "u1", reason: "neural-unavailable" });
    expect(narrator.status()).toBe("unsupported");
    expect(narrator.available()).toBe(true);
  });

  it("never speaks after cancel, even if synthesis was still running", async () => {
    let release!: (audio: SynthesizedAudio) => void;
    const engine = engineStub(
      () =>
        new Promise<SynthesizedAudio>((resolve) => {
          release = resolve;
        }),
    );
    const { context, sources } = fakeAudio();
    const narrator = new NeuralNarrator({
      loadEngine: async () => engine,
      createAudioContext: () => context,
    });
    const events = record(narrator);

    narrator.speak(LONG_ONE, "u1");
    await vi.waitFor(() => expect(release).toBeDefined());
    narrator.cancel();
    release({ samples: new Float32Array([0.1]), sampleRate: 24000 });
    await new Promise((resolve) => setTimeout(resolve, 10));

    expect(events.some((event) => event.type === "start")).toBe(false);
    expect(events.some((event) => event.type === "end")).toBe(false);
    expect(sources).toHaveLength(0);
  });

  it("stops the playing source on cancel", async () => {
    const engine = engineStub(async () => ({ samples: new Float32Array([0.1]), sampleRate: 24000 }));
    const { context, sources } = fakeAudio({ autoEnd: false });
    const narrator = new NeuralNarrator({
      loadEngine: async () => engine,
      createAudioContext: () => context,
    });
    narrator.speak(`${LONG_ONE} ${LONG_TWO}`, "u1");
    await vi.waitFor(() => expect(sources.length).toBeGreaterThan(0));

    narrator.cancel();
    expect(sources[0]?.stopped).toBe(true);
  });

  it("disposes the engine and context once", async () => {
    const engine = engineStub(async () => ({ samples: new Float32Array([0.1]), sampleRate: 24000 }));
    const context = fakeAudio().context;
    const close = vi.spyOn(context, "close");
    const narrator = new NeuralNarrator({
      loadEngine: async () => engine,
      createAudioContext: () => context,
    });

    narrator.speak(LONG_ONE, "u1");
    await vi.waitFor(() => expect(narrator.status()).toBe("ready"));
    narrator.dispose();
    narrator.dispose();

    expect(engine.dispose).toHaveBeenCalledTimes(1);
    expect(close).toHaveBeenCalledTimes(1);
    expect(narrator.status()).toBe("unsupported");
  });

  it("exposes the bundled voices as local options", () => {
    const narrator = new NeuralNarrator({ createAudioContext: () => fakeAudio().context });
    const voices = narrator.voices();
    expect(voices.length).toBeGreaterThan(0);
    expect(voices.every((voice) => voice.local)).toBe(true);
    expect(voices.map((voice) => voice.id)).toContain("af_heart");
  });
});
