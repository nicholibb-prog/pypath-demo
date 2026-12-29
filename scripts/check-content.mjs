/**
 * Runs every lesson program in the same Python the app ships (Pyodide), with the app's own grader.
 *   - every reference solution passes its own tests, and every starter fails them
 *   - every accepted ordering is accepted, and no other ordering that works is turned away
 *   - the tutor never finds a slip in a program that works
 *   - every "what prints?" answer, trace and worked example matches what Python really does
 */
import { loadPyodide } from "pyodide";
import { withAppModules } from "./content-loader.mjs";

/** Orderings that also run, but are wrong for this exercise. Say why, so the next one is a decision and not an accident. */
const ONE_ORDER = {
  "d17-parsons": "the task says strip first, then upper",
  "d26-parsons": "ok must only print after the check has passed",
  "d28-parsons": "nothing after return runs, so the trip would never be added",
};

/** "What prints?" answers written in words, so they cannot be compared with the output. Checked by hand. */
const WORDED = new Set([
  "drill-input-str", "drill-range", "drill-return", "d1-w2", "d4-w4", "d4-pred", "d7-p5", "d8-w3", "d9-pred",
  "d12-pred", "d15-pred", "d21-p1", "d21-p5", "d22-w1", "d26-pred", "d29-w1",
]);

/** Files a worked example needs before it can run. */
const EXAMPLE_FILES = { "d20-ex": { "expenses.txt": "bus 3\nlunch 12\n" } };

/** Stops an endless loop in a starter. Lesson programs run a few hundred lines at most. */
const LINE_LIMIT = 20_000;

const py = await loadPyodide();
py.runPython(`
import sys
def _limit_lines():
    left = ${LINE_LIMIT}
    def trace(frame, event, arg):
        nonlocal left
        if frame.f_code.co_filename != "<exec>":
            return None
        left -= 1
        if left < 0:
            raise RuntimeError("line limit reached")
        return trace
    sys.settrace(trace)
`);

const HOME = "/home/pyodide";

function run(code, { stdin = "", files = {} } = {}, harness) {
  let stdout = "";
  let stderr = "";
  const lines = harness.splitStdin(stdin);
  py.setStdin({ stdin: () => lines.shift() });
  py.setStdout({ write: (bytes) => ((stdout += new TextDecoder().decode(bytes)), bytes.length) });
  py.setStderr({ write: (bytes) => bytes.length });
  for (const name of py.FS.readdir(HOME)) if (name !== "." && name !== "..") py.FS.unlink(`${HOME}/${name}`);
  for (const [name, text] of Object.entries(files)) py.FS.writeFile(`${HOME}/${name}`, text);
  const names = py.globals.get("dict")();
  names.set("__name__", "__main__");
  try {
    py.runPython("_limit_lines()");
    py.runPython(code, { globals: names });
  } catch (err) {
    stderr = err instanceof Error ? err.message : String(err);
  } finally {
    py.runPython("sys.settrace(None)");
  }
  return { stdout, stderr, names };
}

function* orderings(items) {
  if (items.length < 2) return yield items;
  for (let i = 0; i < items.length; i += 1) {
    for (const rest of orderings([...items.slice(0, i), ...items.slice(i + 1)])) yield [items[i], ...rest];
  }
}

const problems = [];
const counts = {};
const count = (what, n = 1) => (counts[what] = (counts[what] ?? 0) + n);

