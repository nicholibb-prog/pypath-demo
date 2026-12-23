/**
 * Large Pyodide files `loadPyodide` always fetches for v0.27.7 (full build).
 * Sizes are the uncompressed CDN payloads measured 2026-10-05. They are only
 * a progress denominator — a missing or resized file does not fail startup.
 */
export const PYODIDE_WARM_FILES = [
  { name: "pyodide.asm.wasm", bytes: 10_105_545 },
  { name: "python_stdlib.zip", bytes: 2_360_737 },
  { name: "pyodide-lock.json", bytes: 112_205 },
] as const;

/** Emscripten glue. Imported in parallel; `loadPyodide` skips it once the global exists. */
export const PYODIDE_ASM_JS = "pyodide.asm.js";

export function pyodideWarmBytes(): number {
  return PYODIDE_WARM_FILES.reduce((sum, file) => sum + file.bytes, 0);
}

/**
 * Map downloaded bytes onto the download phase (5%–70%). Init and ready
 * occupy the rest so the bar never claims "done" before `loadPyodide` resolves.
 */
export function runtimeDownloadFraction(loaded: number, total: number): number {
  if (total <= 0) return 0.08;
  const ratio = Math.max(0, loaded) / total;
  return Math.min(0.7, 0.05 + 0.65 * ratio);
}
