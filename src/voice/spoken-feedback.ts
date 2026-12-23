/**
 * Tutor text shaped for speech.
 *
 * The on-screen message stays exactly as the tutor wrote it, including code.
 * What is spoken goes through the same prosody pass as the tour, so backticks
 * and operators are words, then it is capped so a long repair does not become
 * a monologue. Callers that have no audio device simply never call this.
 */
import type { TutorMessage } from "../interfaces/tutor";
import { normalizeForSpeech } from "./prosody";

export const SPOKEN_TUTOR_LIMIT = 400;

export function spokenTutorText(message: Pick<TutorMessage, "text" | "nextStep">): string {
  const parts = [message.text.trim()];
  if (message.nextStep?.trim()) parts.push(message.nextStep.trim());
  const shaped = normalizeForSpeech(parts.filter((part) => part.length > 0).join(" "));
  if (shaped.length === 0) return "";
  const sentence = /[.!?…]$/.test(shaped) ? shaped : `${shaped}.`;
  return sentence.slice(0, SPOKEN_TUTOR_LIMIT);
}
