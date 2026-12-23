import { beforeAll, describe, expect, it } from "vitest";
import { MISCONCEPTION_BY_ID } from "../content/misconceptions";
import { loadDay } from "../content/pack";
import type { AttemptContext, TutorContext } from "../interfaces/tutor";
import { RuleTutor } from "./rule-tutor";

const tutor = new RuleTutor();

function attempt(partial: Partial<AttemptContext>): AttemptContext {
  return {
    dayId: 1,
    conceptId: "print.basic",
    exerciseId: "d1-w1",
    passed: false,
    misconceptionIds: [],
    hintLevel: 0,
    fromScratch: false,
    ...partial,
  };
}

function context(partial: Partial<TutorContext> = {}): TutorContext {
  return {
    dayId: 1,
    conceptId: "print.basic",
    exerciseId: "d1-w1",
    step: "warmup",
    hintLevel: 0,
    minutesOnStep: 0,
    failedRuns: 0,
    ...partial,
  };
}

describe("RuleTutor", () => {
  beforeAll(async () => {
    await loadDay(1);
  });

  it("praises a pass and names a from-scratch build", () => {
    expect(tutor.feedback(attempt({ passed: true })).text).toMatch(/matches what the computer should do/);
    expect(tutor.feedback(attempt({ passed: true, fromScratch: true })).text).toMatch(/blank editor/);
  });

  it("explains a known misconception and points at a traceback line", () => {
    const named = tutor.feedback(attempt({ misconceptionIds: ["print.as.input"] }));
    expect(named.misconceptionId).toBe("print.as.input");
    expect(named.kind).toBe("nudge");
    expect(named.text.toLowerCase()).toContain("print");
    expect(named.nextStep).toMatch(/run again/i);

    const lined = tutor.feedback(attempt({ line: 4, exerciseId: "missing" }));
    expect(lined.text).toMatch(/line 4/);
  });

  it("uses the exercise ladder, then escalates after repeated failures", () => {
    const nudge = tutor.nextPrompt(context());
    expect(nudge.kind).toBe("nudge");
    expect(nudge.text.length).toBeGreaterThan(10);

    const stuck = tutor.nextPrompt(context({ failedRuns: 3, hintLevel: 1 }));
    expect(stuck.level).toBe(2);
    expect(stuck.text.length).toBeGreaterThan(0);

    expect(tutor.nextPrompt(context({ exerciseId: "missing-exercise" })).kind).toBe("question");
  });

  it("still explains a concept that is not on a loaded day", () => {
    const message = tutor.explain("not-a-real-concept", 3);
    expect(message.kind).toBe("explain");
    expect(message.text.length).toBeGreaterThan(0);
  });

  it("names every detected misconception, strongest first", () => {
    const message = tutor.feedback(
      attempt({
        misconceptionIds: ["print.as.file", "print.as.input"],
        detections: [
          { id: "print.as.input", confidence: 0.9, via: "choice" },
          { id: "print.as.file", confidence: 0.55, via: "source" },
        ],
      }),
    );
    expect(message.misconceptionId).toBe("print.as.input");
    expect(message.text).toContain(MISCONCEPTION_BY_ID["print.as.input"]!.beginnerExplanation);
    expect(message.text).toContain(MISCONCEPTION_BY_ID["print.as.file"]!.beginnerExplanation);
  });

  it("deepens the repair as the learner uses more hints", () => {
    const shallow = tutor.feedback(attempt({ misconceptionIds: ["print.as.input"], hintLevel: 0 }));
    const deep = tutor.feedback(attempt({ misconceptionIds: ["print.as.input"], hintLevel: 2 }));
    expect(shallow.text).toContain(MISCONCEPTION_BY_ID["print.as.input"]!.beginnerExplanation);
    expect(deep.text).toContain(MISCONCEPTION_BY_ID["print.as.input"]!.repairExample);
  });

  it("gives the next rung when the learner says they are stuck", () => {
    const message = tutor.nextPrompt(
      context({ hintLevel: 1, escalate: true, misconceptionIds: ["print.as.input"] }),
    );
    expect(message.level).toBe(2);
    expect(message.text).toContain(MISCONCEPTION_BY_ID["print.as.input"]!.name);
  });

  it("does not invent context when nothing has gone wrong", () => {
    const message = tutor.nextPrompt(context());
    expect(message.level).toBe(0);
  });

  it("does not match a misconception by a loose id prefix", () => {
    const message = tutor.explain("str", 0);
    expect(message.misconceptionId).toBeUndefined();
    expect(message.text).toMatch(/one sentence/i);
  });
});
