/**
 * Kokoro-82M, running on the learner's own computer.
 *
 * Why this exists: the Web Speech API can only use voices the OS already has,
 * and on Windows/Chrome those are legacy SAPI voices — the reason narration
 * sounded robotic. Kokoro is an 82M-parameter neural TTS model (Apache-2.0)
 * that runs through onnxruntime-web on the CPU, needs no backend, and never
 * sends text anywhere. The weights (about 90 MB, q8) are downloaded once by
 * transformers.js and cached by the browser.
 *
 * The model is loaded lazily and by a dynamic import, so a learner who never
 * turns narration on never pays for any of it.
 */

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

/** Apache-2.0 ONNX export of Kokoro v1.0. */
export const KOKORO_MODEL = "onnx-community/Kokoro-82M-v1.0-ONNX";

/**
 * The hub resolves `main` unless a revision is named, so an unpinned download
 * would let the weights change under a learner with no visible build change.
 * Pinned to the commit that was audited and measured (2025-02-08). To move it,
 * fetch a new sha and re-run `node out/live-check.mjs` before committing.
 */
export const KOKORO_REVISION = "1939ad2a8e416c0acfeecc08a694d14ef25f2231";

/** Approximate one-time download, used to warn before fetching. */
export const KOKORO_DOWNLOAD_MB = 90;

/**
 * onnxruntime loads its wasm loader and binary at runtime. The build copies
 * them from node_modules to this path (see vite.config.ts), so the voice uses
 * no remote JavaScript at all; only the model weights come from the Hub.
 */
export function onnxRuntimePath(base: string = import.meta.env?.BASE_URL ?? "/"): string {
  return `${base.endsWith("/") ? base : `${base}/`}ort/`;
}

/** Point onnxruntime at the same-origin copy instead of transformers' jsDelivr default. */
async function pointOnnxAtLocalRuntime(): Promise<void> {
  try {
    const { env } = await import("@huggingface/transformers");
    const backends = env.backends as {
      onnx?: { wasm?: { wasmPaths?: string } };
    };
    if (backends.onnx?.wasm) backends.onnx.wasm.wasmPaths = onnxRuntimePath();
  } catch {
    // The bundled default still works when the runtime was not copied; the
    // engine then reports a load error and the app falls back to device voices.
  }
}

export interface SynthesizedAudio {
  samples: Float32Array;
  sampleRate: number;
}

export interface NeuralEngine {
  synthesize(text: string, voiceId: string, speed: number): Promise<SynthesizedAudio>;
  dispose(): void;
}

/** Shape of the bits of kokoro-js this module uses. */
interface KokoroTTS {
  generate(
    text: string,
    options: { voice?: string; speed?: number },
  ): Promise<{ audio: Float32Array; sampling_rate: number }>;
  dispose?: () => void;
}

interface KokoroModule {
  KokoroTTS: {
    from_pretrained(
      id: string,
      options: {
        dtype?: string;
        device?: string;
        revision?: string;
        progress_callback?: (progress: unknown) => void;
      },
    ): Promise<KokoroTTS>;
  };
}

function percentFrom(progress: unknown): number | null {
  if (typeof progress !== "object" || progress === null) return null;
  const record = progress as { status?: unknown; progress?: unknown };
  if (record.status !== "progress" && record.status !== "download") return null;
  const value = record.progress;
  return typeof value === "number" && Number.isFinite(value) ? Math.round(value) : null;
}

/**
 * Load the model. Progress is reported 0–100 when the loader provides it; a
 * loader that reports nothing still resolves, just without a progress bar.
 */
export async function loadKokoro(onProgress?: (percent: number) => void): Promise<NeuralEngine> {
  await pointOnnxAtLocalRuntime();
  const mod = (await import("kokoro-js")) as unknown as KokoroModule;
  const tts = await mod.KokoroTTS.from_pretrained(KOKORO_MODEL, {
    revision: KOKORO_REVISION,
    dtype: "q8",
    // WebGPU is faster but is not supported for every op in this model; wasm
    // with threads (the app sets COOP/COEP) is the predictable choice.
    device: "wasm",
    progress_callback: (progress: unknown) => {
      const percent = percentFrom(progress);
      if (percent !== null) onProgress?.(percent);
    },
  });

  return {
    async synthesize(text, voiceId, speed) {
      const audio = await tts.generate(text, { voice: voiceId, speed });
      return { samples: audio.audio, sampleRate: audio.sampling_rate };
    },
    dispose() {
      try {
        tts.dispose?.();
      } catch {
        /* disposal must not throw */
      }
    },
  };
}
