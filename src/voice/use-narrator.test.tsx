import { act, renderHook } from "@testing-library/react";
import { StrictMode } from "react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { NarratorEvent, NarratorListener } from "./types";

class FakeUtterance {
  text: string;
  voice: SpeechSynthesisVoice | null = null;
  rate = 1;
  onend: (() => void) | null = null;
  onerror: ((event: SpeechSynthesisErrorEvent) => void) | null = null;

  constructor(text = "") {
    this.text = text;
  }
}

class FakeSynth {
  spoken: FakeUtterance[] = [];
  voices: SpeechSynthesisVoice[] = [];
  cancelCount = 0;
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
    /* unused by the hook */
  }

  resume(): void {
    /* unused by the hook */
  }

  addEventListener(type: string, listener: () => void): void {
    if (type === "voiceschanged") this.voiceListeners.add(listener);
  }

  removeEventListener(type: string, listener: () => void): void {
    if (type === "voiceschanged") this.voiceListeners.delete(listener);
  }

  changeVoices(next: SpeechSynthesisVoice[]): void {
    this.voices = next;
    for (const listener of Array.from(this.voiceListeners)) listener();
  }
}

function voice(voiceURI: string, name: string, lang: string): SpeechSynthesisVoice {
  return { voiceURI, name, lang, localService: true, default: false } as unknown as SpeechSynthesisVoice;
}

