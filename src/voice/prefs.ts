import type { VoiceEngine } from "./types";

export interface VoicePrefs {
  enabled: boolean;
  /** System (Web Speech) voice id. */
  voiceId: string | null;
  rate: number;
  /** Which engine speaks: the OS voices, or the on-device neural model. */
  engine: VoiceEngine;
  /** Neural voice id (Kokoro speaker). Null means "the default voice". */
  neuralVoice: string | null;
  /**
   * The learner allowed cloud voices (Microsoft Edge "Online (Natural)", Google
   * network voices). Off by default: with it off, speech never leaves the
   * machine, and online voices are neither chosen nor ranked.
   */
  allowOnlineVoices: boolean;
}

export const VOICE_PREFS_KEY = "pypath.voice.v1";

export const DEFAULT_VOICE_PREFS: VoicePrefs = {
  enabled: false,
  voiceId: null,
  rate: 1,
  engine: "system",
  neuralVoice: null,
  allowOnlineVoices: false,
};

const MIN_RATE = 0.5;
const MAX_RATE = 2;

/** SpeechSynthesisUtterance.rate is only predictable inside 0.5–2.0. */
export function clampVoiceRate(rate: number): number {
  if (!Number.isFinite(rate)) return DEFAULT_VOICE_PREFS.rate;
  return Math.min(MAX_RATE, Math.max(MIN_RATE, rate));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeVoiceId(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 ? value : null;
}

function normalizeEngine(value: unknown): VoiceEngine {
  return value === "neural" ? "neural" : "system";
}

function normalizePrefs(value: Record<string, unknown>): VoicePrefs {
  return {
    enabled: typeof value.enabled === "boolean" ? value.enabled : DEFAULT_VOICE_PREFS.enabled,
    voiceId: normalizeVoiceId(value.voiceId),
    rate: typeof value.rate === "number" ? clampVoiceRate(value.rate) : DEFAULT_VOICE_PREFS.rate,
    engine: normalizeEngine(value.engine),
    neuralVoice: normalizeVoiceId(value.neuralVoice),
    allowOnlineVoices: value.allowOnlineVoices === true,
  };
}

/**
 * Read the stored prefs field by field. Anything malformed falls back to the
 * default for that field, so a corrupt or hand-edited value cannot crash start.
 * Older payloads without `engine`/`neuralVoice` read as the system voice, and
 * without `allowOnlineVoices` as "keep everything on this machine".
 */
export function loadVoicePrefs(): VoicePrefs {
  try {
    const raw = localStorage.getItem(VOICE_PREFS_KEY);
    if (!raw) return { ...DEFAULT_VOICE_PREFS };
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return { ...DEFAULT_VOICE_PREFS };
    return normalizePrefs(parsed);
  } catch {
    return { ...DEFAULT_VOICE_PREFS };
  }
}

/** Write prefs, clamped and normalized. Storage failures stay silent. */
export function saveVoicePrefs(prefs: VoicePrefs): void {
  try {
    const safe: VoicePrefs = {
      enabled: prefs.enabled === true,
      voiceId: normalizeVoiceId(prefs.voiceId),
      rate: clampVoiceRate(prefs.rate),
      engine: normalizeEngine(prefs.engine),
      neuralVoice: normalizeVoiceId(prefs.neuralVoice),
      allowOnlineVoices: prefs.allowOnlineVoices === true,
    };
    localStorage.setItem(VOICE_PREFS_KEY, JSON.stringify(safe));
  } catch {
    /* private mode or a full disk must not block narration settings */
  }
}
