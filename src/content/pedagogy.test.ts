import { describe, expect, it } from "vitest";
import { exercisesOnDay, loadContent } from "./pack";
import { MISCONCEPTIONS, MISCONCEPTION_BY_ID } from "./misconceptions";
import { learnerIssueText } from "../lib/labels";
import { requiredCheckpointExercises } from "../learner/checkpoint";
import { tutorProvider } from "../tutor/rule-tutor";
import type { DayContent, Exercise } from "../interfaces/content";

/** Concept-wall days where a shared hint used to answer a different exercise. */
const FOCUS_DAYS = [1, 2, 4, 5, 8, 11, 15];

const VAGUE_PROMPT = /^(What prints\??|What happens\??|What is the output of this snippet\??|Output of this program\??|Output of print\(a\)\??)/;

function choicesOf(ex: Exercise) {
  return [...(ex.choices ?? []), ...(ex.predict?.choices ?? [])];
}

function solutionText(ex: Exercise): string {
  return [ex.referenceSolution, ...(ex.blanks?.map((b) => b.answer) ?? [])].filter(Boolean).join("\n");
}

describe("lesson pedagogy", () => {
  it("names the picked mistake on focus-day choices", async () => {
    const pack = await loadContent();
    const missing: string[] = [];
    for (const day of pack.days.filter((d) => FOCUS_DAYS.includes(d.id))) {
      for (const ex of exercisesOnDay(day)) {
        if (VAGUE_PROMPT.test(ex.prompt.trim())) missing.push(`${ex.id} vague prompt: ${ex.prompt}`);
        for (const choice of choicesOf(ex)) {
          if (choice.correct) continue;
          const why = choice.whyWrong?.trim() ?? "";
          if (why.length < 24) missing.push(`${ex.id}/${choice.id} whyWrong`);
          if (why === choice.text) missing.push(`${ex.id}/${choice.id} echoes choice`);
        }
      }
    }
    expect(missing, missing.join("\n")).toEqual([]);
  });

  it("explains every wrong choice and leaves no filler hint on any day or drill", async () => {
    const pack = await loadContent();
    const filler = /The matching choice for|Stay on this task only|Apply the lesson idea|Not this:|this is a retrieval drill|A clear answer mentions|when you explain “|one binding is/;
    const problems: string[] = [];
    const groups: [string, Exercise[]][] = [
      ...pack.days.map((d): [string, Exercise[]] => [`day ${d.id}`, exercisesOnDay(d)]),
      ["drills", pack.drills],
    ];
    for (const [name, exercises] of groups) {
      for (const ex of exercises) {
        const rungs = Object.values(ex.hintLadder);
        const issue = "bugDescription" in ex ? learnerIssueText(ex.bugDescription ?? "") : "";
        if (MISCONCEPTIONS.some((m) => m.id.includes(".") && issue.includes(m.id))) problems.push(`${ex.id} shows a tag name`);
        if (rungs.some((rung) => filler.test(rung))) problems.push(`${ex.id} has a filler hint`);
        if (new Set(rungs.slice(0, 3)).size < 3) problems.push(`${ex.id} says the same thing twice`);
        for (const choice of choicesOf(ex)) {
          if (choice.correct) continue;
          const why = choice.whyWrong?.trim() ?? "";
          if (why.length < 24 || why === choice.text) problems.push(`${ex.id}/${choice.id} does not say why`);
        }
      }
      for (const rung of [0, 1] as const) {
        const texts = exercises.map((ex) => ex.hintLadder[rung]);
        const shared = texts.filter((text, i) => texts.indexOf(text) !== i);
        if (shared.length) problems.push(`${name} uses one hint for several exercises: ${shared[0]}`);
      }
    }
    expect(problems, problems.join("\n")).toEqual([]);
  });

  it("gives coding tasks a hint about that task", async () => {
    const pack = await loadContent();
    const problems: string[] = [];
    for (const day of pack.days.filter((d) => FOCUS_DAYS.includes(d.id))) {
      const coding = exercisesOnDay(day).filter((ex) =>
        ["blank", "fix-bug", "modify", "completion"].includes(ex.kind),
      );
      const partials = coding.map((ex) => ex.hintLadder[2]);
      if (new Set(partials).size !== partials.length) {
        problems.push(`day ${day.id} shared coding partial`);
      }
      for (const ex of coding) {
        const source = solutionText(ex);
        const blob = `${ex.hintLadder[2]}\n${ex.hintLadder[3]}`;
        const quotes = [...source.matchAll(/"([^"\n]{2,})"/g)].map((m) => m[1]!);
        if (quotes.length > 0) {
          if (!quotes.some((q) => blob.includes(q))) problems.push(`${ex.id} hint misses quoted solution text`);
        } else {
          const line = source
            .split("\n")
            .map((l) => l.trim())
            .find((l) => l.length > 6);
          if (line && !ex.hintLadder[3].includes(line)) problems.push(`${ex.id} hint misses ${line}`);
        }
      }
      const nudges = exercisesOnDay(day).map((ex) => ex.hintLadder[0]);
      if (new Set(nudges).size < Math.min(6, nudges.length)) {
        problems.push(`day ${day.id} hints still collapse to one nudge`);
      }
    }
    expect(problems, problems.join("\n")).toEqual([]);
  });

  it("only tags misconceptions that exist", async () => {
    const pack = await loadContent();
    const missing: string[] = [];
    const visit = (day: DayContent) => {
      for (const ex of exercisesOnDay(day)) {
        for (const choice of choicesOf(ex)) {
          if (choice.misconceptionId && !MISCONCEPTION_BY_ID[choice.misconceptionId]) {
            missing.push(`${ex.id}/${choice.id} ${choice.misconceptionId}`);
          }
        }
        for (const block of ex.parsons?.blocks ?? []) {
          if (block.misconceptionId && !MISCONCEPTION_BY_ID[block.misconceptionId]) {
            missing.push(`${ex.id}/${block.id} ${block.misconceptionId}`);
          }
        }
      }
    };
    for (const day of pack.days) visit(day);
    expect(missing, missing.join("\n")).toEqual([]);
  });

  it("keeps day 1 print-vs-input and names file-saving separately", async () => {
    const day = (await loadContent()).days[0]!;
    const w1 = day.warmup.find((e) => e.id === "d1-w1")!;
    const asks = w1.choices?.find((c) => c.id === "b");
    const saves = w1.choices?.find((c) => c.id === "c");
    expect(asks?.misconceptionId).toBe("print.as.input");
    expect(asks?.whyWrong?.toLowerCase()).toContain("keyboard");
    expect(saves?.misconceptionId).toBe("print.as.file");
    expect(saves?.whyWrong?.toLowerCase()).toContain("file");
    expect(MISCONCEPTION_BY_ID["print.as.file"]?.beginnerExplanation.toLowerCase()).toContain("file");
  });

  it("names day 3 and day 29 mistakes and keeps the file-load task optional", async () => {
    const pack = await loadContent();
    const missing: string[] = [];
    for (const day of pack.days.filter((d) => d.id === 3 || d.id === 29)) {
      for (const ex of exercisesOnDay(day)) {
        for (const choice of choicesOf(ex)) {
          if (choice.correct) continue;
          const why = choice.whyWrong?.trim() ?? "";
          if (why.length < 24) missing.push(`${ex.id}/${choice.id} whyWrong`);
          if (why === choice.text) missing.push(`${ex.id}/${choice.id} echoes choice`);
        }
      }
    }
    expect(missing, missing.join("\n")).toEqual([]);

    const day3 = pack.days.find((d) => d.id === 3)!;
    const name = day3.warmup.find((e) => e.id === "d3-w1")!;
    expect(name.predict?.choices.find((c) => c.id === "b")?.misconceptionId).toBe("print.follows.name");
    expect(name.predict?.choices.find((c) => c.id === "c")?.misconceptionId).toBe("print.follows.name");
    const remainder = day3.recap.masteryCheck.find((e) => e.id === "d3-c2")!;
    const quotient = remainder.choices?.find((c) => c.text === "3.4");
    expect(quotient?.misconceptionId).toBe("modulo.div");
    expect(MISCONCEPTION_BY_ID["modulo.div"]?.beginnerExplanation).toContain("17 / 5");

    const day29 = pack.days.find((d) => d.id === 29)!;
    const none = day29.warmup.find((e) => e.id === "d29-w1")!;
    expect(none.predict?.choices.find((c) => c.id === "c")?.misconceptionId).toBe("func.print.return");
    expect(day29.see.predict.predict?.choices.find((c) => c.id === "c")?.misconceptionId).toBe("json.str.vs.obj");
    const bare = day29.warmup.find((e) => e.id === "d29-w3")!;
    expect(bare.choices?.find((c) => c.id === "b")?.misconceptionId).toBe("except.bare");
    expect(bare.choices?.find((c) => c.id === "c")?.misconceptionId).toBeUndefined();
    const assertVs = day29.recap.masteryCheck.find((e) => e.id === "d29-c1")!;
    expect(assertVs.choices?.find((c) => c.id === "c")?.misconceptionId).toBeUndefined();
    const afterLoads = day29.recap.masteryCheck.find((e) => e.id === "d29-c2")!;
    expect(afterLoads.predict?.choices.find((c) => c.id === "c")?.misconceptionId).toBeUndefined();
    expect(day29.try.map((e) => e.id)).not.toContain("d29-load");
    expect(day29.levelUp?.map((e) => e.id)).toContain("d29-load");
    expect(requiredCheckpointExercises(day29).map((e) => e.id)).not.toContain("d29-load");
    expect(day29.try.some((e) => e.id === "d29-x-assert" && e.transferOf === "d29-assert")).toBe(true);
  });

  it("teaches the operator or contract in day 3 and day 29 hints", async () => {
    const pack = await loadContent();
    const banned = /The matching choice for|Stay on this task only|Apply the lesson idea/;
    const problems: string[] = [];
    for (const day of pack.days.filter((d) => d.id === 3 || d.id === 29)) {
      for (const ex of exercisesOnDay(day)) {
        for (const level of [0, 1, 2, 3] as const) {
          if (banned.test(ex.hintLadder[level])) problems.push(`${ex.id} hint ${level} is still a template`);
        }
      }
    }
    expect(problems, problems.join("\n")).toEqual([]);

    const day3 = pack.days.find((d) => d.id === 3)!;
    const hint3 = (id: string) => exercisesOnDay(day3).find((e) => e.id === id)!.hintLadder;
    expect(hint3("d3-w1")[0].toLowerCase()).toContain("print");
    expect(hint3("d3-w2")[0]).toContain("/");
    expect(hint3("d3-w2")[0]).toContain("float");
    expect(hint3("d3-pred")[0]).toContain("//");
    expect(hint3("d3-c1")[0]).toContain("/");
    expect(hint3("d3-c2")[0]).toContain("%");
    expect(hint3("d3-c3")[0]).toContain("**");
    expect(hint3("d3-x")[0]).toContain("//");
    expect(hint3("d3-x")[0]).toContain("%");
    expect(hint3("d3-blank")[0]).toContain("//");
    expect(hint3("d3-blank")[0]).toContain("%");

    const day29 = pack.days.find((d) => d.id === 29)!;
    const hint29 = (id: string) => exercisesOnDay(day29).find((e) => e.id === id)!.hintLadder;
    expect(hint29("d29-w1")[2]).toContain("None");
    expect(hint29("d29-w2")[0].toLowerCase()).toContain("assert");
    expect(hint29("d29-w3")[0]).toContain("FileNotFoundError");
    expect(hint29("d29-assert")[0].toLowerCase()).toContain("assert");
    expect(hint29("d29-x-assert")[0]).toContain("total_plays");
    expect(hint29("d29-c1")[2].toLowerCase()).toContain("return");
    expect(hint29("d29-c2")[0]).toContain("json.loads");
    expect(hint29("d29-c3")[0]).toContain("assert");
    expect(hint29("d29-load")[0]).toContain("json.loads");
    expect(hint29("d29-load")[0]).toContain("FileNotFoundError");
    expect(hint29("d29-lu")[0]).toContain("json.dumps");
    expect(hint29("d29-lu")[0]).toContain("json.loads");
    expect(hint29("d29-debug")[0]).toContain("FileNotFoundError");
    expect(hint29("d29-debug")[0].toLowerCase()).toContain("return");
  });

  it("tags the day 15 key-word and only-None traps", async () => {
    const day = (await loadContent()).days.find((d) => d.id === 15)!;
    const keyWord = day.warmup.find((e) => e.id === "d15-w1")!.predict?.choices.find((c) => c.id === "b");
    expect(keyWord?.text).toBe("goal");
    expect(keyWord?.misconceptionId).toBe("print.follows.name");
    expect(keyWord?.whyWrong?.toLowerCase()).toContain("key");
    expect(MISCONCEPTION_BY_ID["print.follows.name"]?.beginnerExplanation.toLowerCase()).toContain("value");
    expect(MISCONCEPTION_BY_ID["print.follows.name"]?.beginnerExplanation.toLowerCase()).toContain("letter");

    const onlyNone = day.see.predict.predict?.choices.find((c) => c.id === "c");
    expect(onlyNone?.text).toBe("only None");
    expect(onlyNone?.misconceptionId).toBe("func.print.return");
    expect(onlyNone?.whyWrong?.toLowerCase()).toContain("print");
    expect(MISCONCEPTION_BY_ID["func.print.return"]?.beginnerExplanation).toContain("None");
  });

  it("shows json.dumps on the json reference card", async () => {
    const card = (await loadContent()).reference.find((entry) => entry.id === "r-json");
    expect(card?.summary).toContain("json.dumps");
    expect(card?.summary).toContain("json.loads");
    expect(card?.example).toContain("json.dumps");
    expect(card?.example).toContain("lis");
    expect(card?.dayId).toBe(25);
    expect(card?.conceptId).toBe("json.loads");
  });

  it("names day 14 traps and keeps wrong-path tags off correct lines", async () => {
    const day = (await loadContent()).days.find((d) => d.id === 14)!;
    const missing: string[] = [];
    for (const ex of exercisesOnDay(day)) {
      for (const choice of choicesOf(ex)) {
        if (choice.correct) continue;
        const why = choice.whyWrong?.trim() ?? "";
        if (why.length < 24) missing.push(`${ex.id}/${choice.id} whyWrong`);
        if (why === choice.text) missing.push(`${ex.id}/${choice.id} echoes choice`);
      }
      const solution = new Set(ex.parsons?.solution ?? []);
      for (const block of ex.parsons?.blocks ?? []) {
        if (solution.has(block.id) && block.misconceptionId) {
          missing.push(`${ex.id}/${block.id} correct line tagged ${block.misconceptionId}`);
        }
      }
    }
    expect(missing, missing.join("\n")).toEqual([]);

    const lookup = day.warmup.find((e) => e.id === "d14-w3")!;
    const none = lookup.predict?.choices.find((c) => c.text === "None");
    expect(none?.misconceptionId).toBe("dict.key.missing");
    expect(none?.whyWrong?.toLowerCase()).toContain("key");
    expect(none?.whyWrong?.toLowerCase()).toContain("none");
    const parsons = day.try.find((e) => e.id === "d14-parsons")!;
    expect(parsons.parsons?.blocks.find((b) => b.id === "p2")?.misconceptionId).toBeUndefined();
    expect(parsons.parsons?.blocks.find((b) => b.id === "p4")?.misconceptionId).toBe("offby.len");
    expect(parsons.parsons?.solution).toEqual(["p1", "p2", "p3"]);
  });

  it("keeps a dash, not a full stop, between code and the question about it", async () => {
    const pack = await loadContent();
    const ids = ["d2-lu", "d5-c3", "d6-w2", "d8-c2", "d10-w2", "d11-c2", "d13-c2", "d16-w2", "d17-w2", "d28-c1", "d30-pred", "d30-q2"];
    const prompts = pack.days.flatMap(exercisesOnDay).filter((ex) => ids.includes(ex.id)).map((ex) => ex.prompt);
    expect(prompts).toHaveLength(ids.length);
    for (const prompt of prompts) expect(prompt).toMatch(/[^.] \u2014 [a-z]/);
    for (const m of MISCONCEPTIONS) expect(m.transferPrompt).not.toMatch(/(\)|pass)\. [A-Z]/);
  });

  it("does not say the answer in the second hint of d10-w2 and d25-pred", async () => {
    const all = (await loadContent()).days.flatMap(exercisesOnDay);
    const clue = (id: string) => all.find((ex) => ex.id === id)!.hintLadder[1];
    expect(clue("d10-w2")).not.toMatch(/cumin is/i);
    expect(clue("d25-pred")).not.toMatch(/brace|\{/i);
  });

  it("tutor leads with the choice-specific repair", async () => {
    await loadContent();
    const message = tutorProvider.feedback({
      dayId: 1,
      conceptId: "program.run",
      exerciseId: "d1-w1",
      answer: "c",
      passed: false,
      misconceptionIds: ["print.as.file"],
      hintLevel: 0,
      fromScratch: false,
    });
    expect(message.text.toLowerCase()).toContain("file");
    expect(message.text.toLowerCase()).not.toContain("int()");
    expect(message.misconceptionId).toBe("print.as.file");
  });
});
