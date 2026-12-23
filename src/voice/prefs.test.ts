import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  DEFAULT_VOICE_PREFS,
  VOICE_PREFS_KEY,
  clampVoiceRate,
  loadVoicePrefs,
  saveVoicePrefs,
} from "./prefs";

function storeRaw(raw: string): void {
  localStorage.setItem(VOICE_PREFS_KEY, raw);
}

function readRaw(): unknown {
  return JSON.parse(localStorage.getItem(VOICE_PREFS_KEY) ?? "null") as unknown;
}

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("loadVoicePrefs", () => {
  it("returns safe defaults when nothing is stored", () => {
    expect(loadVoicePrefs()).toEqual({
      enabled: false,
      voiceId: null,
      rate: 1,
      engine: "system",
      neuralVoice: null,
      allowOnlineVoices: false,
    });
    expect(DEFAULT_VOICE_PREFS).toEqual({
      enabled: false,
      voiceId: null,
      rate: 1,
      engine: "system",
      neuralVoice: null,
      allowOnlineVoices: false,
    });
  });

  it("never throws on corrupt JSON or a non-object payload", () => {
    for (const raw of ["{not json", "42", "null", "[]", '"hello"']) {
      storeRaw(raw);
      expect(() => loadVoicePrefs()).not.toThrow();
      expect(loadVoicePrefs()).toEqual(DEFAULT_VOICE_PREFS);
    }
  });

  it("validates each field and falls back per field", () => {
    storeRaw(JSON.stringify({ enabled: "yes", voiceId: 42, rate: "fast" }));
    expect(loadVoicePrefs()).toEqual(DEFAULT_VOICE_PREFS);

    storeRaw(JSON.stringify({ enabled: true }));
    expect(loadVoicePrefs()).toEqual({
      enabled: true,
      voiceId: null,
      rate: 1,
      engine: "system",
      neuralVoice: null,
      allowOnlineVoices: false,
    });

    storeRaw(JSON.stringify({ enabled: false, voiceId: "voice-2", rate: 1.5 }));
    expect(loadVoicePrefs()).toEqual({
      enabled: false,
      voiceId: "voice-2",
      rate: 1.5,
      engine: "system",
      neuralVoice: null,
      allowOnlineVoices: false,
    });
  });

  it("clamps the stored rate on load", () => {
    storeRaw(JSON.stringify({ enabled: true, voiceId: null, rate: 99 }));
    expect(loadVoicePrefs().rate).toBe(2);

    storeRaw(JSON.stringify({ enabled: true, voiceId: null, rate: 0.1 }));
    expect(loadVoicePrefs().rate).toBe(0.5);

    storeRaw(JSON.stringify({ enabled: true, voiceId: null, rate: -4 }));
    expect(loadVoicePrefs().rate).toBe(0.5);
  });

  it("normalizes an empty voice id and ignores unknown keys", () => {
    storeRaw(JSON.stringify({ enabled: true, voiceId: "", rate: 1.1, extra: "ignored" }));
    expect(loadVoicePrefs()).toEqual({
      enabled: true,
      voiceId: null,
      rate: 1.1,
      engine: "system",
      neuralVoice: null,
      allowOnlineVoices: false,
    });
  });

  it("returns defaults when localStorage itself throws", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("storage disabled");
    });
    expect(loadVoicePrefs()).toEqual(DEFAULT_VOICE_PREFS);
  });
});

