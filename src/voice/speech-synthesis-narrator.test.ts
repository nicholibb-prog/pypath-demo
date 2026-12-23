import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Narrator, NarratorEvent } from "./types";
import {
  SpeechSynthesisNarrator,
  createSpeechNarrator,
  isSpeechSynthesisSupported,
} from "./speech-synthesis-narrator";
import { createNullNarrator } from "./null-narrator";

type EndHandler = (() => void) | null;
type ErrorHandler = ((event: SpeechSynthesisErrorEvent) => void) | null;

class FakeUtterance {
  text: string;
  voice: SpeechSynthesisVoice | null = null;
  rate = 1;
  lang = "";
  onend: EndHandler = null;
  onerror: ErrorHandler = null;

  constructor(text = "") {
    this.text = text;
  }
}

class FakeSynth {
  spoken: FakeUtterance[] = [];
  voices: SpeechSynthesisVoice[] = [];
  cancelCount = 0;
  pauseCount = 0;
  resumeCount = 0;
  private voiceListeners = new Set<() => void>();

  speak(utterance: SpeechSynthesisUtterance): void {
    this.spoken.push(utterance as unknown as FakeUtterance);
  }

  cancel(): void {
    this.cancelCount += 1;
  }

  getVoices(): SpeechSynthesisVoice[] {
    return this.voices;
  }

  pause(): void {
    this.pauseCount += 1;
  }

  resume(): void {
    this.resumeCount += 1;
  }

  addEventListener(type: string, listener: () => void): void {
    if (type === "voiceschanged") this.voiceListeners.add(listener);
  }

  removeEventListener(type: string, listener: () => void): void {
    if (type === "voiceschanged") this.voiceListeners.delete(listener);
  }

  voiceListenerCount(): number {
    return this.voiceListeners.size;
  }

  changeVoices(next: SpeechSynthesisVoice[]): void {
    this.voices = next;
    for (const listener of Array.from(this.voiceListeners)) listener();
  }
}

function voice(
  voiceURI: string,
  name: string,
  lang: string,
  localService = true,
): SpeechSynthesisVoice {
  return { voiceURI, name, lang, localService, default: false } as unknown as SpeechSynthesisVoice;
}

function installSpeech(initial: SpeechSynthesisVoice[] = [voice("en-default", "Samantha", "en-US")]): FakeSynth {
  const synth = new FakeSynth();
  synth.voices = initial;
  Object.defineProperty(window, "speechSynthesis", {
    configurable: true,
    writable: true,
    value: synth,
  });
  const globals = globalThis as unknown as Record<string, unknown>;
  globals.SpeechSynthesisUtterance = FakeUtterance;
  (window as unknown as Record<string, unknown>).SpeechSynthesisUtterance = FakeUtterance;
  return synth;
}

function removeSpeech(): void {
  Reflect.deleteProperty(window, "speechSynthesis");
  const globals = globalThis as unknown as Record<string, unknown>;
  Reflect.deleteProperty(globals, "SpeechSynthesisUtterance");
  Reflect.deleteProperty(window as unknown as Record<string, unknown>, "SpeechSynthesisUtterance");
}

function record(narrator: Narrator): NarratorEvent[] {
  const seen: NarratorEvent[] = [];
  narrator.subscribe((event) => seen.push(event));
  return seen;
}

beforeEach(() => {
  removeSpeech();
  localStorage.clear();
});

afterEach(() => {
  removeSpeech();
  vi.restoreAllMocks();
});

describe("SpeechSynthesisNarrator capability", () => {
  it("reports unsupported and answers speak with an error so callers show captions", () => {
    expect(isSpeechSynthesisSupported()).toBe(false);
    const narrator = new SpeechSynthesisNarrator();
    expect(narrator.available()).toBe(false);
    expect(narrator.status()).toBe("unsupported");
    expect(narrator.voices()).toEqual([]);

    const seen = record(narrator);
    expect(() => narrator.speak("Hello", "a1")).not.toThrow();
    expect(seen).toEqual([{ type: "error", id: "a1", reason: "unsupported" }]);

    expect(() => {
      narrator.cancel();
      narrator.pause();
      narrator.resume();
    }).not.toThrow();

    seen.length = 0;
    narrator.speak("   \n\t", "a2");
    expect(seen).toEqual([{ type: "end", id: "a2" }]);
  });

  it("has createSpeechNarrator report the same capability", () => {
    const narrator = createSpeechNarrator();
    expect(narrator.available()).toBe(false);
    expect(narrator.status()).toBe("unsupported");
  });
});

