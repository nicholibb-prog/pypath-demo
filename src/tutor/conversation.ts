/**
 * A beginner's own words, answered in one small step.
 *
 * Button presses ("I'm stuck", "Explain more simply") already have a ladder.
 * Typed questions were falling through that ladder: "hint" was treated as a
 * two-letter shrug, silence became a lecture, and "what's the weather" was
 * answered as if it were a Python question. This module handles those turns
 * and leaves "why?" / "I give up" / "??" to the paths that already teach them.
 */
import type { HintLevel, TutorContext, TutorMessage } from "../interfaces/tutor";
import { readAttempt } from "./situation";

export interface ConversationAnswer {
  kind: TutorMessage["kind"];
  text: string;
  nextStep: string;
}

const SILENCE: ConversationAnswer = {
  kind: "question",
  text: "I'm here. Nothing was typed, so I will not invent a problem.",
  nextStep: "Type a question, say what the screen showed, or press I'm stuck.",
};

const EQUALS: ConversationAnswer = {
  kind: "explain",
  text: "`=` points a name at a value. `==` asks whether two values are the same. A condition, such as if, needs `==`. `=` inside if is a syntax error, not a test.",
  nextStep: "Change the condition to use ==, then run again.",
};

const INPUT_TEXT: ConversationAnswer = {
  kind: "explain",
  text: "`input()` always hands you text, even when the person typed digits. Adding that text to a number, or adding a number onto text with +, is a type error.",
  nextStep: "Wrap the input in int() before the math, or make both sides text with str(). Then run again.",
};

const GAMES: ConversationAnswer = {
  kind: "explain",
  text: "Yes. Python can make games, and that comes after the skills in front of you. Today the skill is showing text with print.",
  nextStep: "Make one print show one word, then run it. Games can wait until that works.",
};

function isSilence(text: string): boolean {
  return text.length === 0 || /^(?:\.{2,}|…+|um+|uh+|hmm+|er+)$/i.test(text);
}

function isSuccess(lower: string): boolean {
  return /\b(it worked|i got it|i did it|that worked|nailed it|i understand now)\b/.test(lower);
}

