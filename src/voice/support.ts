/** True only when both halves of the Web Speech API are present. */
export function isSpeechSynthesisSupported(): boolean {
  if (typeof window === "undefined") return false;
  if (typeof SpeechSynthesisUtterance === "undefined") return false;
  try {
    return "speechSynthesis" in window;
  } catch {
    return false;
  }
}
