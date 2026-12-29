/**
 * A beginner-sized reading of one attempt.
 *
 * The catalog is good at named misconceptions and too vague about the
 * mistakes a first program actually contains: a swapped letter, an unclosed
 * quote, a range that walks one past the end. Those get a short, specific
 * note here. The note never includes the exercise's finished program — a
 * learner who is still on the first hint should leave knowing the next
 * keystroke, not holding a solution they can paste.
 */
import type { HintLevel } from "../interfaces/tutor";
import { lineFromTraceback } from "./detectors";

const BUILTINS = [
  "print",
  "input",
  "range",
  "len",
  "int",
  "str",
  "float",
  "list",
  "dict",
  "set",
  "tuple",
  "True",
  "False",
  "None",
  "append",
  "elif",
  "return",
] as const;

export interface AttemptRead {
  id: "typo" | "missing-quotes" | "unclosed-string" | "unclosed-paren" | "missing-colon" | "off-by-one";
  text: string;
  nextStep: string;
}

export function editDistance(a: string, b: string): number {
  const prev: number[] = [];
  const next: number[] = [];
  for (let j = 0; j <= b.length; j += 1) prev.push(j);
  for (let i = 1; i <= a.length; i += 1) {
    next[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
      const del = (prev[j] ?? 0) + 1;
      const ins = (next[j - 1] ?? 0) + 1;
      const sub = (prev[j - 1] ?? 0) + cost;
      next[j] = Math.min(del, ins, sub);
    }
    for (let j = 0; j <= b.length; j += 1) prev[j] = next[j] ?? 0;
  }
  return prev[b.length] ?? a.length;
}

/** A near miss of a beginner builtin, or a case slip such as `Print` / `true`. */
export function nearestBuiltin(name: string): string | null {
  if (name.length < 3) return null;
  const lower = name.toLowerCase();
  let caseHit: string | null = null;
  for (const word of BUILTINS) {
    if (word === name) return null;
    if (word.toLowerCase() === lower) caseHit = word;
  }
  if (caseHit) return caseHit;

  let best: string | null = null;
  let bestDist = 3;
  for (const word of BUILTINS) {
    const dist = editDistance(lower, word.toLowerCase());
    const close = dist === 1 || (dist === 2 && name.length === word.length);
    if (close && dist < bestDist) {
      best = word;
      bestDist = dist;
    }
  }
  return best;
}

function where(line: number | undefined): string {
  return line ? ` on line ${line}` : "";
}

function typoRead(token: string, suggestion: string, line: number | undefined, level: HintLevel): AttemptRead {
  const place = where(line);
  const nextStep = `Change ${token} to ${suggestion}, then run again.`;
  const base = `Python does not know the name ${token}${place}. It is a small spelling slip away from ${suggestion}.`;
  if (level <= 0) return { id: "typo", text: base, nextStep };
  return {
    id: "typo",
    text: `${base} Python treats that spelling as a name it should already know, and ${suggestion} is the one that shows text.`,
    nextStep,
  };
}

function assigned(code: string, name: string): boolean {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  // Covers `x = 1`, `a, x = row`, `for x in xs` and `for i, x in pairs`, but not `x == 1`.
  const others = "[\\w ,*]*";
  return new RegExp(`(?:^|\\n)\\s*(?:for\\s+)?(?:${others},\\s*)?${escaped}(?:\\s*,${others})?(?:\\s*=(?!=)|\\s+in\\b)`).test(code);
}

function missingQuotesRead(name: string, line: number | undefined): AttemptRead {
  return {
    id: "missing-quotes",
    text: `${name} has no quote marks${where(line)}, so Python looks for a name called ${name} instead of treating it as text.`,
    nextStep: `Put quote marks around ${name}, then run again.`,
  };
}

/**
 * Same mistake, counted by a normalized signature the host stores. A new
 * signature starts again at 1 so three different bugs are not called "the same".
 */
export function nextSameMistakeCount(
  previous: { signature: string; count: number } | null,
  signature: string,
): { signature: string; count: number } {
  if (previous && previous.signature === signature) {
    return { signature, count: previous.count + 1 };
  }
  return { signature, count: 1 };
}

export function withRepeat(text: string, count: number | undefined): string {
  if (!count || count < 3) return text;
  if (text.startsWith("This is the same snag")) return text;
  return `This is the same snag as the last few tries, and that is normal.\n\n${text}`;
}