describe("SpeechSynthesisNarrator speaking", () => {
  it("speaks an utterance and emits start then end with the caller's id", () => {
    const synth = installSpeech([voice("en-us", "Samantha", "en-US")]);
    const narrator = new SpeechSynthesisNarrator();
    expect(narrator.available()).toBe(true);
    expect(narrator.status()).toBe("ready");

    const seen = record(narrator);
    narrator.setRate(1.25);
    narrator.speak("Hello there", "u1");

    expect(seen).toEqual([{ type: "start", id: "u1" }]);
    expect(synth.spoken).toHaveLength(1);
    const utterance = synth.spoken[0]!;
    expect(utterance.text).toBe("Hello there");
    expect(utterance.rate).toBe(1.25);
    expect(utterance.voice?.voiceURI).toBe("en-us");
    // Set explicitly: an empty lang makes engines fall back to the system
    // locale, which mangles English copy on a non-English machine.
    expect(utterance.lang).toBe("en-US");

    utterance.onend?.();
    expect(seen).toEqual([
      { type: "start", id: "u1" },
      { type: "end", id: "u1" },
    ]);
  });

  it("refuses to speak and reports no-voices when the device has no voices", () => {
    const synth = installSpeech([]);
    const narrator = new SpeechSynthesisNarrator();
    const seen = record(narrator);

    expect(narrator.available()).toBe(false);
    expect(narrator.status()).toBe("unsupported");

    narrator.speak("No voices here", "u2");

    expect(synth.spoken).toHaveLength(0);
    expect(seen).toEqual([{ type: "error", id: "u2", reason: "no-voices" }]);
  });

  it("emits end immediately for empty or whitespace text without speaking", () => {    const synth = installSpeech();
    const narrator = new SpeechSynthesisNarrator();
    const seen = record(narrator);

    narrator.speak("   \n\t", "blank");

    expect(synth.spoken).toHaveLength(0);
    expect(seen).toEqual([{ type: "end", id: "blank" }]);
  });

  it("emits exactly one error event when the engine rejects an utterance", () => {
    const synth = installSpeech();
    const narrator = new SpeechSynthesisNarrator();
    const seen = record(narrator);

    narrator.speak("Boom", "e1");
    const utterance = synth.spoken[0]!;
    const staleEnd = utterance.onend;
    utterance.onerror?.({ error: "not-allowed" } as SpeechSynthesisErrorEvent);

    expect(seen).toEqual([
      { type: "start", id: "e1" },
      { type: "error", id: "e1", reason: "not-allowed" },
    ]);

    staleEnd?.();
    expect(seen).toHaveLength(2);
  });

  it("clamps the rate to 0.5–2.0 and repairs non-finite input", () => {
    const synth = installSpeech();
    const narrator = new SpeechSynthesisNarrator();

    narrator.setRate(5);
    narrator.speak("fast", "r1");
    narrator.setRate(0.1);
    narrator.speak("slow", "r2");
    narrator.setRate(Number.NaN);
    narrator.speak("broken", "r3");

    expect(synth.spoken.map((utterance) => utterance.rate)).toEqual([2, 0.5, 1]);
  });

  it("falls back to the first English voice, then the first voice", () => {
    const synth = installSpeech([
      voice("fr-1", "Amelie", "fr-FR"),
      voice("en-1", "Samantha", "en-US"),
    ]);
    const narrator = new SpeechSynthesisNarrator();

    narrator.setVoice("missing");
    narrator.speak("fallback", "v1");
    expect(synth.spoken[0]!.voice?.voiceURI).toBe("en-1");

    narrator.setVoice("fr-1");
    narrator.speak("stored", "v2");
    expect(synth.spoken[1]!.voice?.voiceURI).toBe("fr-1");

    narrator.setVoice(null);
    narrator.speak("auto", "v3");
    expect(synth.spoken[2]!.voice?.voiceURI).toBe("en-1");

    removeSpeech();
    const noEnglish = installSpeech([voice("de-1", "Anna", "de-DE"), voice("fr-2", "Thomas", "fr-FR")]);
    const second = new SpeechSynthesisNarrator();
    second.setVoice("missing");
    second.speak("first voice", "v4");
    expect(noEnglish.spoken[0]!.voice?.voiceURI).toBe("de-1");
  });
});

