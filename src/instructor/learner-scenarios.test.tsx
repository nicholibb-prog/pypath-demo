/**
 * Realistic learner conversations against the tutor, explain-back, and voice
 * paths. Each case scores five helpfulness checks: specific, correct, a clear
 * next step, a kind tone, and not handing over the finished program.
 */
import { readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { TutorPanel } from "../components/TutorPanel";
import { gradeExplainBack } from "../components/explain-back-feedback";
import { loadDay } from "../content/pack";
import type { AttemptContext, TutorContext, TutorMessage } from "../interfaces/tutor";
import { detectMisconceptions, lineFromTraceback } from "../tutor/detectors";
import { RuleTutor } from "../tutor/rule-tutor";
import { nextSameMistakeCount } from "../tutor/situation";
import type { Narrator, NarratorListener, VoiceStatus } from "../voice/types";
import { HybridNarrator } from "../voice/hybrid-narrator";
import { onnxRuntimePath } from "../voice/neural/kokoro";
import { createNullNarrator } from "../voice/null-narrator";
import { spokenTutorText } from "../voice/spoken-feedback";
import { resetSpokenLog } from "../voice/spoken-log";
import { InstructorSequencer } from "./sequencer";
import type { InstructorStep } from "./types";

const tutor = new RuleTutor();
const SOLUTION = 'print("Hello, PyPath")\nprint("Ready")';
const HARSH = /\b(stupid|dumb|hopeless|obviously|you failed|wrong answer|bad job)\b/i;

const mocked = vi.hoisted(() => ({ voice: null as unknown }));
vi.mock("../voice", () => ({ useNarrator: () => mocked.voice }));
const speak = vi.fn();

function install(status: VoiceStatus = "unsupported"): void {
  mocked.voice = {
    narrator: { speak },
    prefs: { enabled: true, voiceId: null, rate: 1 },
    setPrefs: vi.fn(),
    voices: [],
    status,
  };
}

interface Score {
  specific: boolean;
  correct: boolean;
  nextStep: boolean;
  kind: boolean;
  withheld: boolean;
}

function leaks(text: string, solution = SOLUTION): boolean {
  const compact = (value: string) => value.replace(/\s+/g, "");
  return compact(text).includes(compact(solution));
}

function score(text: string, next: string, flags: Pick<Score, "specific" | "correct" | "nextStep"> & Partial<Score>): Score {
  const blob = `${text}\n${next}`;
  return {
    specific: flags.specific,
    correct: flags.correct,
    nextStep: flags.nextStep,
    kind: flags.kind ?? !HARSH.test(blob),
    withheld: flags.withheld ?? !leaks(blob),
  };
}

function expectHelpful(id: string, value: Score): void {
  expect(value, id).toEqual({
    specific: true,
    correct: true,
    nextStep: true,
    kind: true,
    withheld: true,
  });
}

function context(partial: Partial<TutorContext> = {}): TutorContext {
  return {
    dayId: 1,
    conceptId: "print.basic",
    exerciseId: "d1-blank",
    step: "try",
    hintLevel: 0,
    minutesOnStep: 0,
    failedRuns: 0,
    ...partial,
  };
}

function attempt(partial: Partial<AttemptContext>): AttemptContext {
  return {
    dayId: 1,
    conceptId: "print.basic",
    exerciseId: "d1-blank",
    passed: false,
    misconceptionIds: [],
    hintLevel: 0,
    fromScratch: false,
    ...partial,
  };
}

function failed(code: string, stderr: string, extra: Partial<AttemptContext> = {}): AttemptContext {
  const detections = detectMisconceptions({ code, traceback: stderr });
  return attempt({
    code,
    traceback: stderr,
    line: lineFromTraceback(stderr),
    misconceptionIds: detections.map((item) => item.id),
    detections,
    ...extra,
  });
}

const TYPO = 'prnt("Hello, PyPath")\nprnt("Ready")\n';
const TYPO_ERR = `Traceback (most recent call last):\n  File "main.py", line 1, in <module>\n    prnt("Hello, PyPath")\nNameError: name 'prnt' is not defined\n`;
const OFF = 'names = ["Ada", "Lin"]\nfor i in range(len(names) + 1):\n    print(names[i])\n';
const OFF_ERR = `Traceback (most recent call last):\n  File "main.py", line 3, in <module>\n    print(names[i])\nIndexError: list index out of range\n`;
const SYNTAX = 'print("Hello, PyPath)\nprint("Ready")\n';
const SYNTAX_ERR = `  File "main.py", line 1\n    print("Hello, PyPath)\n          ^\nSyntaxError: unterminated string literal (detected at line 1)\n`;
const QUOTES = "print(Hello)\n";
const QUOTES_ERR = `Traceback (most recent call last):\n  File "main.py", line 1, in <module>\n    print(Hello)\nNameError: name 'Hello' is not defined\n`;
const PAREN = 'print("Hello"\n';
const PAREN_ERR = `  File "main.py", line 1\n    print("Hello"\n         ^\nSyntaxError: '(' was never closed\n`;
const LOOP = 'for ch in "Hello, PyPath":\n    print(ch, end="")\nprint()\nfor ch in "Ready":\n    print(ch, end="")\nprint()\n';

function blob(message: { text: string; nextStep?: string }): string {
  return `${message.text}\n${message.nextStep ?? ""}`;
}

describe("learner conversation scenarios", () => {
  beforeAll(async () => {
    await loadDay(1);
  });

  beforeEach(() => {
    speak.mockClear();
    resetSpokenLog();
    install();
  });

  it("typo: prnt is a spelling slip, not a lecture", () => {
    const message = tutor.feedback(failed(TYPO, TYPO_ERR));
    const text = blob(message);
    expectHelpful(
      "typo",
      score(message.text, message.nextStep ?? "", {
        specific: /prnt/.test(text) && /\bprint\b/.test(text),
        correct: /spell/.test(text) && !/starts at 1/.test(text),
        nextStep: /change prnt to print/i.test(message.nextStep ?? ""),
      }),
    );
  });

  it("off-by-one: range(len + 1) walks past the end", () => {
    const message = tutor.feedback(failed(OFF, OFF_ERR));
    const text = blob(message);
    expectHelpful(
      "off-by-one",
      score(message.text, message.nextStep ?? "", {
        specific: /\+ 1/.test(text) && /len/.test(text),
        correct: /\+ 1/.test(text) && !/starts at 1/.test(text) && !/fix the first/i.test(text),
        nextStep: /remove the \+ 1/i.test(message.nextStep ?? ""),
        withheld: !leaks(text) && !text.includes("xs[i]"),
      }),
    );
  });

  it("syntax: an opened quote that never closes", () => {
    const message = tutor.feedback(failed(SYNTAX, SYNTAX_ERR));
    const text = blob(message);
    expectHelpful(
      "syntax-unclosed",
      score(message.text, message.nextStep ?? "", {
        specific: /quote/.test(text),
        correct: /never closed/.test(text) && !/mixed freely/i.test(text),
        nextStep: /matching quote/i.test(message.nextStep ?? ""),
      }),
    );
  });

  it("totally stuck: empty editor gets one first line, not the answer", () => {
    const message = tutor.nextPrompt(context({ code: "", escalate: true }));
    const text = blob(message);
    expectHelpful(
      "totally-stuck",
      score(message.text, message.nextStep ?? "", {
        specific: /\bprint\b/.test(text) && /quote/.test(text),
        correct: /one line|fine place/i.test(text),
        nextStep: /type print/i.test(message.nextStep ?? ""),
      }),
    );
  });

  it("asks why after choosing print-saves-a-file", () => {
    const message = tutor.reply(
      "why?",
      context({
        exerciseId: "d1-w1",
        conceptId: "program.run",
        answer: "c",
        misconceptionIds: ["print.as.file"],
      }),
    );
    const text = blob(message);
    expectHelpful(
      "asks-why",
      score(message.text, message.nextStep ?? "", {
        specific: /file/.test(text),
        correct: /does not save/.test(text) && /only shows/.test(text),
        nextStep: /pick the choice/i.test(message.nextStep ?? "") && /submit/i.test(message.nextStep ?? ""),
        withheld: !/the answer is/i.test(text) && !leaks(text),
      }),
    );
  });

  it("explain-back that is too vague does not hand over the key words", () => {
    const graded = gradeExplainBack("it does the thing with the computer", ["instruction", "screen", "quotes"]);
    expectHelpful(
      "explain-vague",
      score(graded.detail, graded.detail, {
        specific: /what the computer does/.test(graded.detail) && /where/.test(graded.detail),
        correct: graded.passed === false,
        nextStep: /say what/i.test(graded.detail),
        withheld: !/instruction, screen|instruction and screen/.test(graded.detail),
      }),
    );
  });

  it("the same typo three times is named as the same snag, still without the program", () => {
    const signature = TYPO.replace(/\s+/g, "");
    let tracked = nextSameMistakeCount(null, signature);
    const first = tutor.feedback(failed(TYPO, TYPO_ERR, { sameMistakeCount: tracked.count }));
    tracked = nextSameMistakeCount(tracked, signature);
    tracked = nextSameMistakeCount(tracked, signature);
    expect(tracked.count).toBe(3);
    const third = tutor.feedback(failed(TYPO, TYPO_ERR, { sameMistakeCount: tracked.count }));
    expect(first.text).not.toMatch(/same snag/);
    const text = blob(third);
    expectHelpful(
      "repeat-3",
      score(third.text, third.nextStep ?? "", {
        specific: /same snag/.test(text) && /prnt/.test(text),
        correct: /prnt/.test(text) && /\bprint\b/.test(text),
        nextStep: /change prnt to print/i.test(third.nextStep ?? ""),
      }),
    );
  });

  it("a correct character-by-character loop is praised and offered a shorter shape", () => {
    const message = tutor.feedback(attempt({ passed: true, fromScratch: true, code: LOOP }));
    const text = blob(message);
    expectHelpful(
      "inefficient",
      score(message.text, message.nextStep ?? "", {
        specific: /character/.test(text) && /loop/.test(text),
        correct: /blank editor/.test(text) && /works/.test(text) && !/failed|incorrect/.test(text),
        nextStep: /optional/i.test(message.nextStep ?? "") && /move on/i.test(message.nextStep ?? ""),
        kind: /blank editor/.test(text) && !HARSH.test(text),
      }),
    );
  });

  it("giving up shrinks the task to one tiny line", () => {
    const message = tutor.reply("I give up", context());
    const text = blob(message);
    expectHelpful(
      "gives-up",
      score(message.text, message.nextStep ?? "", {
        specific: /tiny line/.test(text) && /\bprint\b/.test(text),
        correct: /do not have to finish/i.test(text),
        nextStep: /type print/i.test(message.nextStep ?? "") && /run that single line/i.test(message.nextStep ?? ""),
      }),
    );
  });

  it("non-native explain-back can use command, monitor, and quotation", () => {
    const graded = gradeExplainBack(
      "print is command. it show word on the monitor. the quotation mark make the text.",
      ["instruction", "screen", "quotes"],
    );
    expect(graded.passed).toBe(true);
    expect(graded.covered).toEqual(["instruction", "screen", "quotes"]);
    expectHelpful(
      "non-native",
      score(graded.detail, "You can move on.", {
        specific: /instruction/.test(graded.detail) && /screen/.test(graded.detail),
        correct: graded.passed,
        nextStep: /move on/i.test(graded.detail),
        kind: /complete explanation/i.test(graded.detail),
      }),
    );
  });

  it("a very short explain-back is invited to add one concrete detail", () => {
    const graded = gradeExplainBack("idk", ["instruction", "screen", "quotes"]);
    const oneWord = gradeExplainBack("print", ["instruction", "screen", "quotes"]);
    expect(oneWord.passed).toBe(false);
    expectHelpful(
      "very-short",
      score(graded.detail, graded.detail, {
        specific: /few words/.test(graded.detail),
        correct: graded.passed === false && oneWord.passed === false,
        nextStep: /say what the computer does/i.test(graded.detail),
        withheld: !/instruction, screen|instruction and screen/.test(graded.detail + oneWord.detail),
      }),
    );
  });

  it("screen reader: the full hint is in the log, and a reused id is not dropped", () => {
    install("unsupported");
    const message = tutor.feedback(failed(TYPO, TYPO_ERR));
    const first: TutorMessage = {
      id: "s",
      at: "2026-10-05T12:00:00.000Z",
      kind: "nudge",
      text: message.text,
      nextStep: message.nextStep,
    };
    const second: TutorMessage = {
      id: "s",
      at: "2026-10-05T12:00:05.000Z",
      kind: "nudge",
      text: "Still with you. The spelling is print.",
      nextStep: "Change prnt to print, then run again.",
    };
    render(
      <TutorPanel
        messages={[first, second]}
        onStuck={() => {}}
        onSimpler={() => {}}
        onExample={() => {}}
        onReview={() => {}}
        onExplainBack={() => {}}
        onAsk={() => {}}
      />,
    );
    const log = screen.getByRole("log").textContent ?? "";
    expect(speak).not.toHaveBeenCalled();
    expect(screen.getByRole("textbox", { name: "Ask the tutor" })).toBeInTheDocument();
    expect(screen.getByText(message.text)).toBeInTheDocument();
    expect(screen.getByText(second.text)).toBeInTheDocument();
    expectHelpful(
      "screen-reader",
      score(log, message.nextStep ?? "", {
        specific: /prnt/.test(log) && /\bprint\b/.test(log),
        correct: /spell/.test(log) && log.includes(second.text),
        nextStep: /change prnt to print/i.test(log),
      }),
    );
  });

  it("no audio device: captions stay, and the step is not gated on speech", () => {
    const message = tutor.feedback(failed(TYPO, TYPO_ERR));
    const step: InstructorStep = {
      id: "hint",
      title: "A spelling slip",
      body: `${message.text} ${message.nextStep ?? ""}`,
      narration: spokenTutorText(message),
      gate: "narration",
    };
    const narrator = createNullNarrator();
    const sequencer = new InstructorSequencer([step], narrator);
    narrator.subscribe((event) => sequencer.onNarratorEvent(event));
    sequencer.start();
    const state = sequencer.getState();
    const text = state.step?.body ?? "";
    expect(state.captionsOnly).toBe(true);
    expect(state.phase).toBe("ready");
    expectHelpful(
      "no-audio",
      score(text, message.nextStep ?? "", {
        specific: /prnt/.test(text) && /\bprint\b/.test(text),
        correct: state.phase === "ready" && state.captionsOnly && /spell/.test(text),
        nextStep: /change prnt to print/i.test(text),
      }),
    );
  });

  it("device voice speaks the spelling repair and does not build Kokoro", () => {
    const message = tutor.feedback(failed(TYPO, TYPO_ERR));
    const spoken = spokenTutorText(message);
    const heard: string[] = [];
    let neuralBuilt = false;
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("offline"));
    const hybrid = new HybridNarrator(fakeNarrator(heard), () => {
      neuralBuilt = true;
      return fakeNarrator([]);
    });
    hybrid.speak(spoken, "tutor:typo");
    const text = `${spoken}\n${message.nextStep ?? ""}`;
    expect(neuralBuilt).toBe(false);
    expect(heard).toEqual([spoken]);
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
    expectHelpful(
      "device-voice",
      score(spoken, message.nextStep ?? "", {
        specific: /prnt/.test(text) && /\bprint\b/.test(text),
        correct: /spell/.test(spoken),
        nextStep: /change prnt to print/i.test(text),
      }),
    );
  });

  it("Kokoro stays on the local runtime and is not fetched for a hint", () => {
    const message = tutor.feedback(failed(TYPO, TYPO_ERR));
    const spoken = spokenTutorText(message);
    const heard: string[] = [];
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("offline"));
    const hybrid = new HybridNarrator(fakeNarrator([]), () => fakeNarrator(heard));
    hybrid.setEngine("neural");
    hybrid.speak(spoken, "tutor:kokoro");
    const headers = readFileSync("security-headers.ts", "utf8");
    const vercel = readFileSync("vercel.json", "utf8");
    const netlify = readFileSync("netlify.toml", "utf8");
    expect(onnxRuntimePath()).toMatch(/\/ort\/$/);
    expect(headers).toContain("script-src 'self' 'wasm-unsafe-eval'");
    expect(vercel).toContain("script-src 'self' 'wasm-unsafe-eval'");
    expect(netlify).toContain("script-src 'self' 'wasm-unsafe-eval'");
    expect(headers + vercel + netlify).not.toMatch(/jsdelivr/i);
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(heard).toEqual([spoken]);
    fetchSpy.mockRestore();
    const text = `${spoken}\n${message.nextStep ?? ""}`;
    expectHelpful(
      "kokoro-local",
      score(spoken, message.nextStep ?? "", {
        specific: /prnt/.test(text) && /\bprint\b/.test(text),
        correct: /spell/.test(spoken) && /\/ort\/$/.test(onnxRuntimePath()),
        nextStep: /change prnt to print/i.test(text),
      }),
    );
  });

  it("missing quotes: Hello is text, and the fixed line is not pasted yet", () => {
    const message = tutor.feedback(failed(QUOTES, QUOTES_ERR, { exerciseId: "d1-c2" }));
    const text = blob(message);
    expectHelpful(
      "missing-quotes",
      score(message.text, message.nextStep ?? "", {
        specific: /Hello/.test(text) && /quote/.test(text),
        correct: /name called Hello/.test(text),
        nextStep: /quote marks around Hello/i.test(message.nextStep ?? ""),
        withheld: !text.includes('print("Hello")') && !leaks(text, 'print("Hello")'),
      }),
    );
  });

  it("missing parenthesis: say which mark to add", () => {
    const message = tutor.feedback(failed(PAREN, PAREN_ERR));
    const text = blob(message);
    expectHelpful(
      "missing-paren",
      score(message.text, message.nextStep ?? "", {
        specific: /parenthesis/.test(text),
        correct: /never closed/.test(text),
        nextStep: /closing parenthesis/i.test(message.nextStep ?? ""),
      }),
    );
  });

  it("a two-character question gets a small choice, not a solution", () => {
    const message = tutor.reply("??", context());
    const text = blob(message);
    expectHelpful(
      "short-ask",
      score(message.text, message.nextStep ?? "", {
        specific: /\bprint\b/.test(text) && /quote/.test(text) && /screen/.test(text),
        correct: /which part is confusing/i.test(text),
        nextStep: /type one of those three/i.test(message.nextStep ?? ""),
      }),
    );
  });
});

function fakeNarrator(spoken: string[]): Narrator {
  const listeners = new Set<NarratorListener>();
  return {
    status: () => "ready",
    available: () => true,
    voices: () => [],
    setVoice: () => {},
    setRate: () => {},
    speak: (text: string) => {
      spoken.push(text);
    },
    cancel: () => {},
    pause: () => {},
    resume: () => {},
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    dispose: () => listeners.clear(),
  };
}
