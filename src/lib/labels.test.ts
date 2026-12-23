import { describe, expect, it } from "vitest";
import {
  checkpointMeta,
  conceptLabel,
  formatConceptList,
  learnerIssueText,
  learningPaceLabel,
  lessonStepLabel,
  masteryLabel,
  resumeStepPhrase,
} from "./labels";

describe("labels", () => {
  it("maps known concept ids", () => {
    expect(conceptLabel("print.basic")).toBe("print()");
    expect(conceptLabel("unknown.thing")).toBe("unknown / thing");
  });

  it("maps mastery and checkpoints", () => {
    expect(masteryLabel("practicing")).toBe("Getting practice");
    expect(checkpointMeta("d14").title).toMatch(/Lists/);
    expect(checkpointMeta("d7").day).toBe(7);
  });

  it("names calm vs push learning pace", () => {
    expect(learningPaceLabel("calm")).toBe("Calm");
    expect(learningPaceLabel("push")).toBe("Push");
  });

  it("names lesson steps in learner language and never echoes a raw id", () => {
    expect(lessonStepLabel("see")).toBe("See it");
    expect(lessonStepLabel("learn")).toBe("Learn");
    expect(lessonStepLabel("make")).toBe("Make it yours");
    expect(lessonStepLabel("warmup")).toBe("Review");
    const raw = "d1-s3";
    expect(lessonStepLabel(raw)).not.toMatch(/\bd\d+-s\d+\b/);
    expect(resumeStepPhrase(raw, "The computer talks back")).toBe("You left off in The computer talks back.");
    expect(resumeStepPhrase("see", "The computer talks back")).toBe("You left off on the See it step.");
    expect(resumeStepPhrase("see", "The computer talks back")).not.toMatch(/\bsee\b/);
  });

  it("hides catalog ids on practice lines and planted-issue prefixes", () => {
    expect(formatConceptList(["input.str", "assign.eq"])).toBe("input() is text, = vs ==");
    expect(formatConceptList(["input.str"])).not.toMatch(/input\.str/);

    const planted = learnerIssueText("input.str: input() returns str. Convert with int() before adding.");
    expect(planted.startsWith("input() is text:")).toBe(true);
    expect(planted).not.toMatch(/input\.str/);

    const codeSample = learnerIssueText("json.str.vs.obj: raw is text. json.loads(raw) then ['city'].");
    expect(codeSample).toContain("json.loads(raw)");
    expect(codeSample).not.toMatch(/json\.str\.vs\.obj/);

    expect(learnerIssueText("Missing quotes around Hello.")).toBe("Missing quotes around Hello.");
    expect(learnerIssueText("Logic: > 10 misses the pass bar of 10. Use >= 10.")).toBe(
      "Logic: > 10 misses the pass bar of 10. Use >= 10.",
    );
    expect(learnerIssueText("index.one / offby.len: last index is len - 1 or -1, not len.")).not.toMatch(
      /index\.one|offby\.len/,
    );
  });
});
