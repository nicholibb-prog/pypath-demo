import type { Narrator, NarratorEvent, NarratorListener, VoiceEngine, VoiceOption, VoiceStatus } from "./types";

/**
 * Stands in for the real narrator until sound is wanted. Sound is off by
 * default, so most visits never load the speech code at all. Settings made
 * before then are remembered, and the latest line to speak waits for it.
 */
export class DeferredNarrator implements Narrator {
  private real: Narrator | null = null;
  private waking: Promise<void> | null = null;
  private disposed = false;
  private readonly listeners = new Set<NarratorListener>();
  private engine: VoiceEngine = "system";
  private allowOnline: boolean | null = null;
  private voiceId: string | null = null;
  private rate = 1;
  private waiting: { text: string; id: string } | null = null;

  constructor(
    private readonly load: () => Promise<Narrator>,
    private readonly supported: boolean,
  ) {}

  /** Load the real narrator. Safe to call on every render. */
  wake(): void {
    if (this.real || this.disposed) return;
    this.waking ??= this.load().then(
      (real) => this.adopt(real),
      () => {
        this.waking = null;
        const line = this.waiting;
        this.waiting = null;
        // The tour waits for each line, so it must hear that this one will not be spoken.
        if (line) this.emit({ type: "error", id: line.id, reason: "load-failed" });
      },
    );
  }

  private adopt(real: Narrator): void {
    if (this.disposed) {
      real.dispose();
      return;
    }
    this.real = real;
    real.subscribe((event) => this.emit(event));
    real.setEngine?.(this.engine);
    if (this.allowOnline !== null) real.setAllowOnlineVoices?.(this.allowOnline);
    real.setVoice(this.voiceId);
    real.setRate(this.rate);
    this.emit({ type: "voices", options: real.voices() });
    this.emit({ type: "status", status: real.status() });
    const line = this.waiting;
    this.waiting = null;
    if (line) real.speak(line.text, line.id);
  }

  status(): VoiceStatus {
    return this.real?.status() ?? (this.supported ? "ready" : "unsupported");
  }

  available(): boolean {
    return this.real?.available() ?? this.supported;
  }

  voices(): VoiceOption[] {
    return this.real?.voices() ?? [];
  }

  setEngine(engine: VoiceEngine): void {
    this.engine = engine;
    this.real?.setEngine?.(engine);
  }

  setAllowOnlineVoices(allow: boolean): void {
    this.allowOnline = allow;
    this.real?.setAllowOnlineVoices?.(allow);
  }

  setVoice(voiceId: string | null): void {
    this.voiceId = voiceId;
    this.real?.setVoice(voiceId);
  }

  setRate(rate: number): void {
    this.rate = rate;
    this.real?.setRate(rate);
  }

  speak(text: string, id: string): void {
    if (this.real) {
      this.real.speak(text, id);
      return;
    }
    this.waiting = { text, id };
    this.wake();
  }

  cancel(): void {
    this.waiting = null;
    this.real?.cancel();
  }

  pause(): void {
    this.real?.pause();
  }

  resume(): void {
    this.real?.resume();
  }

  subscribe(listener: NarratorListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  dispose(): void {
    this.disposed = true;
    this.waiting = null;
    this.real?.dispose();
    this.real = null;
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