describe("online voice consent", () => {
  it("is off unless the stored value is exactly true", () => {
    storeRaw(JSON.stringify({ allowOnlineVoices: true }));
    expect(loadVoicePrefs().allowOnlineVoices).toBe(true);

    for (const value of [false, "true", 1, null, "yes"]) {
      storeRaw(JSON.stringify({ allowOnlineVoices: value }));
      expect(loadVoicePrefs().allowOnlineVoices).toBe(false);
    }
  });

  it("reads a payload written before the switch existed as declined", () => {
    storeRaw(JSON.stringify({ enabled: true, voiceId: "v1", rate: 1.1, engine: "system" }));
    expect(loadVoicePrefs().allowOnlineVoices).toBe(false);
  });

  it("round-trips the consent choice", () => {
    saveVoicePrefs({
      enabled: true,
      voiceId: "edge-aria",
      rate: 1,
      engine: "system",
      neuralVoice: null,
      allowOnlineVoices: true,
    });
    expect(loadVoicePrefs().allowOnlineVoices).toBe(true);
    expect(loadVoicePrefs().voiceId).toBe("edge-aria");
  });
});

describe("saveVoicePrefs", () => {
  it("round-trips a valid value", () => {
    const prefs = {
      enabled: true,
      voiceId: "voice-7",
      rate: 1.3,
      engine: "system" as const,
      neuralVoice: null,
      allowOnlineVoices: false,
    };
    saveVoicePrefs(prefs);
    expect(readRaw()).toEqual(prefs);
    expect(loadVoicePrefs()).toEqual(prefs);
  });

  it("round-trips the neural engine choice", () => {
    const prefs = {
      enabled: true,
      voiceId: null,
      rate: 1,
      engine: "neural" as const,
      neuralVoice: "bf_emma",
      allowOnlineVoices: false,
    };
    saveVoicePrefs(prefs);
    expect(loadVoicePrefs()).toEqual(prefs);
  });

  it("clamps and normalizes before writing", () => {
    saveVoicePrefs({ enabled: true, voiceId: "", rate: 10, engine: "neural", neuralVoice: "", allowOnlineVoices: false });
    expect(readRaw()).toEqual({
      enabled: true,
      voiceId: null,
      rate: 2,
      engine: "neural",
      neuralVoice: null,
      allowOnlineVoices: false,
    });
  });

  it("treats an unknown engine as the device voice", () => {
    localStorage.setItem("pypath.voice.v1", JSON.stringify({ enabled: true, voiceId: null, rate: 1, engine: "mainframe" }));
    expect(loadVoicePrefs().engine).toBe("system");
  });

  it("reads a pre-engine payload as the device voice", () => {
    localStorage.setItem("pypath.voice.v1", JSON.stringify({ enabled: true, voiceId: "v1", rate: 1.1 }));
    expect(loadVoicePrefs()).toEqual({
      enabled: true,
      voiceId: "v1",
      rate: 1.1,
      engine: "system",
      neuralVoice: null,
      allowOnlineVoices: false,
    });
  });

  it("uses the documented storage key", () => {
    saveVoicePrefs({
      enabled: false,
      voiceId: null,
      rate: 1,
      engine: "system",
      neuralVoice: null,
      allowOnlineVoices: false,
    });
    expect(localStorage.getItem("pypath.voice.v1")).not.toBeNull();
  });

  it("stays silent when localStorage throws", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("quota exceeded");
    });
    expect(() =>
      saveVoicePrefs({
        enabled: true,
        voiceId: null,
        rate: 1,
        engine: "system",
        neuralVoice: null,
        allowOnlineVoices: true,
      }),
    ).not.toThrow();
  });
});

describe("clampVoiceRate", () => {
  it("keeps values inside 0.5–2.0 inclusive", () => {
    expect(clampVoiceRate(0.5)).toBe(0.5);
    expect(clampVoiceRate(2)).toBe(2);
    expect(clampVoiceRate(0.75)).toBe(0.75);
    expect(clampVoiceRate(0)).toBe(0.5);
    expect(clampVoiceRate(3)).toBe(2);
  });

  it("repairs non-finite values to the default", () => {
    expect(clampVoiceRate(Number.NaN)).toBe(1);
    expect(clampVoiceRate(Number.POSITIVE_INFINITY)).toBe(1);
    expect(clampVoiceRate(Number.NEGATIVE_INFINITY)).toBe(1);
  });
});
