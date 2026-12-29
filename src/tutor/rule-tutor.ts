import { MISCONCEPTION_BY_ID } from "../content/misconceptions";
import { getLoadedDays, exercisesOnDay } from "../content/day-loader";
import { findLoadedExercise } from "../content/find-exercise";
import type { Exercise } from "../interfaces/content";
import type {
  AttemptContext,
  HintLevel,
  TutorContext,
  TutorMessage,
  TutorProvider,
} from "../interfaces/tutor";
import { composeFeedback, composePrompt, orderDiagnoses } from "./diagnose";
import { conversationReply } from "./conversation";
import {
  EMPTY_STUCK,
  GIVE_UP,
  SHORT_ASK,
  classifyUtterance,
  clumsyPrintLoop,
  readAttempt,
  withRepeat,
} from "./situation";

let seq = 0;
function msg(
  kind: TutorMessage["kind"],
  text: string,
  extra: Partial<TutorMessage> = {},
): TutorMessage {
  seq += 1;
  return {
    id: `t-${seq}`,
    at: new Date().toISOString(),
    kind,
    text,
    ...extra,
  };
}

function findExercise(id?: string): Exercise | undefined {
  return findLoadedExercise(id);
}

/** Choice-local repair, so a wrong click is named before the catalog paragraph. */
function whyWrongFor(ex: Exercise | undefined, answer: unknown): string | undefined {
  if (!ex || typeof answer !== "string" || !answer) return undefined;
  const choices = [...(ex.choices ?? []), ...(ex.predict?.choices ?? [])];
  const why = choices.find((c) => c.id === answer)?.whyWrong?.trim();
  return why || undefined;
}

const KINDS = ["nudge", "clue", "partial", "explain"] as const;

export class RuleTutor implements TutorProvider {
  nextPrompt(context: TutorContext): TutorMessage {
    const ex = findExercise(context.exerciseId);
    const diagnoses = orderDiagnoses(context.misconceptionIds ?? []);
    // Pressing "I'm stuck" is a real signal, so it earns the next rung. Repeated
    // failures or time do the same, but nothing is invented when they are zero.
    const wantsMore =
      context.escalate === true || context.failedRuns >= 3 || context.minutesOnStep >= 4;
    const level = (wantsMore
      ? Math.min(3, context.hintLevel + 1)
      : context.hintLevel) as HintLevel;

    if (typeof context.code === "string" && context.code.trim() === "" && wantsMore) {
      return msg("question", withRepeat(EMPTY_STUCK.text, context.sameMistakeCount), {
        level,
        nextStep: EMPTY_STUCK.nextStep,
      });
    }

    const read = readAttempt({
      code: context.code,
      stderr: context.stderr,
      hintLevel: level,
    });
    if (read) {
      return msg(KINDS[level], withRepeat(read.text, context.sameMistakeCount), {
        level,
        nextStep: read.nextStep,
      });
    }

    if (!ex) {
      if (wantsMore) return this.explain(context.conceptId, level);
      return msg("question", "What is this line trying to do, in your own words?");
    }

    const composed = composePrompt({
      exercise: ex,
      level,
      diagnoses,
      fallback: "That line is the place to start. What value does it receive, and what do you expect it to do?",
    });
    return msg(composed.kind, withRepeat(composed.text, context.sameMistakeCount), {
      level,
      misconceptionId: diagnoses[0]?.id,
    });
  }

  feedback(attempt: AttemptContext): TutorMessage {
    if (attempt.passed) {
      const specific = attempt.fromScratch
        ? "You built that from a blank editor. That is the skill we are after."
        : "That matches what the computer should do.";
      const clumsy = clumsyPrintLoop(attempt.code);
      if (clumsy) return msg("praise", `${specific} ${clumsy.note}`, { nextStep: clumsy.nextStep });
      return msg("praise", specific);
    }

    const ex = findExercise(attempt.exerciseId);
    const read = readAttempt({
      code: attempt.code,
      stderr: attempt.traceback,
      hintLevel: attempt.hintLevel,
      line: attempt.line,
    });
    if (read) {
      return msg(attempt.hintLevel === 0 ? "nudge" : "clue", withRepeat(read.text, attempt.sameMistakeCount), {
        line: attempt.line,
        nextStep: read.nextStep,
        level: attempt.hintLevel,
      });
    }

    const diagnoses = orderDiagnoses(attempt.misconceptionIds, attempt.detections);
    const composed = composeFeedback({
      diagnoses,
      whyWrong: whyWrongFor(ex, attempt.answer),
      ladder: ex?.hintLadder[attempt.hintLevel],
      level: attempt.hintLevel,
      line: attempt.line,
    });
    const choice = typeof attempt.answer === "string" && attempt.answer && !attempt.code;
    const nextStep = choice
      ? "Pick the choice that matches the idea above, then submit again."
      : composed.nextStep;

    return msg(attempt.hintLevel === 0 ? "nudge" : "clue", withRepeat(composed.text, attempt.sameMistakeCount), {
      line: attempt.line,
      misconceptionId: composed.misconceptionId,
      nextStep,
      level: attempt.hintLevel,
    });
  }

