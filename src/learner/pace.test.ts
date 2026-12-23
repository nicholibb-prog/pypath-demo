import { describe, expect, it } from "vitest";
import type { DayContent, Exercise } from "../interfaces/content";
import {
  coreTryExercises,
  failsBeforeStuckHint,
  levelUpExercises,
  levelUpOpenByDefault,
  nextHintLevel,
  showJustShowMe,
  verdictHeadline,
  failNudge,
  passNudge,
} from "./pace";

const L = { 0: "nudge", 1: "clue", 2: "partial", 3: "full" };

function ex(partial: Partial<Exercise> & Pick<Exercise, "id" | "title">): Exercise {
  return {
    kind: "blank",
    conceptIds: ["file.read"],
    prompt: "p",
    estimatedMinutes: 3,
    hintLadder: L,
    ...partial,
  };
}

function dayWithTry(tryList: Exercise[]): DayContent {
  return {
    id: 19,
    week: 3,
    kind: "lesson",
    title: "Files",
    subtitle: "s",
    skills: ["files"],
    conceptIds: ["file.read"],
    estimatedMinutes: { core: 40, levelUp: 18 },
    warmup: [],
    learn: {
      bigIdea: "x",
      plainEnglish: "plain english long enough here for schema comfort",
      analogy: { setup: "s", mapping: "m" },
      whyItMatters: "why it matters text here for length",
      workedExample: {
        id: "we",
        title: "t",
        code: "print(1)",
        subgoals: [{ lineStart: 1, lineEnd: 1, label: "print" }],
        whyItMatters: "w",
      },
    },
    see: {
      predict: ex({ id: "pred", title: "pred" }),
      investigate: [],
    },
    try: tryList,
    makeItYours: ex({ id: "make", title: "make" }),
    recap: {
      bullets: ["a", "b", "c"],
      explainBack: { prompt: "why?", keyIdeas: ["a", "b"] },
      masteryCheck: [
        ex({ id: "c1", title: "c1" }),
        ex({ id: "c2", title: "c2" }),
        ex({ id: "c3", title: "c3" }),
      ],
    },
    levelUp: [ex({ id: "lu", title: "lu" })],
    tutor: {
      simpler: "simpler explanation text here",
      anotherExample: {
        id: "ex2",
        title: "t",
        code: "print(2)",
        subgoals: [{ lineStart: 1, lineEnd: 1, label: "p" }],
        whyItMatters: "w",
      },
      reviewYesterday: "review",
    },
  };
}

describe("coreTryExercises", () => {
  const core = ex({ id: "d19-fix", title: "Fix" });
  const blank = ex({ id: "d19-blank", title: "Blank" });
  const transfer = ex({ id: "d19-x", title: "Transfer", isTransfer: true });
  const day = dayWithTry([core, blank, transfer]);

  it("calm mode drops transfer exercises from the core Try path", () => {
    const ids = coreTryExercises(day, "calm").map((e) => e.id);
    expect(ids).toEqual(["d19-fix", "d19-blank"]);
  });

  it("push mode keeps transfer exercises in the core Try path", () => {
    const ids = coreTryExercises(day, "push").map((e) => e.id);
    expect(ids).toEqual(["d19-fix", "d19-blank", "d19-x"]);
  });
});

describe("levelUpExercises", () => {
  const core = ex({ id: "d19-fix", title: "Fix" });
  const transfer = ex({ id: "d19-x", title: "Transfer", isTransfer: true });
  const stretch = ex({ id: "lu", title: "Stretch" });
  const day = dayWithTry([core, transfer]);
  day.levelUp = [stretch];

  it("calm mode puts deferred transfers ahead of authored Level Up", () => {
    const ids = levelUpExercises(day, "calm").map((e) => e.id);
    expect(ids).toEqual(["d19-x", "lu"]);
  });

  it("push mode leaves authored Level Up unchanged", () => {
    const ids = levelUpExercises(day, "push").map((e) => e.id);
    expect(ids).toEqual(["lu"]);
  });
});

describe("pace hint policy", () => {
  it("calm Just-show-me jumps to the full reveal", () => {
    expect(nextHintLevel("calm", 0, true)).toBe(3);
  });

  it("push Just-show-me only advances one rung", () => {
    expect(nextHintLevel("push", 0, true)).toBe(1);
  });

  it("calm offers Just-show-me from the start", () => {
    expect(showJustShowMe("calm", 0)).toBe(true);
  });

  it("push hides Just-show-me until two hint rungs", () => {
    expect(showJustShowMe("push", 1)).toBe(false);
    expect(showJustShowMe("push", 2)).toBe(true);
  });

  it("calm nudges the tutor sooner after failed submits", () => {
    expect(failsBeforeStuckHint("calm")).toBe(2);
    expect(failsBeforeStuckHint("push")).toBe(3);
  });
});

describe("levelUpOpenByDefault", () => {
  it("opens Level Up for push and keeps it collapsed for calm", () => {
    expect(levelUpOpenByDefault("push")).toBe(true);
    expect(levelUpOpenByDefault("calm")).toBe(false);
  });
});

describe("pace feedback tone", () => {
  it("calm uses a gentler pass/fail headline than push", () => {
    expect(verdictHeadline("calm", true)).toBe("Nice work.");
    expect(verdictHeadline("calm", false)).toBe("Not yet — you're close.");
    expect(verdictHeadline("push", true)).toBe("Correct.");
    expect(verdictHeadline("push", false)).toBe("Not yet.");
  });

  it("calm fail nudge invites a hint; push keeps it brisk", () => {
    expect(failNudge("calm")).toMatch(/hint/i);
    expect(failNudge("push")).toMatch(/one change|try again/i);
    expect(failNudge("calm")).not.toEqual(failNudge("push"));
  });

  it("pass nudge mentions the continue label for both paces", () => {
    expect(passNudge("calm", "Next challenge")).toContain("Next challenge");
    expect(passNudge("push", "Next challenge")).toContain("Next challenge");
    expect(passNudge("calm", "Next challenge")).not.toEqual(passNudge("push", "Next challenge"));
  });
});
