import { useCallback, useEffect, useRef, useState } from "react";
import type { Narrator, VoiceEngine, VoiceOption, VoiceStatus } from "./types";
import type { VoicePrefs } from "./prefs";
import { clampVoiceRate, loadVoicePrefs, saveVoicePrefs } from "./prefs";
import { DeferredNarrator } from "./deferred-narrator";
import { DEFAULT_KOKORO_VOICE } from "./neural/voices";
import { isSpeechSynthesisSupported } from "./support";

/**
 * One narrator per page. StrictMode mounts the hook twice in development and
 * several components may use it, but the underlying speech engine is global.
 */
let sharedNarrator: Narrator | null = null;

type Engines = typeof import("./engines");
let engines: Engines | null = null;

export async function loadVoiceEngines(): Promise<Engines> {
  engines ??= await import("./engines");
  return engines;
}

function getNarrator(): Narrator {
  sharedNarrator ??= engines
    ? engines.createPageNarrator()
    : new DeferredNarrator(async () => (await loadVoiceEngines()).createPageNarrator(), isSpeechSynthesisSupported());
  return sharedNarrator;
}

function sameVoices(a: VoiceOption[], b: VoiceOption[]): boolean {
  if (a.length !== b.length) return false;
  return a.every((voice, index) => {
    const other = b[index];
    return (
      other !== undefined &&
      voice.id === other.id &&
      voice.label === other.label &&
      voice.lang === other.lang &&
      voice.local === other.local
    );
  });
}

function mergePrefs(base: VoicePrefs, patch: Partial<VoicePrefs>): VoicePrefs {
  return {
    enabled: typeof patch.enabled === "boolean" ? patch.enabled : base.enabled,
    voiceId:
      patch.voiceId === undefined
        ? base.voiceId
        : typeof patch.voiceId === "string" && patch.voiceId.length > 0
          ? patch.voiceId
          : null,
    rate: typeof patch.rate === "number" ? clampVoiceRate(patch.rate) : base.rate,
    engine: patch.engine === "neural" || patch.engine === "system" ? patch.engine : base.engine,
    neuralVoice:
      patch.neuralVoice === undefined
        ? base.neuralVoice
        : typeof patch.neuralVoice === "string" && patch.neuralVoice.length > 0
          ? patch.neuralVoice
          : null,
    allowOnlineVoices:
      typeof patch.allowOnlineVoices === "boolean" ? patch.allowOnlineVoices : base.allowOnlineVoices,
  };
}

/** `listVoices` is for the settings screens, which need the device's voices even while sound is off. */
export function useNarrator({ listVoices = false }: { listVoices?: boolean } = {}): {
  narrator: Narrator;
  prefs: VoicePrefs;
  setPrefs: (patch: Partial<VoicePrefs>) => void;
  voices: VoiceOption[];
  status: VoiceStatus;
  progress: number;
} {
  const narrator = getNarrator();
  const [prefs, setPrefsState] = useState<VoicePrefs>(() => loadVoicePrefs());
  const prefsRef = useRef<VoicePrefs>(prefs);
  prefsRef.current = prefs;
  const [voices, setVoices] = useState<VoiceOption[]>(() => narrator.voices());
  const [engineStatus, setEngineStatus] = useState<VoiceStatus>(() => narrator.status());
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    function apply(next: VoiceOption[]): void {
      setVoices((prev) => (sameVoices(prev, next) ? prev : next));
    }
    apply(narrator.voices());
    const unsubscribe = narrator.subscribe((event) => {
      if (event.type === "voices") apply(event.options);
      if (event.type === "status") setEngineStatus(event.status);
      if (event.type === "progress") setProgress(event.percent);
      // The engine can also discover at speak time that there is nothing to
      // speak with. Stop claiming "ready" so the UI offers the natural voice
      // instead of silently doing nothing.
      if (event.type === "error" && event.reason === "no-voices") setEngineStatus("unsupported");
    });
    return unsubscribe;
  }, [narrator]);

  const wanted = listVoices || prefs.enabled;
  useEffect(() => {
    if (wanted) narrator.wake?.();
  }, [narrator, wanted]);

  // Selecting the neural engine starts the model download; the hybrid narrator
  // creates it on demand and reports progress through events.
  useEffect(() => {
    narrator.setEngine?.(prefs.engine as VoiceEngine);
    setEngineStatus(narrator.status());
    setVoices(narrator.voices());
  }, [narrator, prefs.engine]);

  useEffect(() => {
    narrator.setAllowOnlineVoices?.(prefs.allowOnlineVoices);
    narrator.setVoice(prefs.engine === "neural" ? prefs.neuralVoice ?? DEFAULT_KOKORO_VOICE : prefs.voiceId);
    narrator.setRate(prefs.rate);
  }, [narrator, prefs.voiceId, prefs.neuralVoice, prefs.rate, prefs.engine, prefs.allowOnlineVoices]);

  const setPrefs = useCallback(
    (patch: Partial<VoicePrefs>) => {
      const next = mergePrefs(prefsRef.current, patch);
      prefsRef.current = next;
      narrator.setAllowOnlineVoices?.(next.allowOnlineVoices);
      narrator.setVoice(next.engine === "neural" ? next.neuralVoice ?? DEFAULT_KOKORO_VOICE : next.voiceId);
      narrator.setRate(next.rate);
      saveVoicePrefs(next);
      setPrefsState(next);
    },
    [narrator],
  );

  const status: VoiceStatus =
    engineStatus === "unsupported"
      ? "unsupported"
      : engineStatus === "loading"
        ? "loading"
        : prefs.enabled
          ? "ready"
          : "muted";

  return { narrator, prefs, setPrefs, voices, status, progress };
}
