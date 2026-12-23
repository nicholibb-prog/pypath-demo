import type { Exercise } from "../interfaces/content";

/** Working code for "Show me". Completion fills each `# missing` line in place so the learner sees where it goes. */
export function solutionCode(ex: Exercise, draft = ""): string | null {
  if (ex.kind === "completion" && ex.blanks?.length) {
    const base = ex.starterCode ?? draft;
    const answers = ex.blanks.map((b) => b.answer);
    let i = 0;
    const lines = base.split("\n").map((line) => {
      if (i >= answers.length || !/^\s*#\s*missing/i.test(line)) return line;
      const indent = line.match(/^\s*/)?.[0] ?? "";
      return answers[i++]!
        .split("\n")
        .map((a) => indent + a)
        .join("\n");
    });
    const filled = lines.join("\n");
    if (i === answers.length) return filled;
    return ex.referenceSolution ?? `${filled}\n${answers.slice(i).join("\n")}`;
  }
  return ex.referenceSolution ?? null;
}

export function correctChoiceId(ex: Exercise): string | undefined {
  return (ex.predict?.choices ?? ex.choices ?? []).find((c) => c.correct)?.id;
}