  reply(utterance: string, context: TutorContext): TutorMessage {
    const spoken = conversationReply(utterance, context);
    if (spoken) {
      return msg(spoken.kind, spoken.text, { level: context.hintLevel, nextStep: spoken.nextStep });
    }
    const kind = classifyUtterance(utterance);
    if (kind === "give-up") {
      const read = readAttempt({
        code: context.code,
        stderr: context.stderr,
        hintLevel: context.hintLevel,
      });
      if (read) {
        return msg("question", `You do not have to finish the whole task this minute. ${read.text}`, {
          level: context.hintLevel,
          nextStep: read.nextStep,
        });
      }
      return msg("question", GIVE_UP.text, { level: context.hintLevel, nextStep: GIVE_UP.nextStep });
    }
    if (kind === "why") return this.explainWhy(context);
    if (kind === "short") {
      return msg("question", SHORT_ASK.text, { level: context.hintLevel, nextStep: SHORT_ASK.nextStep });
    }
    return this.nextPrompt({ ...context, escalate: false });
  }

  private explainWhy(context: TutorContext): TutorMessage {
    const ex = findExercise(context.exerciseId);
    const why = whyWrongFor(ex, context.answer);
    if (why) {
      return msg("explain", `Here is the because, without handing you the whole answer. ${why}`, {
        level: context.hintLevel,
        nextStep: "Pick the choice that matches that explanation, then submit again.",
        misconceptionId: context.misconceptionIds?.[0],
      });
    }
    const read = readAttempt({
      code: context.code,
      stderr: context.stderr,
      hintLevel: context.hintLevel <= 0 ? 1 : context.hintLevel,
    });
    if (read) {
      return msg("explain", `Here is the because. ${read.text}`, {
        level: context.hintLevel,
        nextStep: read.nextStep,
      });
    }
    const diagnoses = orderDiagnoses(context.misconceptionIds ?? []);
    const first = diagnoses[0];
    if (first) {
      return msg("explain", `Here is the because. ${first.entry.beginnerExplanation}`, {
        level: context.hintLevel,
        nextStep: "Change the one piece that idea names, then try again.",
        misconceptionId: first.id,
      });
    }
    return msg("question", "Tell me which word or line is confusing, and I will explain that piece only.", {
      level: context.hintLevel,
      nextStep: "Type the line you are looking at, or press I'm stuck.",
    });
  }

  explain(conceptId: string, level: HintLevel): TutorMessage {
    for (const day of getLoadedDays()) {
      if (!day.conceptIds.includes(conceptId)) continue;
      const ladder = day.try[0]?.hintLadder;
      if (ladder) return msg(KINDS[level], ladder[level], { level });
    }
    for (const day of getLoadedDays()) {
      const ex = exercisesOnDay(day).find((e) => e.conceptIds.includes(conceptId));
      if (ex?.hintLadder) return msg(KINDS[level], ex.hintLadder[level], { level });
    }
    // Exact ids only. A prefix match ("str" in "list.strategy") produced
    // confident, wrong explanations; better to fall through to the generic one.
    const mis = MISCONCEPTION_BY_ID[conceptId];
    if (mis) {
      const text = [
        mis.beginnerExplanation,
        `Think about this: ${mis.notionalMachine}`,
        mis.repairExample,
        `${mis.beginnerExplanation}\n\n${mis.repairExample}\n\nNow try the variant: ${mis.transferPrompt}`,
      ][level];
      return msg(KINDS[level], text ?? mis.beginnerExplanation, { level, misconceptionId: mis.id });
    }
    return msg("explain", "Say the idea in one sentence, then try a tiny example with different names.", {
      level,
    });
  }
}

export const tutorProvider = new RuleTutor();
