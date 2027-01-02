/**
 * A narrator backed by a neural TTS model running on the learner's machine.
 *
 * Synthesized audio is played through Web Audio rather than handed to the OS
 * speech engine, so the voice is identical on every platform. Synthesis is
 * pipelined: the next sentence is generated while the current one plays, which
 * matters because a single sentence takes a moment on a CPU.
 *
 * Every event is tagged with the caller's id and guarded by a generation
 * counter, so a cancelled request can never speak, advance, or emit.
 */
import type { Narrator, NarratorEvent, NarratorListener, VoiceOption, VoiceStatus } from "./types";
import { clampVoiceRate } from "./prefs";
import { toUtterances } from "./prosody";
import {
  DEFAULT_KOKORO_VOICE,
  KOKORO_VOICES,
  type NeuralEngine,
  type SynthesizedAudio,
} from "./neural/kokoro";

export interface NeuralNarratorDeps {
  /** Injected in tests; the default loads the real model. */
  loadEngine?: (onProgress: (percent: number) => void) => Promise<NeuralEngine>;
  /** Injected in tests; the default creates a page AudioContext. */
  createAudioContext?: () => AudioContext;
}

type State = "idle" | "loading" | "ready" | "failed";

function defaultAudioContext(): AudioContext {
  const Ctor =
    typeof AudioContext !== "undefined"
      ? AudioContext
      : (globalThis as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) throw new Error("no-audio-context");
  return new Ctor();
}

export class NeuralNarrator implements Narrator {
  private readonly deps: NeuralNarratorDeps;
  private readonly listeners = new Set<NarratorListener>();

  private state: State = "idle";
  private engine: NeuralEngine | null = null;
  private loading: Promise<boolean> | null = null;

  private voiceId = DEFAULT_KOKORO_VOICE;
  private rate = 1;
  private progress = 0;

  private context: AudioContext | null = null;
  private source: AudioBufferSourceNode | null = null;
  private generation = 0;
  private disposed = false;

  constructor(deps: NeuralNarratorDeps = {}) {
    this.deps = deps;
  }

  status(): VoiceStatus {
    if (this.disposed) return "unsupported";
    if (this.state === "loading") return "loading";
    if (this.state === "ready") return "ready";
    if (this.state === "failed") return "unsupported";
    // Idle is "ready" in the sense that nothing is wrong yet: selecting this
    // engine starts the load.
    return "ready";
  }

  available(): boolean {
    if (this.disposed) return false;
    try {
      return typeof this.deps.createAudioContext === "function" || typeof AudioContext !== "undefined";
    } catch {
      return false;
    }
  }

  voices(): VoiceOption[] {
    return KOKORO_VOICES.map((voice) => ({ id: voice.id, label: voice.label, lang: "en", local: true }));
  }

  setVoice(voiceId: string | null): void {
    if (typeof voiceId !== "string" || voiceId.length === 0) {
      this.voiceId = DEFAULT_KOKORO_VOICE;
      return;
    }
    this.voiceId = KOKORO_VOICES.some((voice) => voice.id === voiceId) ? voiceId : DEFAULT_KOKORO_VOICE;
  }

  setRate(rate: number): void {
    this.rate = clampVoiceRate(rate);
  }

  /** Download progress 0–100 while the model loads. */
  loadProgress(): number {
    return this.progress;
  }

  /** Start loading without speaking. Idempotent and safe to call on every render. */
  preload(): Promise<boolean> {
    if (this.disposed) return Promise.resolve(false);
    if (this.state === "ready") return Promise.resolve(true);
    if (this.loading) return this.loading;
    this.state = "loading";
    this.progress = 0;
    this.emit({ type: "status", status: "loading" });
    this.loading = this.load().finally(() => {
      this.loading = null;
    });
    return this.loading;
  }

  private async load(): Promise<boolean> {
    try {
      const loadEngine =
        this.deps.loadEngine ??
        ((onProgress: (percent: number) => void) => import("./neural/kokoro").then((m) => m.loadKokoro(onProgress)));
      const engine = await loadEngine((percent) => {
        if (this.disposed) return;
        this.progress = percent;
        this.emit({ type: "progress", percent });
      });
      if (this.disposed) {
        engine.dispose();
        return false;
      }
      this.engine = engine;
      this.state = "ready";
      this.progress = 100;
      this.emit({ type: "voices", options: this.voices() });
      this.emit({ type: "status", status: "ready" });
      return true;
    } catch (error) {
      this.state = "failed";
      const reason = error instanceof Error ? error.message : "neural-load-failed";
      this.emit({ type: "error", id: "neural-load", reason });
      this.emit({ type: "status", status: "unsupported" });
      return false;
    }
  }

