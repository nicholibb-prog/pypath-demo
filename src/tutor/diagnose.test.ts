import { describe, expect, it } from "vitest";
import { MISCONCEPTION_BY_ID } from "../content/misconceptions";
import type { Exercise } from "../interfaces/content";
import { ladder } from "../content/ladder";
import {
  MAX_DIAGNOSES,
  composeFeedback,
  composePrompt,
  diagnosisLead,
  nextStepFor,
  orderDiagnoses,
  repairFor,
} from "./diagnose";

const PRINT_AS_INPUT = MISCONCEPTION_BY_ID["print.as.input"]!;
const PRINT_AS_FILE = MISCONCEPTION_BY_ID["print.as.file"]!;

const exercise: Exercise = {
  id: "x1",
  kind: "blank",
  conceptIds: ["print.basic"],
  title: "Print",
  prompt: "Print hi",
  estimatedMinutes: 2,
  hintLadder: ladder({ nudge: "nudge text", clue: "clue text", partial: "partial text", full: "full text" }),
};

describe("orderDiagnoses", () => {
  it("keeps known ids and drops anything not in the catalog", () => {
    const ordered = orderDiagnoses(["print.as.input", "not.real"]);
    expect(ordered.map((d) => d.id)).toEqual(["print.as.input"]);
  });

  it("dedupes repeated ids", () => {
    expect(orderDiagnoses(["print.as.input", "print.as.input"])).toHaveLength(1);
  });

  it("orders by detector confidence, not by array order", () => {
    const ordered = orderDiagnoses(["print.as.file", "print.as.input"], [
      { id: "print.as.input", confidence: 0.9, via: "choice" },
      { id: "print.as.file", confidence: 0.55, via: "source" },
    ]);
    expect(ordered.map((d) => d.id)).toEqual(["print.as.input", "print.as.file"]);
  });

  it("caps the list so feedback stays teachable", () => {
    const ordered = orderDiagnoses(["print.as.input", "print.as.file", "print.as.value", "var.box"]);
    expect(ordered.length).toBeLessThanOrEqual(MAX_DIAGNOSES);
  });
});

describe("diagnosisLead", () => {
  it("is empty without a diagnosis", () => {
    expect(diagnosisLead([])).toBe("");
  });

  it("names the one idea it found", () => {
    expect(diagnosisLead(orderDiagnoses(["print.as.input"]))).toContain(PRINT_AS_INPUT.name);
  });

  it("quotes the mix-up, so it never reads as a fact", () => {
    expect(diagnosisLead(orderDiagnoses(["list.alias"]))).toBe("This looks like a common mix-up: “b = a copies the list”.");
  });

  it("tells the learner which of two ideas to fix first", () => {
    const lead = diagnosisLead(orderDiagnoses(["print.as.input", "print.as.file"], [
      { id: "print.as.input", confidence: 0.9, via: "choice" },
      { id: "print.as.file", confidence: 0.6, via: "source" },
    ]));
    expect(lead).toContain(PRINT_AS_INPUT.name);
    expect(lead).toContain(PRINT_AS_FILE.name);
    expect(lead).toMatch(/first/i);
  });
});

describe("repairFor", () => {
  it("starts with the beginner explanation, adds the model, then a worked repair", () => {
    expect(repairFor(PRINT_AS_INPUT, 0)).toContain(PRINT_AS_INPUT.beginnerExplanation);
    expect(repairFor(PRINT_AS_INPUT, 1)).toContain(PRINT_AS_INPUT.notionalMachine);
    expect(repairFor(PRINT_AS_INPUT, 2)).toContain(PRINT_AS_INPUT.repairExample);
  });

  it("ends with a transfer question at the top rung", () => {
    expect(repairFor(PRINT_AS_INPUT, 3)).toContain(PRINT_AS_INPUT.transferPrompt);
  });
});

describe("composeFeedback", () => {
  it("leads with the exact choice repair, then the diagnosis", () => {
    const composed = composeFeedback({
      diagnoses: orderDiagnoses(["print.as.file"]),
      whyWrong: "print does not save a file.",
      level: 0,
    });
    expect(composed.text.startsWith("print does not save a file.")).toBe(true);
    expect(composed.text).toContain(PRINT_AS_FILE.beginnerExplanation);
    expect(composed.misconceptionId).toBe("print.as.file");
  });

  it("covers two detected misconceptions instead of silently dropping one", () => {
    const composed = composeFeedback({
      diagnoses: orderDiagnoses(["print.as.input", "print.as.file"]),
      level: 0,
    });
    expect(composed.text).toContain(PRINT_AS_INPUT.beginnerExplanation);
    expect(composed.text).toContain(PRINT_AS_FILE.beginnerExplanation);
  });

  it("uses the exercise ladder when nothing is diagnosed", () => {
    const composed = composeFeedback({ diagnoses: [], ladder: "Read the line aloud.", level: 0 });
    expect(composed.text).toBe("Read the line aloud.");
    expect(composed.misconceptionId).toBeUndefined();
  });

  it("points at the traceback line when there is no diagnosis and no ladder", () => {
    expect(composeFeedback({ diagnoses: [], level: 0, line: 7 }).text).toMatch(/line 7/);
  });
});

describe("nextStepFor", () => {
  it("asks for the transfer variant once the learner has seen the repair", () => {
    const diagnoses = orderDiagnoses(["print.as.input"]);
    expect(nextStepFor(diagnoses, 3)).toMatch(/variant/i);
  });

  it("gives a concrete edit when only the idea is known", () => {
    const diagnoses = orderDiagnoses(["print.as.input"]);
    expect(nextStepFor(diagnoses, 0)).toMatch(/change it/i);
  });

  it("falls back to a plain next action", () => {
    expect(nextStepFor([], 0, exercise)).toMatch(/run again/i);
  });
});

describe("composePrompt", () => {
  it("uses the authored rung and adds the diagnosis", () => {
    const composed = composePrompt({
      exercise,
      level: 1,
      diagnoses: orderDiagnoses(["print.as.input"]),
      fallback: "fallback",
    });
    expect(composed.kind).toBe("clue");
    expect(composed.text).toContain("clue text");
    expect(composed.text).toContain(PRINT_AS_INPUT.name);
  });

  it("uses the fallback when the exercise is not loaded", () => {
    const composed = composePrompt({ level: 2, diagnoses: [], fallback: "fallback text" });
    expect(composed.text).toBe("fallback text");
    expect(composed.kind).toBe("partial");
  });
});