describe("SpeechSynthesisNarrator cancellation and stale events", () => {
  it("ignores a late end event from an utterance that was cancelled", () => {
    const synth = installSpeech();
    const narrator = new SpeechSynthesisNarrator();
    const seen = record(narrator);

    narrator.speak("first", "a");
    const first = synth.spoken[0]!;
    const lateEnd = first.onend;

    narrator.cancel();
    expect(synth.cancelCount).toBe(1);

    lateEnd?.();
    expect(seen).toEqual([{ type: "start", id: "a" }]);
  });

  it("does not emit end for cancel, and ignores stale ends once a new utterance starts", () => {
    const synth = installSpeech();
    const narrator = new SpeechSynthesisNarrator();
    const seen = record(narrator);

    narrator.speak("one", "1");
    const first = synth.spoken[0]!;
    const staleEnd = first.onend;

    narrator.cancel();
    expect(seen).toEqual([{ type: "start", id: "1" }]);

    narrator.speak("two", "2");
    const second = synth.spoken[1]!;
    staleEnd?.();
    expect(seen.filter((event) => event.type === "end")).toEqual([]);

    second.onend?.();
    expect(seen.filter((event) => event.type === "end")).toEqual([{ type: "end", id: "2" }]);
  });

  it("cancels the in-flight utterance before speaking the next one", () => {
    const synth = installSpeech();
    const narrator = new SpeechSynthesisNarrator();

    narrator.speak("one", "1");
    narrator.speak("two", "2");

    expect(synth.cancelCount).toBe(1);
    expect(synth.spoken.map((utterance) => utterance.text)).toEqual(["one", "two"]);
  });
});

describe("SpeechSynthesisNarrator voices", () => {
  it("maps voices and emits a voices event when the list changes", () => {
    const synth = installSpeech([]);
    const narrator = new SpeechSynthesisNarrator();
    expect(narrator.voices()).toEqual([]);
    const seen = record(narrator);

    synth.changeVoices([
      voice("en-1", "Samantha", "en-US", true),
      voice("en-2", "Daniel", "en-GB", false),
    ]);

    const expected = [
      { id: "en-1", label: "Samantha", lang: "en-US", local: true },
      { id: "en-2", label: "Daniel", lang: "en-GB", local: false },
    ];
    expect(seen).toEqual([{ type: "voices", options: expected }]);
    expect(narrator.voices()).toEqual(expected);

    synth.changeVoices([
      voice("en-1", "Samantha", "en-US", true),
      voice("en-2", "Daniel", "en-GB", false),
    ]);
    expect(seen).toHaveLength(1);
  });

  it("handles a voiceschanged listener and removes it on dispose", () => {
    const synth = installSpeech();
    const narrator = new SpeechSynthesisNarrator();
    expect(synth.voiceListenerCount()).toBe(1);

    narrator.dispose();
    expect(synth.voiceListenerCount()).toBe(0);
    expect(narrator.available()).toBe(false);
    expect(() => narrator.dispose()).not.toThrow();
  });
});

