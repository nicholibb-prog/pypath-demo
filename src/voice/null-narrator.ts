import type { Narrator, NarratorEvent, NarratorListener, VoiceOption, VoiceStatus } from "./types";

/**
 * Captions-only narrator for browsers without the Web Speech API. It reports
 * "unsupported" and answers every speak() with an error event so callers can
 * switch to the visible transcript without special-casing the environment.
 */
export function createNullNarrator(): Narrator {
  const listeners = new Set<NarratorListener>();

  function emit(event: NarratorEvent): void {
    for (const listener of Array.from(listeners)) {
      try {
        listener(event);
      } catch {
        /* a broken UI listener must not break captions */
      }
    }
  }

  return {
    status(): VoiceStatus {
      return "unsupported";
    },
    available(): boolean {
      return false;
    },
    voices(): VoiceOption[] {
      return [];
    },
    setVoice(_voiceId: string | null): void {
      /* no voices to select */
    },
    setRate(_rate: number): void {
      /* nothing to speak */
    },
    speak(text: string, id: string): void {
      if (text.trim().length === 0) {
        emit({ type: "end", id });
        return;
      }
      emit({ type: "error", id, reason: "unsupported" });
    },
    cancel(): void {
      /* nothing in flight */
    },
    pause(): void {
      /* nothing in flight */
    },
    resume(): void {
      /* nothing in flight */
    },
    subscribe(listener: NarratorListener): () => void {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    dispose(): void {
      listeners.clear();
    },
  };
}
