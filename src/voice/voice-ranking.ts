/**
 * Which installed voice is the best one to teach with?
 *
 * Browsers list every voice the OS has, in no useful order: legacy formant
 * engines ("Albert"), novelty voices ("Bubbles"), cloud voices, and the one or
 * two neural voices that actually sound human all sit in the same array. Picking
 * `[0]` — or the first English one — is how a tutor ends up sounding like a
 * 1990s answering machine.
 *
 * Scoring is intentionally two-tier: on-device voices outrank cloud voices by
 * default, because PyPath promises that learner text never leaves the machine.
 * Within a tier, naturalness wins. Callers that have the learner's explicit
 * permission for online voices can rank the full list and promote the cloud
 * "Natural" voices that Microsoft Edge and Chrome expose — those are the most
 * human-sounding voices available in a browser, and they are what a learner
 * means by "make it sound real".
 *
 * Pure functions, no DOM.
 */
import type { VoiceOption } from "./types";

/** Engines that are unmistakably synthetic or intended as jokes. */
const LEGACY_OR_NOVELTY =
  /espeak|festival|flite|pico|albert|zarvox|trinoids|bells|boing|bubbles|cellos|jester|organ|superstar|whisper|wobble|bahh|deranged|hysterical|good news|bad news|pipe organ|eddy|flo|grandma|grandpa|rocko|shelley|sandy|junior|ralph|fred|kathy|novelty/i;

/** Labels that advertise a neural/generative engine. */
const NEURAL_MARKER = /natural|neural|premium|enhanced|expressive|hd\b|studio/i;

/**
 * Voices that are known to be pleasant on the platform they ship with. This is
 * a heuristic, not a guarantee — it exists so the default choice is good
 * without the learner having to audition twenty voices.
 */
const KNOWN_GOOD =
  /\b(aria|jenny|guy|sonia|libby|ryan|ava|samantha|serena|daniel|karen|moira|tessa|alex|michelle|emma|brian|zoe|nathan|evan|allison|susan|tom|nicky|aaron|joelle|noelle|steffan)\b/i;

/**
 * Microsoft Edge names its cloud voices "… Online (Natural) - English (…)".
 * Some builds still report localService=true for them, so the name is the more
 * reliable signal that the audio is generated on a server.
 */
export const ONLINE_VOICE_MARKER = /\bonline\b/i;

/** True when speaking with this voice sends the text off the machine. */
export function isOnlineVoice(voice: VoiceOption): boolean {
  return !voice.local || ONLINE_VOICE_MARKER.test(voice.label);
}

const LEGACY_SCORE = -18;
const NEURAL_SCORE = 14;
const KNOWN_GOOD_SCORE = 5;
const LOCAL_SCORE = 8;
const CLOUD_SCORE = -8;
/**
 * A cloud voice that advertises a neural engine, chosen with the learner's
 * consent. The size is deliberate: it must beat a good on-device voice, because
 * otherwise the opt-in would change nothing.
 */
const ONLINE_NATURAL_SCORE = 18;

function languageScore(lang: string): number {
  const normalized = lang.toLowerCase();
  if (normalized.startsWith("en-us")) return 4;
  if (normalized.startsWith("en-gb")) return 3.5;
  if (normalized.startsWith("en")) return 2;
  return -25;
}

export interface ScoreOptions {
  /**
   * The learner said online voices are allowed. Only then does a cloud voice
   * get the neural bonus instead of the cloud penalty.
   */
  allowOnline?: boolean;
}

/**
 * Score one voice. Higher is better; the absolute value is meaningless, only
 * the ordering matters.
 */
export function scoreVoice(voice: VoiceOption, options: ScoreOptions = {}): number {
  let score = 0;
  const neural = NEURAL_MARKER.test(voice.label);
  if (!isOnlineVoice(voice)) {
    score += LOCAL_SCORE;
  } else if (options.allowOnline === true && neural) {
    score += ONLINE_NATURAL_SCORE;
  } else {
    score += CLOUD_SCORE;
  }
  score += languageScore(voice.lang);
  if (neural) score += NEURAL_SCORE;
  if (KNOWN_GOOD.test(voice.label)) score += KNOWN_GOOD_SCORE;
  if (LEGACY_OR_NOVELTY.test(voice.label)) score += LEGACY_SCORE;
  // "Google US English" and friends are cloud voices with good prosody; the
  // brand is a hint, not a promise.
  if (/google/i.test(voice.label)) score += 2;
  return score;
}

export interface RankOptions extends ScoreOptions {
  /**
   * Restrict the result to on-device voices when at least one exists. This is
   * the default posture; set false only with explicit consent for online voices.
   */
  localOnly?: boolean;
}

/** Best-first ordering, stable for equal scores. */
export function rankVoices(voices: VoiceOption[], options: RankOptions = {}): VoiceOption[] {
  const localOnly = options.localOnly !== false;
  const hasLocalVoice = voices.some((voice) => !isOnlineVoice(voice));
  const pool = localOnly && hasLocalVoice ? voices.filter((voice) => !isOnlineVoice(voice)) : voices;
  return pool
    .map((voice, index) => ({ voice, index, score: scoreVoice(voice, options) }))
    .sort((a, b) => (b.score === a.score ? a.index - b.index : b.score - a.score))
    .map((entry) => entry.voice);
}

/** The voice to use when the learner has not chosen one. */
export function bestVoice(voices: VoiceOption[], options: RankOptions = {}): VoiceOption | null {
  return rankVoices(voices, options)[0] ?? null;
}