describe("SpeechSynthesisNarrator online voices", () => {
  const EDGE_ARIA = "Microsoft Aria Online (Natural) - English (United States)";

  function edgeList(): SpeechSynthesisVoice[] {
    return [voice("local-david", "Microsoft David Desktop", "en-US", true), voice("edge-aria", EDGE_ARIA, "en-US", false)];
  }

  it("reports an Edge Natural voice as online even when localService says otherwise", () => {
    installSpeech([voice("edge-aria", EDGE_ARIA, "en-US", true)]);
    const narrator = new SpeechSynthesisNarrator();
    expect(narrator.voices()).toEqual([
      { id: "edge-aria", label: EDGE_ARIA, lang: "en-US", local: false },
    ]);
  });

  it("never picks an online voice until consent is given", () => {
    const synth = installSpeech(edgeList());
    const narrator = new SpeechSynthesisNarrator();

    narrator.speak("hello", "a");
    expect(synth.spoken[0]!.voice?.voiceURI).toBe("local-david");
  });

  it("picks the Edge Natural voice once consent is given", () => {
    const synth = installSpeech(edgeList());
    const narrator = new SpeechSynthesisNarrator();

    narrator.setAllowOnlineVoices(true);
    narrator.speak("hello", "a");
    expect(synth.spoken[0]!.voice?.voiceURI).toBe("edge-aria");
  });

  it("ignores a saved online voice after consent is withdrawn", () => {
    const synth = installSpeech(edgeList());
    const narrator = new SpeechSynthesisNarrator();

    narrator.setAllowOnlineVoices(true);
    narrator.setVoice("edge-aria");
    narrator.speak("online", "1");
    narrator.setAllowOnlineVoices(false);
    narrator.speak("offline", "2");

    expect(synth.spoken.map((utterance) => utterance.voice?.voiceURI)).toEqual(["edge-aria", "local-david"]);
  });
});

describe("SpeechSynthesisNarrator subscription and controls", () => {
  it("stops delivering events after unsubscribe", () => {
    const synth = installSpeech();
    const narrator = new SpeechSynthesisNarrator();
    const listener = vi.fn();
    const unsubscribe = narrator.subscribe(listener);

    narrator.speak("a", "1");
    expect(listener).toHaveBeenCalledTimes(1);

    unsubscribe();
    unsubscribe();
    narrator.speak("b", "2");
    expect(listener).toHaveBeenCalledTimes(1);
    expect(synth.spoken).toHaveLength(2);
  });

  it("delegates pause and resume while available", () => {
    const synth = installSpeech();
    const narrator = new SpeechSynthesisNarrator();

    narrator.pause();
    narrator.resume();

    expect(synth.pauseCount).toBe(1);
    expect(synth.resumeCount).toBe(1);
  });

  it("dispose cancels in flight speech without emitting end and drops listeners", () => {
    const synth = installSpeech();
    const narrator = new SpeechSynthesisNarrator();
    const seen = record(narrator);
    const listener = vi.fn();
    narrator.subscribe(listener);

    narrator.speak("a", "1");
    narrator.dispose();

    expect(synth.cancelCount).toBe(1);
    expect(seen).toEqual([{ type: "start", id: "1" }]);

    narrator.speak("b", "2");
    expect(listener).toHaveBeenCalledTimes(1);
    expect(seen).toEqual([{ type: "start", id: "1" }]);
  });
});

describe("createNullNarrator", () => {
  it("is unsupported, silent, and signals captions on speak", () => {
    const narrator = createNullNarrator();
    expect(narrator.status()).toBe("unsupported");
    expect(narrator.available()).toBe(false);
    expect(narrator.voices()).toEqual([]);

    const seen = record(narrator);
    narrator.setVoice("ignored");
    narrator.setRate(1.5);
    narrator.speak("Hello", "n1");
    expect(seen).toEqual([{ type: "error", id: "n1", reason: "unsupported" }]);

    seen.length = 0;
    narrator.speak("  ", "n2");
    expect(seen).toEqual([{ type: "end", id: "n2" }]);

    expect(() => {
      narrator.cancel();
      narrator.pause();
      narrator.resume();
    }).not.toThrow();
  });

  it("honours subscribe, unsubscribe, and dispose", () => {
    const narrator = createNullNarrator();
    const listener = vi.fn();
    const unsubscribe = narrator.subscribe(listener);

    narrator.speak("Hello", "1");
    expect(listener).toHaveBeenCalledTimes(1);

    unsubscribe();
    narrator.speak("Hello", "2");
    expect(listener).toHaveBeenCalledTimes(1);

    narrator.subscribe(listener);
    narrator.dispose();
    narrator.speak("Hello", "3");
    expect(listener).toHaveBeenCalledTimes(1);
  });
});
