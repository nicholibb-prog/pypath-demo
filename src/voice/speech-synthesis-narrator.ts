import type {
  Narrator,
  NarratorEvent,
  NarratorListener,
  VoiceOption,
  VoiceStatus,
} from "./types";
import { clampVoiceRate } from "./prefs";
import { toUtterances } from "./prosody";
import { bestVoice, isOnlineVoice, ONLINE_VOICE_MARKER } from "./voice-ranking";

const DEFAULT_RATE = 1;

/** True only when both halves of the Web Speech API are present. */
export function isSpeechSynthesisSupported(): boolean {
  if (typeof window === "undefined") return false;
  if (typeof SpeechSynthesisUtterance === "undefined") return false;
  try {
    return "speechSynthesis" in window;
  } catch {
    return false;
  }
}

function readSynthesis(): SpeechSynthesis | null {
  try {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
    return window.speechSynthesis ?? null;
  } catch {
    return null;
  }
}

function readUtteranceCtor(): typeof SpeechSynthesisUtterance | null {
  try {
    return typeof SpeechSynthesisUtterance === "undefined" ? null : SpeechSynthesisUtterance;
  } catch {
    return null;
  }
}

function voiceOptionId(voice: SpeechSynthesisVoice): string {
  return voice.voiceURI || voice.name;
}

function toVoiceOption(voice: SpeechSynthesisVoice): VoiceOption {
  return {
    id: voiceOptionId(voice),
    label: voice.name,
    lang: voice.lang,
    // Edge reports localService=true for some of its Azure voices; the "Online"
    // in the name is what actually tells us the audio is generated remotely.
    local: voice.localService === true && !ONLINE_VOICE_MARKER.test(voice.name),
  };
}

/**
 * Web Speech API narrator. Speaks one utterance at a time, tags every event
 * with the caller's id, and never throws when the API is missing. A cancelled
 * utterance stays silent: only completion (end) or failure (error) settles.
 */
export class SpeechSynthesisNarrator implements Narrator {
  private readonly synth: SpeechSynthesis | null;
  private readonly Utterance: typeof SpeechSynthesisUtterance | null;
  private readonly listeners = new Set<NarratorListener>();

  private nativeVoices: SpeechSynthesisVoice[] = [];
  private options: VoiceOption[] = [];
  private voicesKey = "";
  private voiceId: string | null = null;
  private rate = DEFAULT_RATE;
  private allowOnlineVoices = false;

  private currentId: string | null = null;
  private currentUtterance: SpeechSynthesisUtterance | null = null;

  /**
   * One caller's text may be several utterances. Speaking sentence by sentence
   * starts the audio sooner and gives the engine natural places to breathe;
   * a generation counter makes every stale callback a no-op.
   */
  private generation = 0;
  private queued: string[] = [];

  private voiceListener: (() => void) | null = null;
  private usesOnVoicesChanged = false;
  private disposed = false;

  constructor() {
    const synth = readSynthesis();
    const Utterance = readUtteranceCtor();
    const usable = synth !== null && Utterance !== null;
    this.synth = usable ? synth : null;
    this.Utterance = usable ? Utterance : null;
    if (this.synth && this.Utterance) {
      this.refreshVoices(false);
      this.listenForVoices();
    }
  }

  status(): VoiceStatus {
    return this.available() ? "ready" : "unsupported";
  }

  available(): boolean {
    // A speakable voice, not merely a speech API object. Chromium on Linux
    // exposes the API even when the OS has no voices installed, and reporting
    // "ready" in that state is how narration ends up silently dead.
    return !this.disposed && this.synth !== null && this.Utterance !== null && this.options.length > 0;
  }

  voices(): VoiceOption[] {
    return this.options.slice();
  }

  setVoice(voiceId: string | null): void {
    this.voiceId = typeof voiceId === "string" && voiceId.length > 0 ? voiceId : null;
  }

  setRate(rate: number): void {
    this.rate = clampVoiceRate(rate);
  }