/** A passing program that prints one character at a time. Praise stays praise. */
export function clumsyPrintLoop(code: string | undefined): { note: string; nextStep: string } | null {
  if (!code) return null;
  const charLoop = /for\s+\w+\s+in\s+[\s\S]*print\s*\(\s*\w+\s*,\s*end\s*=\s*(['"])\1/.test(code);
  if (!charLoop) return null;
  return {
    note: "A loop that prints one character at a time works, and it is more machinery than this task needs.",
    nextStep: "Optional: replace the loop with one print of the whole line. You can also leave this and move on.",
  };
}

export const EMPTY_STUCK = {
  text: "Nothing is in the editor yet, and that is a fine place to be stuck. You only need one line to start.",
  nextStep: "Type print, then a quote, then one word, then a quote. Run that before you add a second line.",
};

export const GIVE_UP = {
  text: "You do not have to finish the whole task this minute. We will make one tiny line work first.",
  nextStep: "Type print, a quote, hi, and a quote, then run that single line. The exact words can wait until this shape works.",
};

export const SHORT_ASK = {
  text: "A short note is fine. Tell me which part is confusing: the word print, the quote marks, or what shows up on the screen.",
  nextStep: "Type one of those three, or press I'm stuck and I will shrink the task.",
};

export function classifyUtterance(utterance: string): "why" | "give-up" | "short" | "other" {
  const text = utterance.trim().toLowerCase();
  if (/\b(give up|i quit|i can't|i cant|too hard|this is impossible|i surrender)\b/.test(text)) return "give-up";
  if (/^\s*why\b/.test(text) || (/\bwhy\b/.test(text) && text.length <= 80)) return "why";
  if (text.length > 0 && text.length < 12) return "short";
  return "other";
}

function bareCall(code: string): string | null {
  const match = code.match(/\b([A-Za-z_][A-Za-z0-9_]*)\s*\(/);
  return match?.[1] ?? null;
}

function quotedBare(code: string): string | null {
  const match = code.match(/\bprint\s*\(\s*([A-Za-z_][A-Za-z0-9_]*)\s*\)/);
  return match?.[1] ?? null;
}

/**
 * Read the attempt. Returns null when nothing specific is visible, so the
 * catalog diagnosis and the authored hint ladder still speak.
 */
export function readAttempt(opts: {
  code?: string;
  stderr?: string;
  hintLevel: HintLevel;
  line?: number;
}): AttemptRead | null {
  const code = opts.code ?? "";
  const stderr = opts.stderr ?? "";
  const line = opts.line ?? (stderr ? lineFromTraceback(stderr) : undefined);
  const named = stderr.match(/name ['"]([^'"]+)['"] is not defined/i);

  if (named?.[1]) {
    const token = named[1];
    const suggestion = nearestBuiltin(token);
    if (suggestion) return typoRead(token, suggestion, line, opts.hintLevel);
    if (!assigned(code, token)) return missingQuotesRead(token, line);
  }

  const call = bareCall(code);
  if (call) {
    const suggestion = nearestBuiltin(call);
    if (suggestion) return typoRead(call, suggestion, line, opts.hintLevel);
  }

  const bare = quotedBare(code);
  if (bare && !nearestBuiltin(bare) && !assigned(code, bare)) return missingQuotesRead(bare, line);

  if (/unterminated string|EOL while scanning string|unterminated f-string/i.test(stderr)) {
    return {
      id: "unclosed-string",
      text: `A quote was opened and never closed${where(line)}, so Python is still reading that text.`,
      nextStep: `Add the matching quote at the end of the text${line ? ` on line ${line}` : ""}, then run again.`,
    };
  }

  if (/'?\(\s*'?\s*was never closed|unexpected EOF while parsing/i.test(stderr)) {
    return {
      id: "unclosed-paren",
      text: `A parenthesis was opened and never closed${where(line)}.`,
      nextStep: "Add the closing parenthesis at the end of that line, then run again.",
    };
  }

  if (/expected ':'/i.test(stderr)) {
    return {
      id: "missing-colon",
      text: `The line that opens a block is missing its colon${where(line)}. Python stops before the next line.`,
      nextStep: "Add a colon at the end of the if, for, or while line, then run again.",
    };
  }

  if (/range\s*\(\s*len\s*\([^)]*\)\s*\+\s*1\s*\)/.test(code)) {
    return {
      id: "off-by-one",
      text: "The list ends one step before that range does. range(len(...)) already stops at the last item, so + 1 asks for a slot that is not there.",
      nextStep: "Remove the + 1 from the range, then run again.",
    };
  }

  if (/\[\s*len\s*\(/.test(code) && /IndexError|list index out of range/i.test(stderr)) {
    return {
      id: "off-by-one",
      text: "len(...) is one past the last item. The last slot is the length minus 1.",
      nextStep: "Use the length minus 1, then run again.",
    };
  }

  return null;
}
