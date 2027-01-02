import { HybridNarrator } from "./hybrid-narrator";
import { createNeuralNarrator } from "./neural-narrator";
import { createNullNarrator } from "./null-narrator";
import { createSpeechNarrator } from "./speech-synthesis-narrator";
import { isSpeechSynthesisSupported } from "./support";
import type { Narrator } from "./types";

/** The real narrator, with both engines behind it. Loaded when sound is first wanted. */
export function createPageNarrator(): Narrator {
  const system = isSpeechSynthesisSupported() ? createSpeechNarrator() : createNullNarrator();
  return new HybridNarrator(system, () => createNeuralNarrator());
}
