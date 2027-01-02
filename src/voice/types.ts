/**
 * Voice layer contracts.
 *
 * PyPath is local-first with no backend, so the only zero-dependency narration
 * source is the browser's Web Speech API. Everything here is written so the app
 * degrades to silent captions on a machine with no voices, and so narration can
 * be swapped for a pre-rendered <audio> queue later without touching callers.
 */

export type VoiceStatus = "unsupported" | "loading" | "ready" | "muted";

/** Which speech engine the learner selected. */
export type VoiceEngine = "system" | "neural";

export interface VoiceOption {
  /** Stable id handed back to setVoice(). Maps to speechSynthesis voiceURI. */
  id: string;
  label: string;
  lang: string;
  /** True when the voice ships with the OS (offline) rather than a cloud voice. */
  local: boolean;
}

export type NarratorEvent =
  | { type: "start"; id: string }
  | { type: "end"; id: string }
  | { type: "error"; id: string; reason: string }
  | { type: "voices"; options: VoiceOption[] }
  | { type: "status"; status: VoiceStatus }
  /** 0–100 while an on-device model downloads. */
  | { type: "progress"; percent: number };

export type NarratorListener = (event: NarratorEvent) => void;

/**
 * A narrator never blocks. speak() returns immediately and completion arrives
 * as a NarratorEvent carrying the same id, so callers can ignore stale events
 * from an utterance they have already abandoned.
 */
export interface Narrator {
  status(): VoiceStatus;
  available(): boolean;
  voices(): VoiceOption[];
  setVoice(voiceId: string | null): void;
  setRate(rate: number): void;
  speak(text: string, id: string): void;
  cancel(): void;
  pause(): void;
  resume(): void;
  subscribe(listener: NarratorListener): () => void;
  /** Present on narrators that can switch between engines. */
  setEngine?(engine: VoiceEngine): void;
  /**
   * Consent switch for cloud voices. Present on narrators that use the Web
   * Speech API; when false they never choose an online voice.
   */
  setAllowOnlineVoices?(allow: boolean): void;
  /** Present on a narrator that loads its engines late: load them now. */
  wake?(): void;
  dispose(): void;
}
