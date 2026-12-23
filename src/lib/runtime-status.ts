export interface RuntimeProgress {
  fraction: number;
  message: string;
}

/**
 * Today already prints runner progress. Other routes show the same message
 * only while the Python runtime is still starting, so a finished load does
 * not stick to the lesson chrome.
 */
export function showRuntimeStatus(progress: RuntimeProgress | null | undefined, pathname: string): boolean {
  if (!progress) return false;
  if (!(progress.fraction < 1)) return false;
  if (pathname === "/today") return false;
  return progress.message.trim().length > 0;
}

