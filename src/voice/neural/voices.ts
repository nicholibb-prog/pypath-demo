/** Voice ids exposed by the model, with the label shown in Settings. */
export const KOKORO_VOICES: ReadonlyArray<{ id: string; label: string }> = [
  { id: "af_heart", label: "Heart · warm, US" },
  { id: "af_bella", label: "Bella · expressive, US" },
  { id: "af_nicole", label: "Nicole · calm, US" },
  { id: "af_sarah", label: "Sarah · clear, US" },
  { id: "am_michael", label: "Michael · steady, US" },
  { id: "am_fenrir", label: "Fenrir · deep, US" },
  { id: "bf_emma", label: "Emma · warm, UK" },
  { id: "bm_george", label: "George · measured, UK" },
];

export const DEFAULT_KOKORO_VOICE = "af_heart";

/** Approximate one-time download, used to warn before fetching. */
export const KOKORO_DOWNLOAD_MB = 90;