  speak(text: string, id: string): void {
    if (text.trim().length === 0) {
      this.emit({ type: "end", id });
      return;
    }
    if (this.disposed) {
      this.emit({ type: "error", id, reason: "unsupported" });
      return;
    }

    const chunks = toUtterances(text);
    if (chunks.length === 0) {
      this.emit({ type: "end", id });
      return;
    }

    this.generation += 1;
    const generation = this.generation;
    this.stopSource();
    void this.run(chunks, generation, id);
  }

  private async run(chunks: string[], generation: number, id: string): Promise<void> {
    const ready = await this.preload();
    if (generation !== this.generation || this.disposed) return;
    if (!ready || !this.engine) {
      this.emit({ type: "error", id, reason: "neural-unavailable" });
      return;
    }

    try {
      let pending: Promise<SynthesizedAudio> | null = this.synthesize(chunks[0]!);
      let started = false;
      for (let index = 0; index < chunks.length; index += 1) {
        const audio = await pending!;
        if (generation !== this.generation || this.disposed) return;
        // Generate the next sentence while this one is playing.
        pending = index + 1 < chunks.length ? this.synthesize(chunks[index + 1]!) : null;
        if (!started) {
          started = true;
          this.emit({ type: "start", id });
        }
        await this.play(audio, generation);
        if (generation !== this.generation || this.disposed) return;
      }
      this.emit({ type: "end", id });
    } catch (error) {
      if (generation !== this.generation) return;
      const reason = error instanceof Error ? error.message : "neural-speak-failed";
      this.emit({ type: "error", id, reason });
    }
  }

  private synthesize(text: string): Promise<SynthesizedAudio> {
    const engine = this.engine;
    if (!engine) return Promise.reject(new Error("neural-unavailable"));
    return engine.synthesize(text, this.voiceId, this.rate);
  }

  private audioContext(): AudioContext {
    if (this.context) return this.context;
    const create = this.deps.createAudioContext ?? defaultAudioContext;
    this.context = create();
    return this.context;
  }

  private async play(audio: SynthesizedAudio, generation: number): Promise<void> {
    if (audio.samples.length === 0) return;
    const context = this.audioContext();
    // A context created before a user gesture starts suspended.
    if (context.state === "suspended") {
      try {
        await context.resume();
      } catch {
        /* playback below still throws a clear error if the context stays locked */
      }
    }
    if (generation !== this.generation) return;

    const buffer = context.createBuffer(1, audio.samples.length, audio.sampleRate);
    // .set accepts any ArrayLike, which sidesteps the SharedArrayBuffer typing
    // mismatch between onnxruntime's Float32Array and copyToChannel's.
    buffer.getChannelData(0).set(audio.samples);

    const source = context.createBufferSource();
    source.buffer = buffer;
    // The engine already generated the speech at `this.rate`.
    this.source = source;

    await new Promise<void>((resolve) => {
      let settled = false;
      const finish = (): void => {
        if (settled) return;
        settled = true;
        resolve();
      };
      source.onended = finish;
      try {
        source.start();
      } catch {
        finish();
        return;
      }
      // A stop() from cancel() may not fire onended in every engine.
      if (generation !== this.generation) {
        try {
          source.stop();
        } catch {
          /* ignore */
        }
        finish();
      }
    });
    if (this.source === source) this.source = null;
  }

  cancel(): void {
    this.generation += 1;
    this.stopSource();
  }

  private stopSource(): void {
    const source = this.source;
    this.source = null;
    if (!source) return;
    try {
      source.onended = null;
      source.stop();
    } catch {
      /* already stopped */
    }
  }

  pause(): void {
    void this.context?.suspend().catch(() => undefined);
  }

  resume(): void {
    void this.context?.resume().catch(() => undefined);
  }

  subscribe(listener: NarratorListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.generation += 1;
    this.stopSource();
    this.engine?.dispose();
    this.engine = null;
    const context = this.context;
    this.context = null;
    if (context) {
      try {
        void context.close().catch(() => undefined);
      } catch {
        /* ignore */
      }
    }
    this.listeners.clear();
  }

  private emit(event: NarratorEvent): void {
    for (const listener of Array.from(this.listeners)) {
      try {
        listener(event);
      } catch {
        /* a broken UI listener must not stop narration */
      }
    }
  }
}

export function createNeuralNarrator(deps?: NeuralNarratorDeps): Narrator {
  return new NeuralNarrator(deps);
}
