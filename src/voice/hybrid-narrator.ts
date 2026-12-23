/**
 * One narrator object for the whole page, with two engines behind it.
 *
 * The tour and the tutor panel hold a reference to a single narrator and
 * subscribe to it; swapping the engine in place keeps those subscriptions
 * valid. The neural engine is only constructed when it is actually selected,
 * so choosing the system voice never downloads a model.
 */
import type {
  Narrator,
  NarratorEvent,
  NarratorListener,
  VoiceEngine,
  VoiceOption,
  VoiceStatus,
} from "./types";

interface Preloadable {
  preload?: () => Promise<boolean>;
}

export class HybridNarrator implements Narrator {
  private readonly system: Narrator;
  private readonly createNeural: () => Narrator;
  private neural: Narrator | null = null;
  private engine: VoiceEngine = "system";
  private readonly listeners = new Set<NarratorListener>();
  private readonly unsubscribes: Array<() => void> = [];

  constructor(system: Narrator, createNeural: () => Narrator) {
    this.system = system;
    this.createNeural = createNeural;
    this.listenTo(system);
  }

  private listenTo(narrator: Narrator): void {
    this.unsubscribes.push(
      narrator.subscribe((event) => {
        if (this.active() !== narrator) return;
        this.emit(event);
      }),
    );
  }

  private active(): Narrator {
    if (this.engine === "neural" && this.neural) {
      // A failed model load must not silence the app: keep speaking with the
      // system voices and let the UI say so.
      if (this.neural.status() === "unsupported") return this.system;
      return this.neural;
    }
    return this.system;
  }

  setEngine(engine: VoiceEngine): void {
    if (engine === this.engine) {
      // Still make sure the model starts loading when neural is selected twice.
      if (engine === "neural") void this.preload();
      return;
    }
    this.system.cancel();
    this.neural?.cancel();
    this.engine = engine;
    if (engine === "neural") {
      if (!this.neural) {
        this.neural = this.createNeural();
        this.listenTo(this.neural);
      }
      void this.preload();
    }
    this.emit({ type: "voices", options: this.voices() });
    this.emit({ type: "status", status: this.status() });
  }

  private async preload(): Promise<void> {
    const neural = this.neural as (Narrator & Preloadable) | null;
    try {
      await neural?.preload?.();
    } catch {
      /* the narrator reports its own failure; nothing else to do here */
    }
  }

  status(): VoiceStatus {
    return this.active().status();
  }

  available(): boolean {
    return this.active().available();
  }

  voices(): VoiceOption[] {
    return this.active().voices();
  }

  setVoice(voiceId: string | null): void {
    this.active().setVoice(voiceId);
  }

  setRate(rate: number): void {
    this.active().setRate(rate);
  }

  /**
   * Consent for cloud voices belongs to the device engine; the neural engine is
   * always on-device, so forwarding is a no-op there.
   */
  setAllowOnlineVoices(allow: boolean): void {
    this.system.setAllowOnlineVoices?.(allow);
  }

  speak(text: string, id: string): void {
    this.active().speak(text, id);
  }

  cancel(): void {
    this.active().cancel();
  }

  pause(): void {
    this.active().pause();
  }

  resume(): void {
    this.active().resume();
  }

  subscribe(listener: NarratorListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  dispose(): void {
    for (const unsubscribe of this.unsubscribes) {
      try {
        unsubscribe();
      } catch {
        /* ignore */
      }
    }
    this.unsubscribes.length = 0;
    this.system.dispose();
    this.neural?.dispose();
    this.neural = null;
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