  /**
   * Consent for cloud voices. Off means an online voice is never selected, even
   * if one is stored, so turning the switch off takes effect on the next
   * sentence without rewriting the learner's saved choice.
   */
  setAllowOnlineVoices(allow: boolean): void {
    this.allowOnlineVoices = allow === true;
  }

  speak(text: string, id: string): void {
    if (text.trim().length === 0) {
      this.emit({ type: "end", id });
      return;
    }

    const synth = this.synth;
    const Utterance = this.Utterance;
    if (this.disposed || !synth || !Utterance) {
      this.emit({ type: "error", id, reason: "unsupported" });
      return;
    }

    // Shape prose for the ear and cut it into utterance-sized pieces. A whole
    // paragraph as one utterance delays the start of audio by seconds and
    // flattens the prosody.
    const pieces = toUtterances(text);
    if (pieces.length === 0) {
      this.emit({ type: "end", id });
      return;
    }

    this.cancelCurrent(synth);
    // getVoices() is often empty on the first call; try again before speaking.
    if (this.options.length === 0) this.refreshVoices(true);
    if (this.options.length === 0) {
      // Still nothing to speak with: the API exists, but the device has no
      // voices. Say so instead of handing the engine an unvoicable utterance
      // and swallowing the resulting error.
      this.emit({ type: "error", id, reason: "no-voices" });
      return;
    }

    this.generation += 1;
    const generation = this.generation;
    this.queued = pieces.slice(1);

    this.emit({ type: "start", id });
    this.speakPiece(pieces[0]!, generation, id);
  }

  private speakPiece(text: string, generation: number, id: string): void {
    if (generation !== this.generation || this.disposed) return;
    const synth = this.synth;
    const Utterance = this.Utterance;
    if (!synth || !Utterance) {
      this.emit({ type: "error", id, reason: "unsupported" });
      return;
    }

    const utterance = new Utterance(text);
    utterance.text = text;
    utterance.rate = this.rate;
    const voice = this.pickVoice();
    if (voice) utterance.voice = voice;
    // Without an explicit lang, engines fall back to the *system* locale, so a
    // machine set to another language reads English copy with the wrong
    // phonetics. Prefer the chosen voice's language; the app's copy is English.
    utterance.lang = voice?.lang || "en-US";

    this.currentId = id;
    this.currentUtterance = utterance;
    utterance.onend = () => {
      // A chunk that belongs to an abandoned request must not advance anything.
      if (generation !== this.generation) return;
      // `onerror` may already have settled this utterance; a second callback is stale.
      if (this.currentUtterance !== utterance) return;
      this.currentUtterance = null;
      this.currentId = null;
      const next = this.queued.shift();
      if (next !== undefined) {
        this.speakPiece(next, generation, id);
        return;
      }
      this.emit({ type: "end", id });
    };
    utterance.onerror = (event) => {
      if (generation !== this.generation) return;
      const reason = event.error || "speech-error";
      this.settle(utterance, id, { type: "error", id, reason });
    };

    try {
      synth.speak(utterance);
    } catch (error) {
      const reason = error instanceof Error ? error.message : "speak-failed";
      this.settle(utterance, id, { type: "error", id, reason });
    }
  }

  cancel(): void {
    const synth = this.synth;
    // cancelCurrent already asks the engine to stop when something was in
    // flight; only ask again when there was nothing to cancel.
    const cancelled = this.cancelCurrent(synth ?? undefined);
    if (this.disposed || !synth || cancelled) return;
    try {
      synth.cancel();
    } catch {
      /* the engine may already be gone; cancellation stays silent either way */
    }
  }

  pause(): void {
    if (!this.available()) return;
    try {
      this.synth?.pause();
    } catch {
      /* no-op when the engine rejects the call */
    }
  }