function isFrustrated(lower: string): boolean {
  return /\b(this is stupid|i hate this|so frustrated|this sucks|i feel dumb|i'm dumb|im dumb)\b/.test(lower);
}

function isGiveAnswer(lower: string): boolean {
  return /\b(give me the answer|just tell me the answer|do my homework|show me the (answer|solution|finished program)|paste the (answer|solution)|write it for me|the full solution)\b/.test(lower);
}

function isGames(lower: string): boolean {
  return /\bgames?\b/.test(lower) && /\bpython\b/.test(lower);
}

function isOffTopic(lower: string): boolean {
  if (/\b(python|print|input|code|error|variable|loop|indent|quote)\b/.test(lower)) return false;
  return /\b(weather|joke|pizza|movie|netflix|football|soccer|basketball|music|song|celebrity)\b/.test(lower);
}

function isEquals(raw: string, lower: string): boolean {
  return /==/.test(raw) || /= and ==/.test(lower) || /== and =/.test(lower) || /difference between = and ==/.test(lower);
}

function typeMix(lower: string, code: string, stderr: string): ConversationAnswer | null {
  const concat = /can only concatenate str|unsupported operand type/i.test(stderr);
  const mentionsInput = /\binput\b/.test(lower) || /\binput\s*\(/.test(code);
  if (mentionsInput && (/\b(string|text|number)\b/.test(lower) || concat)) return INPUT_TEXT;
  if (!concat) return null;
  return {
    kind: "explain",
    text: "That is a type error. + cannot mix text and a number. One side is text and the other is a number, and Python will not glue those together.",
    nextStep: "Make the number into text with str(), then run again.",
  };
}

function isExplainCode(lower: string): boolean {
  if (/\berror\b/.test(lower)) return false;
  return /\b(explain|what does (this |the )?(code|line|program)|walk me through|understand this)\b/.test(lower);
}

function isHint(lower: string): boolean {
  return /\b(hint|clue|nudge)\b/.test(lower) && !isGiveAnswer(lower);
}

function isStuck(lower: string): boolean {
  return /^(i'?m stuck|im stuck|help|help me|i need help)\b/.test(lower)
    || /\b(what does (this |the )?error|error mean|stuck on)\b/.test(lower);
}

function lineNote(code: string): string {
  const lines = code
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .slice(0, 4);
  if (lines.length === 0) {
    return "The editor is empty, so there is no program to explain yet. print shows text. It does not wait for typing.";
  }
  return lines
    .map((line) => {
      if (/^print\s*\(/.test(line)) return `\`${line}\` shows something on the screen. It does not wait for the keyboard.`;
      if (/input\s*\(/.test(line)) return `\`${line}\` waits for one line of typing, and that line is always text.`;
      if (/^for\s+/.test(line)) return `\`${line}\` repeats the indented lines once for each item.`;
      if (/^if\s+/.test(line)) return `\`${line}\` runs the indented lines only when the test is true. The test needs ==.`;
      if (/^\w+\s*=[^=]/.test(line)) return `\`${line}\` points a name at a value. It does not check whether two things match.`;
      return `\`${line}\` is one step. Read it from left to right: what goes in, and what should come out.`;
    })
    .join(" ");
}

function fromRead(context: TutorContext, level: HintLevel): ConversationAnswer | null {
  const read = readAttempt({
    code: context.code,
    stderr: context.stderr,
    hintLevel: level,
  });
  if (!read) return null;
  return { kind: level === 0 ? "nudge" : "clue", text: read.text, nextStep: read.nextStep };
}

function indentAnswer(stderr: string): ConversationAnswer | null {
  if (!/IndentationError|unexpected indent|expected an indented block/i.test(stderr)) return null;
  return {
    kind: "nudge",
    text: "The indented line does not line up under the line that opens it. Python uses spaces, not the look of the page, to see what is inside.",
    nextStep: "Move that line so it starts four spaces in, then run again.",
  };
}

function stuck(context: TutorContext): ConversationAnswer {
  const indented = indentAnswer(context.stderr ?? "");
  if (indented) return indented;
  const read = fromRead(context, context.hintLevel);
  if (read) return read;
  if (/NameError/i.test(context.stderr ?? "")) {
    return {
      kind: "nudge",
      text: "Python hit a name it has never been given. That is usually a spelling slip, or text that is missing its quote marks.",
      nextStep: "Read the name in the error. If it should be text, add quotes. If it should be a command, check the spelling, then run again.",
    };
  }
  if (/SyntaxError/i.test(context.stderr ?? "")) {
    return {
      kind: "nudge",
      text: "Python stopped before running, because the line is not a shape it recognizes. A missing quote, a missing colon, or a missing parenthesis is the usual cause.",
      nextStep: "Look at the line the error names. Close the quote or the parenthesis, or add the colon, then run again.",
    };
  }
  return {
    kind: "question",
    text: "I can help with the line in front of you. Tell me what you expected the screen to show, and what it showed instead.",
    nextStep: "Type that in one sentence, or press I'm stuck after you run the code.",
  };
}

function hint(context: TutorContext): ConversationAnswer {
  const read = fromRead(context, context.hintLevel);
  if (read) {
    return {
      kind: "nudge",
      text: `Here is one hint, not the finished program. ${read.text}`,
      nextStep: read.nextStep,
    };
  }
  if ((context.code ?? "").trim().length > 0) {
    return {
      kind: "nudge",
      text: "Here is one hint, not the finished program. Read the first line out loud: what value goes in, and what should come out.",
      nextStep: "Change that one line, then run again.",
    };
  }
  return {
    kind: "nudge",
    text: "Here is one hint, not the finished program. You only need one line to start.",
    nextStep: "Type print, then a quote, then one word, then a quote. Run that before you add a second line.",
  };
}

function withhold(context: TutorContext): ConversationAnswer {
  const read = fromRead(context, 0);
  return {
    kind: "question",
    text: read
      ? `I will not paste the finished program. That skips the skill. ${read.text}`
      : "I will not paste the finished program. That skips the skill. You can still make one line work.",
    nextStep: read?.nextStep ?? "Type print, a quote, one word, and a quote, then run that single line.",
  };
}

function frustrated(context: TutorContext): ConversationAnswer {
  const read = fromRead(context, context.hintLevel);
  return {
    kind: "question",
    text: read
      ? `This feeling is part of learning, and you are not behind. ${read.text}`
      : "This feeling is part of learning, and you are not behind. We will change one small piece and leave the rest alone.",
    nextStep: read?.nextStep ?? "Type one line that only prints a word, then run it.",
  };
}

function offTopic(lower: string): ConversationAnswer {
  const topic = lower.match(/\b(weather|joke|pizza|movie|netflix|football|soccer|basketball|music|song|celebrity)\b/)?.[1] ?? "that";
  return {
    kind: "question",
    text: `I stay with the Python in this lesson. ${topic} can wait until the line in the editor runs.`,
    nextStep: "Ask me to explain the code, or ask for a hint.",
  };
}

/**
 * Answer a typed turn. Returns null for "why?", "I give up", and a bare "??",
 * which already have specific replies.
 */
export function conversationReply(utterance: string, context: TutorContext): ConversationAnswer | null {
  const text = utterance.trim();
  const lower = text.toLowerCase();
  const stderr = context.stderr ?? "";

  if (isSilence(text)) return SILENCE;
  if (isSuccess(lower)) {
    return {
      kind: "praise",
      text: "Nice. You made the computer do the thing. Say the idea in one sentence, then try the same idea with a different word.",
      nextStep: "Change one word inside the quotes, then run again.",
    };
  }
  if (isFrustrated(lower)) return frustrated(context);
  if (isGiveAnswer(lower)) return withhold(context);
  if (isGames(lower)) return GAMES;
  if (isOffTopic(lower)) return offTopic(lower);
  if (isEquals(text, lower)) return EQUALS;
  const mixed = typeMix(lower, context.code ?? "", stderr);
  if (mixed) return mixed;
  if (isExplainCode(lower)) {
    const read = fromRead(context, context.hintLevel <= 0 ? 1 : context.hintLevel);
    const walk = lineNote(context.code ?? "");
    return {
      kind: "explain",
      text: read ? `${walk} One piece is still off. ${read.text}` : walk,
      nextStep: read?.nextStep ?? "Change one word in that line, then run it and see what the screen shows.",
    };
  }
  if (isHint(lower)) return hint(context);
  if (isStuck(lower) || (/IndentationError/i.test(stderr) && /\b(indent|stuck|error|why|help)\b/.test(lower))) {
    return stuck(context);
  }
  return null;
}
