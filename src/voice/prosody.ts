/**
 * Text shaping for speech.
 *
 * Raw lesson copy is written for the eye: backticks around code, `==`, arrows,
 * abbreviations like `e.g.`, and long paragraphs. Handing that to a TTS engine
 * produces something that reads like a changelog. These functions turn it into
 * something a person could say out loud, and break it into utterance-sized
 * pieces so the engine can start speaking before the paragraph ends.
 *
 * Pure functions only: no DOM, no speech API, so they are cheap to test.
 */

/** Sentences longer than this get split again, at a clause boundary. */
export const MAX_UTTERANCE_CHARS = 220;
/** Sentences shorter than this are merged with the next one, to avoid choppy speech. */
export const MIN_UTTERANCE_CHARS = 40;

/**
 * Words an engine mangles or rushes. Applied case-insensitively on word
 * boundaries so identifiers like `eggs` are untouched.
 */
const SPEECH_WORDS: ReadonlyArray<readonly [RegExp, string]> = [
  [/\be\.g\./gi, "for example"],
  [/\bi\.e\./gi, "that is"],
  [/\bvs\.?/gi, "versus"],
  [/\betc\./gi, "and so on"],
  [/\bapprox\.?/gi, "about"],
  [/\bw\/o\b/gi, "without"],
  [/\bw\/\b/gi, "with"],
];

/** Code operators, longest first so `==` beats `=`. */
const SPEECH_OPERATORS: ReadonlyArray<readonly [string, string]> = [
  ["**", " to the power of "],
  ["//", " floor divided by "],
  ["==", " equals "],
  ["!=", " is not equal to "],
  [">=", " is at least "],
  ["<=", " is at most "],
  ["->", " gives "],
  ["=>", " gives "],
  ["+=", " plus equals "],
  ["-=", " minus equals "],
  ["+", " plus "],
  ["*", " times "],
  ["=", " equals "],
  ["<", " is less than "],
  [">", " is greater than "],
  ["%", " percent "],
  ["&", " and "],
  ["|", " or "],
];

function splitIdentifier(token: string): string {
  return token
    // snake_case and kebab-case read as separate words
    .replace(/[_-]+/g, " ")
    // camelCase / PascalCase
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2");
}

/**
 * Speak a fragment of Python like a sentence.
 *
 * The goal is comprehension, not punctuation fidelity: the learner is looking
 * at the code, so `print("Hi")` becomes "print, Hi" rather than
 * "print open parenthesis quote Hi quote close parenthesis".
 */
export function speakableCode(code: string): string {
  let out = code.trim();
  if (out.length === 0) return "";

  // Comments are teaching notes; make that explicit rather than reading a '#'
  // as "hash" mid-sentence.
  out = out.replace(/(^|\n)\s*#\s?/g, "$1comment, ");

  for (const [from, to] of SPEECH_OPERATORS) {
    out = out.split(from).join(to);
  }

  // Punctuation that carries no spoken meaning in a code fragment.
  out = out.replace(/["'`]/g, "");
  out = out.replace(/[[\]{}()]/g, " ");
  out = out.replace(/[;]/g, ", ");
  // A trailing colon introduces a block: "then".
  out = out.replace(/:\s*$/gm, ", then");
  out = out.replace(/:/g, ", ");
  // Commas need a following space so engines pause instead of running on.
  out = out.replace(/,+/g, ", ");
  out = out.replace(/\.{3,}/g, ", ");

  out = out
    .split(/\s+/)
    .map((token) => splitIdentifier(token))
    .join(" ");

  return out.replace(/\s{2,}/g, " ").replace(/\s+,/g, ",").trim();
}

/**
 * Shape prose for speech: expand abbreviations, speak inline code, and keep
 * readable punctuation. Fenced code blocks are read line by line.
 */
export function normalizeForSpeech(text: string): string {
  let out = text.replace(/\r\n?/g, "\n");

  // Fenced blocks: read each line as its own phrase.
  out = out.replace(/```[a-zA-Z0-9]*\n([\s\S]*?)```/g, (_match, body: string) =>
    body
      .split("\n")
      .map((line) => speakableCode(line))
      .filter((line) => line.length > 0)
      .join(". "),
  );

  // Inline code spans.
  out = out.replace(/`([^`]+)`/g, (_match, code: string) => speakableCode(code));

  for (const [pattern, replacement] of SPEECH_WORDS) {
    out = out.replace(pattern, replacement);
  }

  // Symbols that appear in prose rather than code.
  out = out
    .replace(/\s*→\s*/g, " leads to ")
    .replace(/\s*⇒\s*/g, " leads to ")
    .replace(/\s*≈\s*/g, " about ")
    .replace(/\s*—\s*/g, ", ")
    .replace(/\s*–\s*/g, ", ")
    .replace(/\.\.\./g, ", ")
    .replace(/\s*&\s*/g, " and ");

  // Markdown emphasis and list bullets are noise when spoken.
  out = out.replace(/(\*\*|__)(.*?)\1/g, "$2");
  out = out.replace(/^\s*[-*+]\s+/gm, "");
  out = out.replace(/^\s*#{1,6}\s*/gm, "");

  // A colon mid-sentence is read as "colon" by some engines; a comma keeps the
  // prosody right. Newlines become sentence breaks.
  out = out.replace(/\n+/g, ". ").replace(/:\s+/g, ", ");

  return out.replace(/[ \t]{2,}/g, " ").replace(/\s+([.,!?])/g, "$1").trim();
}

/**
 * Split shaped text into utterance-sized sentences.
 *
 * Short fragments are merged (an engine saying "Yes." alone sounds abrupt) and
 * long ones are cut at a clause boundary before the limit, so a 400-character
 * paragraph does not stall the start of speech.
 */
export function splitIntoUtterances(text: string, maxChars = MAX_UTTERANCE_CHARS): string[] {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized.length === 0) return [];

  const rough = normalized
    .split(/(?<=[.!?])\s+/)
    .map((part) => part.trim())
    .filter((part) => part.length > 0);

  const pieces: string[] = [];
  for (const sentence of rough) {
    if (sentence.length <= maxChars) {
      pieces.push(sentence);
      continue;
    }
    // Prefer a clause boundary; fall back to the last space before the limit.
    let rest = sentence;
    while (rest.length > maxChars) {
      const window = rest.slice(0, maxChars);
      const boundary = Math.max(
        window.lastIndexOf("; "),
        window.lastIndexOf(", "),
        window.lastIndexOf(" and "),
        window.lastIndexOf(" but "),
        window.lastIndexOf(" so "),
      );
      const cut = boundary > maxChars * 0.4 ? boundary + 1 : window.lastIndexOf(" ");
      if (cut <= 0) break;
      pieces.push(rest.slice(0, cut).trim());
      rest = rest.slice(cut).trim();
    }
    if (rest.length > 0) pieces.push(rest);
  }

  const merged: string[] = [];
  for (const piece of pieces) {
    const previous = merged[merged.length - 1];
    if (previous !== undefined && previous.length < MIN_UTTERANCE_CHARS && previous.length + piece.length <= maxChars) {
      merged[merged.length - 1] = `${previous} ${piece}`;
    } else {
      merged.push(piece);
    }
  }
  return merged;
}

/** One call for the engine: shape, then split. */
export function toUtterances(text: string, maxChars = MAX_UTTERANCE_CHARS): string[] {
  return splitIntoUtterances(normalizeForSpeech(text), maxChars);
}