await withAppModules(async (load) => {
  const { allExercises, loadAllDays } = await load("content/pack.ts");
  const harness = await load("runner/harness.ts");
  const { gradeCodeResult, gradeNonCode, normalizeTraceValue, parsonsCode } = await load("tutor/grade.ts");
  const { solutionCode } = await load("tutor/solution.ts");
  const { readAttempt } = await load("tutor/situation.ts");
  const squash = (text) => harness.normalizeOut(text).replace(/\s+/g, " ").trim();

  /** Whatever the tutor would say about a program that works is wrong. */
  const tutorIsQuiet = (id, code) => {
    count("working programs read by the tutor");
    const read = readAttempt({ code, hintLevel: 0 });
    if (read) problems.push(`${id}: the tutor finds a slip in a working program: ${read.nextStep}`);
  };

  /** Same steps as pressing Submit on a code exercise. */
  const submit = (ex, code) => {
    const tests = ex.tests.map((test) => {
      const { stdout, stderr } = run(code, test, harness);
      return harness.scoreTest(test, {
        stdout,
        stderr,
        exitError: harness.classifyStderr(stderr),
        timedOut: false,
        cancelled: false,
      });
    });
    return gradeCodeResult({ ok: tests.every((t) => t.passed), stdout: "", stderr: "", tests }, { exercise: ex, code });
  };

  for (const ex of await allExercises()) {
    count("exercises");
    const bad = (text) => problems.push(`${ex.id}: ${text}`);

    if (ex.tests) {
      count("reference solutions");
      const solved = submit(ex, ex.referenceSolution ?? "");
      if (!solved.passed) bad(`the reference solution fails. ${solved.detail}`);
      tutorIsQuiet(ex.id, ex.referenceSolution ?? "");
      if (submit(ex, ex.starterCode ?? "").passed) bad("the starter passes without a change");
    }

    if (ex.kind === "completion") {
      count("completions");
      const code = solutionCode(ex);
      if (!gradeNonCode(ex, code).passed) bad("the filled-in program is not accepted");
      if (gradeNonCode(ex, ex.starterCode).passed) bad("the starter passes without a change");
      const { stderr } = run(code, { stdin: "1\n1\n1\n" }, harness);
      if (stderr) bad(`the filled-in program stops: ${stderr.trim().split("\n").pop()}`);
      tutorIsQuiet(ex.id, code);
    }

    const choices = ex.predict?.choices ?? ex.choices;
    if (choices) {
      count("questions");
      const right = choices.filter((c) => c.correct);
      if (right.length !== 1) bad(`${right.length} choices are marked correct`);
      if (ex.predict) {
        const { stdout, stderr } = run(ex.predict.code, {}, harness);
        if (!stderr) tutorIsQuiet(ex.id, ex.predict.code);
        const matches = (c) => squash(c.text) === squash(stdout);
        const tempting = choices.find((c) => !c.correct && c.text === harness.normalizeOut(stdout));
        if (tempting) bad(`"${tempting.text}" is marked wrong, but that is what Python prints`);
        else if (!right.some(matches) && !WORDED.has(ex.id)) bad(`the answer "${right[0]?.text}" is not the output "${squash(stdout)}"`);
      }
    }

    if (ex.trace) {
      count("traces");
      const { names } = run(ex.trace.code, {}, harness);
      tutorIsQuiet(ex.id, ex.trace.code);
      const repr = py.globals.get("repr");
      for (const [name, value] of Object.entries(ex.trace.finalLocals)) {
        const real = names.has(name) ? repr(names.get(name)) : "(not set)";
        if (normalizeTraceValue(real) !== normalizeTraceValue(value)) bad(`${name} ends as ${real}, not ${value}`);
      }
    }

    if (ex.parsons) {
      count("ordering puzzles");
      const { solution, alternatives = [] } = ex.parsons;
      const cases = [{}, { stdin: "3\n4\n" }, { files: { "notes.txt": "hello\n", "expenses.txt": "bus 3\nlunch 12\n" } }];
      const behaviour = (order) =>
        cases.map((c) => {
          const { stdout, stderr } = run(parsonsCode(ex, order), c, harness);
          return stderr ? `stopped: ${stderr.trim().split("\n").pop()}` : stdout;
        });
      const wanted = behaviour(solution);
      if (wanted.every((out) => out.startsWith("stopped"))) bad(`the solution stops. ${wanted[0]}`);
      for (const order of [solution, ...alternatives]) {
        count("accepted orderings");
        tutorIsQuiet(ex.id, parsonsCode(ex, order));
        if (!gradeNonCode(ex, order).passed) bad(`an accepted order is turned away: ${order.join(" ")}`);
        if (behaviour(order).join("\0") !== wanted.join("\0")) bad(`an accepted order does something else: ${order.join(" ")}`);
      }
      if (ONE_ORDER[ex.id]) continue;
      for (const order of orderings(solution)) {
        if (gradeNonCode(ex, order).passed) continue;
        if (behaviour(order).join("\0") === wanted.join("\0")) bad(`a working order is turned away: ${order.join(" ")}`);
      }
    }
  }

  for (const day of await loadAllDays()) {
    for (const example of [day.learn.workedExample, day.tutor.anotherExample]) {
      if (example.precomputedOutput === undefined) continue;
      count("worked example outputs");
      tutorIsQuiet(example.id, example.code);
      const { stdout } = run(example.code, { files: EXAMPLE_FILES[example.id] }, harness);
      if (squash(stdout) !== squash(example.precomputedOutput)) {
        problems.push(`${example.id}: shows "${squash(example.precomputedOutput)}" but prints "${squash(stdout)}"`);
      }
      const lastStep = example.precomputedTrace?.at(-1);
      if (lastStep && squash(lastStep.stdout) !== squash(stdout)) {
        problems.push(`${example.id}: the step-by-step trace ends at "${squash(lastStep.stdout)}", before the program does`);
      }
    }
  }
});

console.log(Object.entries(counts).map(([what, n]) => `${n} ${what}`).join(", "));
if (problems.length) {
  console.error(`\n${problems.length} problem(s):\n- ${problems.join("\n- ")}`);
  process.exitCode = 1;
} else {
  console.log("Content check passed.");
}