function installSpeech(initial: SpeechSynthesisVoice[] = []): FakeSynth {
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

async function loadUseNarrator(): Promise<typeof import("./useNarrator").useNarrator> {
  const mod = await import("./useNarrator");
  await mod.loadVoiceEngines();
  return mod.useNarrator;
}

beforeEach(() => {
  removeSpeech();
  localStorage.clear();
  vi.resetModules();
});

afterEach(() => {
  removeSpeech();
  vi.restoreAllMocks();
  localStorage.clear();
});

describe("useNarrator", () => {
  it("starts muted with default prefs and exposes the loaded voices", async () => {
    installSpeech([voice("en-1", "Samantha", "en-US")]);
    const useNarrator = await loadUseNarrator();
    const { result } = renderHook(() => useNarrator());

    expect(result.current.status).toBe("muted");
    expect(result.current.prefs).toEqual({
      enabled: false,
      voiceId: null,
      rate: 1,
      engine: "system",
      neuralVoice: null,
      allowOnlineVoices: false,
    });
    expect(result.current.voices).toEqual([
      { id: "en-1", label: "Samantha", lang: "en-US", local: true },
    ]);
  });

  it("applies setPrefs to the narrator immediately and persists it", async () => {
    const synth = installSpeech([voice("en-1", "Samantha", "en-US")]);
    const useNarrator = await loadUseNarrator();
    const { result } = renderHook(() => useNarrator());

    act(() => {
      result.current.setPrefs({ enabled: true, rate: 1.6, voiceId: "en-1" });
    });

    expect(result.current.status).toBe("ready");
    expect(result.current.prefs).toEqual({
      enabled: true,
      voiceId: "en-1",
      rate: 1.6,
      engine: "system",
      neuralVoice: null,
      allowOnlineVoices: false,
    });
    expect(JSON.parse(localStorage.getItem("pypath.voice.v1") ?? "null")).toEqual({
      enabled: true,
      voiceId: "en-1",
      rate: 1.6,
      engine: "system",
      neuralVoice: null,
      allowOnlineVoices: false,
    });

    act(() => {
      result.current.setPrefs({ rate: 9 });
    });
    expect(result.current.prefs.rate).toBe(2);

    act(() => {
      result.current.narrator.speak("Hello", "s1");
    });
    const utterance = synth.spoken[0]!;
    expect(utterance.rate).toBe(2);
    expect(utterance.voice?.voiceURI).toBe("en-1");
  });

  it("loads stored prefs and applies voice and rate on mount", async () => {
    localStorage.setItem(
      "pypath.voice.v1",
      JSON.stringify({ enabled: true, voiceId: "en-2", rate: 1.5 }),
    );
    const synth = installSpeech([voice("en-1", "Samantha", "en-US"), voice("en-2", "Daniel", "en-GB")]);
    const useNarrator = await loadUseNarrator();
    const { result } = renderHook(() => useNarrator());

    expect(result.current.prefs).toEqual({
      enabled: true,
      voiceId: "en-2",
      rate: 1.5,
      engine: "system",
      neuralVoice: null,
      allowOnlineVoices: false,
    });
    expect(result.current.status).toBe("ready");

    act(() => {
      result.current.narrator.speak("Stored", "s2");
    });
    const utterance = synth.spoken[0]!;
    expect(utterance.rate).toBe(1.5);
    expect(utterance.voice?.voiceURI).toBe("en-2");
  });

  it("updates the voice list from narrator voices events", async () => {
    const synth = installSpeech();
    const useNarrator = await loadUseNarrator();
    const { result } = renderHook(() => useNarrator());
    expect(result.current.voices).toEqual([]);

    act(() => {
      synth.changeVoices([voice("en-3", "Karen", "en-AU")]);
    });

    expect(result.current.voices).toEqual([
      { id: "en-3", label: "Karen", lang: "en-AU", local: true },
    ]);
  });

  it("shares one narrator across hooks and survives StrictMode double mounting", async () => {
    installSpeech([voice("en-1", "Samantha", "en-US")]);
    const useNarrator = await loadUseNarrator();
    const wrapper = ({ children }: { children: ReactNode }) => <StrictMode>{children}</StrictMode>;

    const first = renderHook(() => useNarrator(), { wrapper });
    const second = renderHook(() => useNarrator());

    expect(first.result.current.narrator).toBe(second.result.current.narrator);
    expect(first.result.current.narrator.available()).toBe(true);
    expect(first.result.current.status).toBe("muted");
  });

  it("subscribes in an effect and unsubscribes on unmount", async () => {
    installSpeech();
    const useNarrator = await loadUseNarrator();
    // The hook listens to the router, not the engine: the engine subscription
    // is owned by the shared narrator and outlives any one component.
    const { HybridNarrator: RouterClass } = await import("./hybrid-narrator");
    const originalSubscribe = RouterClass.prototype.subscribe;
    const unsubscribeSpy = vi.fn();
    const subscribeSpy = vi
      .spyOn(RouterClass.prototype, "subscribe")
      .mockImplementation(function (this: InstanceType<typeof RouterClass>, listener: NarratorListener) {
        const unsubscribe = originalSubscribe.call(this, listener);
        return () => {
          unsubscribeSpy();
          unsubscribe();
        };
      });

    const { unmount } = renderHook(() => useNarrator());
    expect(subscribeSpy).toHaveBeenCalledTimes(1);

    unmount();
    expect(unsubscribeSpy).toHaveBeenCalledTimes(1);
  });

  it("degrades to an unsupported captions-only narrator when speech is absent", async () => {
    const useNarrator = await loadUseNarrator();
    const { result } = renderHook(() => useNarrator());

    expect(result.current.status).toBe("unsupported");
    expect(result.current.narrator.available()).toBe(false);
    expect(result.current.voices).toEqual([]);

    const events: NarratorEvent[] = [];
    act(() => {
      const unsubscribe = result.current.narrator.subscribe((event) => events.push(event));
      result.current.narrator.speak("Hello", "u1");
      unsubscribe();
    });
    expect(events).toEqual([{ type: "error", id: "u1", reason: "unsupported" }]);

    act(() => {
      result.current.setPrefs({ enabled: true });
    });
    expect(result.current.status).toBe("unsupported");
    expect(JSON.parse(localStorage.getItem("pypath.voice.v1") ?? "null")).toEqual({
      enabled: true,
      voiceId: null,
      rate: 1,
      engine: "system",
      neuralVoice: null,
      allowOnlineVoices: false,
    });
  });

  it("forwards online-voice consent to the engine and persists it", async () => {
    const synth = installSpeech([
      voice("en-1", "Samantha", "en-US"),
      voice("edge-aria", "Microsoft Aria Online (Natural) - English (United States)", "en-US"),
    ]);
    const useNarrator = await loadUseNarrator();
    const { result } = renderHook(() => useNarrator());

    act(() => {
      result.current.setPrefs({ allowOnlineVoices: true });
    });

    expect(result.current.prefs.allowOnlineVoices).toBe(true);
    const stored = JSON.parse(localStorage.getItem("pypath.voice.v1") ?? "null") as {
      allowOnlineVoices?: boolean;
    };
    expect(stored.allowOnlineVoices).toBe(true);

    act(() => {
      result.current.narrator.speak("Hello", "s1");
    });
    expect(synth.spoken[0]!.voice?.voiceURI).toBe("edge-aria");

    act(() => {
      result.current.setPrefs({ allowOnlineVoices: false });
    });
    act(() => {
      result.current.narrator.speak("Hello again", "s2");
    });
    expect(synth.spoken[1]!.voice?.voiceURI).toBe("en-1");
  });
});