  resume(): void {
    if (!this.available()) return;
    try {
      this.synth?.resume();
    } catch {
      /* no-op when the engine rejects the call */
    }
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
    this.forgetCurrent();
    const synth = this.synth;
    if (synth) {
      try {
        synth.cancel();
      } catch {
        /* disposal must not throw */
      }
      const listener = this.voiceListener;
      if (listener && typeof synth.removeEventListener === "function") {
        try {
          synth.removeEventListener("voiceschanged", listener);
        } catch {
          /* ignore */
        }
      }
      if (this.usesOnVoicesChanged) {
        try {
          synth.onvoiceschanged = null;
        } catch {
          /* ignore */
        }
      }
    }
    this.voiceListener = null;
    this.listeners.clear();
  }

  private cancelCurrent(synth?: SpeechSynthesis): boolean {
    // Bump first: every callback already in flight becomes stale.
    this.generation += 1;
    this.queued = [];
    const hadUtterance = this.currentUtterance !== null;
    this.forgetCurrent();
    if (!hadUtterance || !synth) return false;
    try {
      synth.cancel();
    } catch {
      /* starting the next utterance is still safe */
    }
    return true;
  }

  /** Drop the in-flight utterance without emitting end: cancellation is not completion. */
  private forgetCurrent(): void {
    const utterance = this.currentUtterance;
    if (utterance) {
      utterance.onend = null;
      utterance.onerror = null;
    }
    this.currentUtterance = null;
    this.currentId = null;
  }

  private settle(utterance: SpeechSynthesisUtterance, id: string, event: NarratorEvent): void {
    if (this.currentUtterance !== utterance || this.currentId !== id) return;
    this.forgetCurrent();
    this.emit(event);
  }

  private pickVoice(): SpeechSynthesisVoice | null {
    const list = this.nativeVoices;
    const stored = this.voiceId;
    if (stored) {
      const exact = list.find((voice) => voiceOptionId(voice) === stored);
      // A saved online voice only wins while consent is still on.
      if (exact && (this.allowOnlineVoices || !isOnlineVoice(toVoiceOption(exact)))) return exact;
    }
    // On-device voices first (nothing leaves the machine), then the most
    // natural-sounding of that tier — see voice-ranking.ts. With consent, the
    // cloud "Natural" voices are promoted instead of filtered out. Falling back
    // to `list[0]` is how a tutor ends up sounding like a 1990s answering
    // machine.
    const ranked = bestVoice(list.map(toVoiceOption), {
      localOnly: !this.allowOnlineVoices,
      allowOnline: this.allowOnlineVoices,
    });
    if (ranked) {
      const match = list.find((voice) => voiceOptionId(voice) === ranked.id);
      if (match) return match;
    }
    if (this.allowOnlineVoices) return list[0] ?? null;
    return list.find((voice) => voice.localService === true) ?? list[0] ?? null;
  }

  private refreshVoices(notify: boolean): void {
    const synth = this.synth;
    if (!synth) return;
    let native: SpeechSynthesisVoice[] = [];
    try {
      const list = synth.getVoices();
      if (Array.isArray(list)) native = list;
    } catch {
      native = [];
    }
    this.nativeVoices = native;
    const options = native.map(toVoiceOption);
    const key = options
      .map((option) => [option.id, option.label, option.lang, String(option.local)].join("\u0000"))
      .join("\u0001");
    const changed = key !== this.voicesKey;
    this.voicesKey = key;
    this.options = options;
    if (notify && changed) this.emit({ type: "voices", options: options.slice() });
  }

  private listenForVoices(): void {
    const synth = this.synth;
    if (!synth) return;
    const listener = () => {
      this.refreshVoices(true);
    };
    this.voiceListener = listener;
    if (typeof synth.addEventListener === "function") {
      synth.addEventListener("voiceschanged", listener);
    } else {
      synth.onvoiceschanged = listener;
      this.usesOnVoicesChanged = true;
    }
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

export function createSpeechNarrator(): Narrator {
  return new SpeechSynthesisNarrator();
}
