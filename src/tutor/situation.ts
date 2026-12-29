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

/** Built-in words that stand on their own. All the others only make sense as a call, such as `len(...)`. */
const BUILTIN_VALUES: readonly string[] = ["True", "False", "None"];

/** Two letters that stand next to each other changed places, as in `pritn`. */
function isSwappedPair(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  const at = [...a].findIndex((letter, i) => letter !== b[i]);
  return at >= 0 && a[at] === b[at + 1] && a[at + 1] === b[at] && a.slice(at + 2) === b.slice(at + 2);
}

/**
 * The beginner builtin that `name` is one small slip away from, or a case slip such as `Print` / `true`.
 * Short words are one letter away from a lot of things, so `tea` is a word and not `len`. A word that is
 * not called can only be True, False or None, and never by another letter: `tree` is a word and not `True`.
 */
export function nearestBuiltin(name: string, called: boolean): string | null {
  if (name.length < 3 || (BUILTINS as readonly string[]).includes(name)) return null;
  const words = called ? BUILTINS : BUILTIN_VALUES;
  const typed = name.toLowerCase();
  const find = (matches: (word: string) => boolean) => words.find((word) => matches(word.toLowerCase())) ?? null;
  const oneLetter = (word: string) =>
    editDistance(typed, word) === 1 &&
    (typed.length >= 4 || word.startsWith(typed)) &&
    (called || (typed.length !== word.length && typed[0] === word[0]));
  return find((word) => word === typed) ?? find((word) => isSwappedPair(typed, word)) ?? find(oneLetter);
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

/** Python's own names. Never a missing quote and never a misspelling. */
const PYTHON_NAMES = new Set(
  (
    "True False None Ellipsis NotImplemented Exception StopIteration KeyboardInterrupt abs all any ascii bin bool " +
    "bytearray bytes callable chr classmethod compile complex delattr dict dir divmod enumerate eval exec filter float " +
    "format frozenset getattr globals hasattr hash help hex id input int isinstance issubclass iter len list locals map " +
    "max memoryview min next object oct open ord pow print property range repr reversed round set setattr slice sorted " +
    "staticmethod str sum super tuple type vars zip and as assert break class continue def del elif else except finally " +
    "for from global if import in is lambda nonlocal not or pass raise return try while with yield"
  ).split(" "),
);

const isPythonName = (name: string) => PYTHON_NAMES.has(name) || /^__\w+__$|Error$/.test(name);

/** The code without its text and comments, so a word inside quotes is never read as a name. */
function withoutText(code: string): string {
  return code.replace(/("""|''')[\s\S]*?\1|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|#.*/g, (hit) => (hit.startsWith("#") ? "" : '""'));
}

/**
 * Every name the program itself makes: assignments, loops, functions and their
 * parameters, lambda, import, and `as`. Reads loosely on purpose, because the
 * attempt may not be valid Python yet. "*" means `from x import *`.
 */
function ownNames(code: string): Set<string> {
  const names = new Set<string>();
  const source = withoutText(code);
  const each = (pattern: RegExp, read: (found: string) => void) => {
    for (const match of source.matchAll(pattern)) read(match[1] ?? "");
  };
  /** `a, (b, *c)` gives a, b and c. `row[i]` and `f(x)` make no new name. */
  const targets = (list: string) => {
    for (const part of list.split(",")) {
      const name = part.replace(/^[\s(*[]+|[\s)\]]+$/g, "");
      if (/^[\p{L}_][\p{L}\p{N}_]*$/u.test(name) && !isPythonName(name)) names.add(name);
    }
  };
  /** `a, b=1, *rest, c: int` gives a, b, rest and c. */
  const firstWords = (list: string) => targets(list.split(",").map((part) => part.match(/^[\s(*]*([\p{L}\p{N}_]+)/u)?.[1] ?? "").join(","));

  each(/\b(?:def|class)\s+([\p{L}\p{N}_]+)/gu, targets);
  each(/\bdef\s+[\p{L}\p{N}_]+\s*\(([\s\S]*?)\)\s*(?:->[^\n:]*)?(?::|\n|$)/gu, firstWords);
  each(/\blambda\b([^:\n]*):/g, firstWords);
  each(/\bfor\s+([^:]*?)\s+in\b/g, targets);
  each(/\bas\s+([^:\n]*)/g, (list) => targets(list.replace(/\bas\b/g, ",")));
  each(/\bimport\s+\(?([^)\n;]*)/g, (list) => (list.trim() === "*" ? names.add("*") : firstWords(list)));
  each(/([\p{L}\p{N}_]+)\s*:=/gu, targets);

  // Calls go first, so `print(x, end="")` does not make a name called end.
  let flat = source;
  for (let before = ""; before !== flat; ) {
    before = flat;
    flat = flat.replace(/([\p{L}\p{N}_\])])[ \t]*\([^()]*\)/gu, "$1.call");
  }
  for (const statement of flat.replace(/[=!<>]=/g, " ").split(/[\n;]/)) {
    const block = /^\s*(?:if|elif|else|while|for|try|except|finally|with|def|class)\b/.test(statement);
    const sides = statement.split(/[-+*/%&|^@]*=/);
    for (const side of sides.slice(0, -1)) targets((block ? side.split(":").pop() : side.split(":")[0]) ?? "");
  }
  return names;
}

/** The name of the learner's own that `token` was probably meant to be. */
function misspelledFrom(token: string, names: Set<string>): string | null {
  const letters = (word: string) => [...word].sort().join("");
  const withoutDigits = (word: string) => word.replace(/\d/g, "");
  let best: string | null = null;
  let bestDistance = 3;
  for (const name of names) {
    let distance = editDistance(token.toLowerCase(), name.toLowerCase());
    if (distance === 2 && letters(token) === letters(name)) distance = 1; // Two letters swapped.
    const size = Math.max(token.length, name.length);
    // Two slips need two long words, so `rice` next to `prices` stays a word.
    const long = size >= 6 && Math.min(token.length, name.length) >= 5;
    const close = distance === 0 || (distance === 1 && size >= 3) || (distance === 2 && long);
    // item1 and item2 are two names, not one name with a slip.
    if (!close || (distance > 0 && withoutDigits(token) === withoutDigits(name))) continue;
    if (distance < bestDistance) {
      best = name;
      bestDistance = distance;
    }
  }
  return best;
}

function misspelledRead(token: string, name: string, line: number | undefined): AttemptRead {
  return {
    id: "typo",
    text: `Python does not know the name ${token}${where(line)}. Your program has a name ${name}, so ${token} looks misspelled.`,
    nextStep: `Change ${token} to ${name}, then run again.`,
  };
}

const escaped = (name: string) => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** `len(x)`, and `map(int, words)`, where the function is handed over without being called. */
function isCalled(code: string, name: string): boolean {
  return new RegExp(`(?:^|[^\\w.])(?:${escaped(name)}\\s*\\(|(?:map|filter)\\s*\\(\\s*${escaped(name)}\\s*,)`).test(withoutText(code));
}

/** Only a word that stands alone can be text without its quotes. `total(2)`, `math.pi` and `row[0]` need something else. */
function standsAlone(code: string, name: string): boolean {
  return new RegExp(`(?:^|[^\\w.])${escaped(name)}(?![\\w])(?!\\s*[([.])`).test(withoutText(code));
}

function missingQuotesRead(name: string, line: number | undefined): AttemptRead {
  return {
    id: "missing-quotes",
    text: `${name} has no quote marks${where(line)}, so Python looks for a name called ${name} instead of treating it as text.`,
    nextStep: `Put quote marks around ${name}, then run again.`,
  };
}

export { nextSameMistakeCount } from "./same-mistake";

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

/** The first call in the code. A method keeps its dot, because only `append` can be a slip there. */
function bareCall(code: string): string | null {
  const match = code.match(/(\.\s*)?\b([A-Za-z_][A-Za-z0-9_]*)\s*\(/);
  if (!match?.[2] || (match[1] && nearestBuiltin(match[2], true) !== "append")) return null;
  return match[2];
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

  const own = ownNames(code);
  const known = (name: string) => own.has(name) || isPythonName(name);
  const misspelled = (name: string): AttemptRead | null => {
    const meant = misspelledFrom(name, own);
    return meant ? misspelledRead(name, meant, line) : null;
  };
  /** A word that is no name of the program, no slip of one, and stands where text would. */
  const unquoted = (name: string): AttemptRead | null =>
    !own.has("*") && standsAlone(code, name) ? missingQuotesRead(name, line) : null;

  if (named?.[1] && !known(named[1])) {
    const token = named[1];
    const slip = misspelled(token);
    const called = isCalled(code, token);
    const suggestion = nearestBuiltin(token, called);
    // `pint(...)` is print, whatever else the program holds.
    if (suggestion && (!slip || called)) return typoRead(token, suggestion, line, opts.hintLevel);
    const read = slip ?? unquoted(token);
    if (read) return read;
  }

  const call = bareCall(code);
  if (call && !known(call)) {
    const suggestion = nearestBuiltin(call, true);
    if (suggestion) return typoRead(call, suggestion, line, opts.hintLevel);
  }

  const bare = quotedBare(code);
  if (bare && !known(bare)) {
    const read = misspelled(bare) ?? (nearestBuiltin(bare, false) ? null : unquoted(bare));
    if (read) return read;
  }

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
