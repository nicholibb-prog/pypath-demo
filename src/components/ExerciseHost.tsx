import { lazy, Suspense, useEffect, useId, useMemo, useRef, useState } from "react";
import type { Exercise } from "../interfaces/content";
import type { RunResult } from "../interfaces/runner";
import type { TutorMessage } from "../interfaces/tutor";
import type { PaceMode } from "../interfaces/learner";
import { failNudge, failsBeforeStuckHint, nextHintLevel, passNudge, showJustShowMe, verdictHeadline } from "../learner/pace";
import { DEFAULT_TIMEOUT_MS } from "../runner/constants";
import { runnerAdapter } from "../runner/pyodide-adapter";
import { explainReveal, gradeCodeResult, gradeNonCode, parsonsCode } from "../tutor/grade";
import { splitStdin } from "../runner/harness";
import { correctChoiceId, solutionCode } from "../tutor/solution";
import { learnerIssueText } from "../lib/labels";
import { loadTutor, withTutor } from "../tutor/lazy";
import { nextSameMistakeCount } from "../tutor/same-mistake";
import {
  choiceList,
  codeVerdictDetail,
  EMPTY_CODE_DETAIL,
  isRunnableExercise,
  QUEUED_PYTHON_DETAIL,
  runnerBanner,
  shellGap,
  shuffleAvoidingSolution,
  shouldPingStuck,
  SLOW_PYTHON_DETAIL,
  UNAVAILABLE_PYTHON_DETAIL,
  type VerdictTone,
} from "./player-feedback";

const TraceView = lazy(() => import("./TraceView").then((m) => ({ default: m.TraceView })));
const CodeEditor = lazy(() => import("./CodeEditor").then((m) => ({ default: m.CodeEditor })));

interface Props {
  exercise: Exercise;
  draft: string;
  onDraft: (v: string) => void;
  dark: boolean;
  fontSize: number;
  hintLevel: 0 | 1 | 2 | 3;
  onHintLevel: (n: 0 | 1 | 2 | 3) => void;
  onResult: (r: {
    passed: boolean;
    misconceptionIds: string[];
    fromScratch: boolean;
    detail: string;
    hintLevel: number;
    /** Failed attempts on this exercise, carried up so "I'm stuck" has real context. */
    fails: number;
    code?: string;
    stderr?: string;
    answer?: unknown;
    sameMistakeCount?: number;
  }) => void;
  onTutor: (m: TutorMessage) => void;
  requirePredict?: boolean;
  predicted?: boolean;
  onPredict?: () => void;
  onContinue?: () => void;
  continueLabel?: string;
  paceMode?: PaceMode;
  /** Project and capstone days get longer than a lesson exercise. */
  timeoutMs?: number;
}

export function ExerciseHost({
  exercise: ex,
  draft,
  onDraft,
  dark,
  fontSize,
  hintLevel,
  onHintLevel,
  onResult,
  onTutor,
  requirePredict,
  predicted,
  onPredict,
  onContinue,
  continueLabel = "Continue",
  paceMode = "calm",
  timeoutMs = DEFAULT_TIMEOUT_MS,
}: Props) {
  const [choice, setChoice] = useState("");
  const [explain, setExplain] = useState("");
  const [order, setOrder] = useState<string[]>(() => shuffled(ex));
  const [unused, setUnused] = useState<string[]>([]);
  const [locals, setLocals] = useState<Record<string, string>>({});
  const [running, setRunning] = useState(false);
  const [output, setOutput] = useState<RunResult | null>(null);
  const [queued, setQueued] = useState("");
  const [awaitingInput, setAwaitingInput] = useState(false);
  const [inlineInput, setInlineInput] = useState("");
  const [inputPrompt, setInputPrompt] = useState("Program is waiting for input()");
  const [liveStdout, setLiveStdout] = useState("");
  const [fails, setFails] = useState(0);
  const [verdict, setVerdict] = useState<{ passed: boolean; detail: string; tone: VerdictTone } | null>(null);
  // Local to this exercise. The lesson stores one hint level; a sibling or the
  // previous challenge must not close Show me here.
  const [hintsShown, setHintsShown] = useState<0 | 1 | 2 | 3>(hintLevel);
  const [shownAnswer, setShownAnswer] = useState(false);
  const usedHelp = shownAnswer ? 3 : hintsShown;
  const [started] = useState(() => Date.now());
  const [runnerKind, setRunnerKind] = useState(runnerAdapter.status().kind);
  const gradeGen = useRef(0);
  const submitLock = useRef(false);
  // Without shared memory, every answer runs the program again with all answers so far. A fresh Run forgets them.
  const answersSoFar = useRef<string | undefined>(undefined);
  const queuedSubmit = useRef(false);
  const submitRef = useRef<() => Promise<void>>(async () => {});
  const lastGraded = useRef<{ key: string; passed: boolean } | null>(null);
  const seenAnswer = useRef<string | null>(null);
  const stuckPinged = useRef(false);
  // The last graded attempt's diagnoses, so the tutor's "I'm stuck" answer is
  // about what actually went wrong rather than a guessed exercise.
  const lastDiagnoses = useRef<string[]>([]);
  const mistake = useRef<{ signature: string; count: number } | null>(null);
  const answerKey = useMemo(
    () => JSON.stringify({ choice, explain, order, unused, locals, draft }),
    [choice, draft, explain, locals, order, unused],
  );

  // Interactive state is initialized above. Call sites pass key={ex.id},
  // so React remounts this host when the exercise identity changes — no
  // ex-deps reset effect (avoids react-hooks/exhaustive-deps warning).

  useEffect(() => {
    const id = window.setInterval(() => setRunnerKind(runnerAdapter.status().kind), 400);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!queuedSubmit.current) return;
    if (runnerKind === "idle" || runnerKind === "loading" || runnerKind === "running") return;
    // Claim the queue before calling submit so a second effect run cannot grade twice.
    queuedSubmit.current = false;
    void submitRef.current();
  }, [runnerKind]);

  useEffect(() => {
    runnerAdapter.onNeedInput?.((info) => {
      setAwaitingInput(true);
      setLiveStdout(info.stdout ?? "");
      setInputPrompt(info.prompt?.trim() || "Program is waiting for input()");
      setInlineInput("");
    });
    return () => runnerAdapter.onNeedInput?.(null);
  }, []);

  useEffect(() => {
    if (seenAnswer.current === null) {
      seenAnswer.current = answerKey;
      return;
    }
    if (seenAnswer.current === answerKey) return;
    seenAnswer.current = answerKey;
    gradeGen.current += 1;
    submitLock.current = false;
    queuedSubmit.current = false;
    lastGraded.current = null;
    setVerdict(null);
  }, [answerKey]);

  useEffect(() => {
    mistake.current = null;
  }, [ex.id]);

  useEffect(() => {
    const t = window.setInterval(() => {
      const mins = (Date.now() - started) / 60000;
      if (!shouldPingStuck(mins, fails, stuckPinged.current)) return;
      stuckPinged.current = true;
      withTutor(({ tutorProvider }) =>
        onTutor(
          tutorProvider.nextPrompt({
            dayId: 0,
            conceptId: ex.conceptIds[0] ?? "",
            exerciseId: ex.id,
            step: "try",
            hintLevel,
            minutesOnStep: mins,
            failedRuns: fails,
            misconceptionIds: lastDiagnoses.current,
          }),
        ),
      );
    }, 30000);
    return () => window.clearInterval(t);
  }, [ex.id, fails, hintLevel, onTutor, started, ex.conceptIds]);

  useEffect(() => {
    void loadTutor().catch(() => undefined);
  }, []);

  const tests = ex.tests;
  const showMeNoteId = useId();
  const canShowAnswer = showJustShowMe(paceMode, hintsShown);

  async function runCode(code: string, answers?: string, useTests = false) {
    if (requirePredict && !predicted) return;
    const live = runnerAdapter.status();
    if (live.kind !== "ready" && live.kind !== "running") {
      if (live.kind === "idle" || live.kind === "loading") void runnerAdapter.init();
      const result = {
        ok: false,
        stdout: "",
        stderr: live.kind === "unavailable" ? live.reason ?? UNAVAILABLE_PYTHON_DETAIL : SLOW_PYTHON_DETAIL,
        truncated: false,
        timedOut: false,
        cancelled: false,
        durationMs: 0,
        blocked: true,
      } satisfies RunResult;
      setOutput(result);
      setRunning(false);
      return result;
    }
    setRunning(true);
    setAwaitingInput(false);
    setLiveStdout("");
    setOutput(null);
    try {
      if (!useTests) answersSoFar.current = answers;
      const queueText = answersSoFar.current ?? queued;
      const result = await runnerAdapter.run(code, {
        timeoutMs,
        // Run is exploratory (inline input()). Submit grades with hidden tests + stdin.
        ...(useTests ? { tests, queuedInputs: queueText ? splitStdin(queueText) : undefined } : { stdin: queueText || undefined }),
      });
      setOutput(result);
      setLiveStdout(result.stdout ?? "");
      if (result.needsInput) {
        setAwaitingInput(true);
        setInputPrompt(result.inputPrompt?.trim() || "Program is waiting for input()");
      }
      if (result.timedOut || result.cancelled) {
        setAwaitingInput(false);
        onTutor({
          id: `to-${Date.now()}`,
          at: new Date().toISOString(),
          kind: "stuck",
          text: result.stderr,
          line: result.exitError?.line,
        });
      }
      return result;
    } finally {
      setRunning(false);
    }
  }

  /** Ctrl/Cmd + Enter in the editor: the same as the Run button, and nothing where there is no Run button or it is already running. */
  function runFromKey() {
    if (runnable && !running) void runCode(draft);
  }

  function sendInlineInput() {
    const line = inlineInput;
    setInlineInput("");
    const isolation = runnerAdapter.status().isolation;
    // SAB path: worker is blocked in Atomics.wait — feed the SharedArrayBuffer.
    if (isolation === "shared-buffer" && typeof runnerAdapter.provideInput === "function") {
      setAwaitingInput(false);
      runnerAdapter.provideInput(line);
      setLiveStdout((prev) => `${prev}${line}\n`);
      return;
    }
    // terminate-only / EOF path: add the answer and re-run (exploratory, no tests)
    // Every answer ends its own line, so an empty answer counts as one too.
    const before = answersSoFar.current ?? queued;
    setAwaitingInput(false);
    void runCode(draft, `${before}${before && !before.endsWith("\n") ? "\n" : ""}${line}\n`, false);
  }

  function showLocal(detail: string, tone: VerdictTone) {
    setVerdict({ passed: false, detail, tone });
  }

  function finishGrade(
    passed: boolean,
    detail: string,
    misconceptionIds: string[],
    failures: number,
    extra?: { code?: string; stderr?: string; answer?: unknown; sameMistakeCount?: number },
  ) {
    lastGraded.current = { key: answerKey, passed };
    lastDiagnoses.current = passed ? [] : misconceptionIds;
    if (passed) {
      mistake.current = null;
      withTutor(({ tutorProvider }) =>
        onTutor(
          tutorProvider.feedback({
            dayId: 0,
            conceptId: ex.conceptIds[0] ?? "",
            exerciseId: ex.id,
            code: extra?.code,
            passed: true,
            misconceptionIds: [],
            hintLevel,
            fromScratch: Boolean(ex.fromScratch) && usedHelp === 0,
          }),
        ),
      );
    }
    setVerdict({ passed, detail, tone: "grade" });
    onResult({
      passed,
      misconceptionIds,
      fromScratch: Boolean(ex.fromScratch) && usedHelp === 0,
      detail,
      hintLevel: usedHelp,
      fails: failures,
      code: extra?.code,
      stderr: extra?.stderr,
      answer: extra?.answer,
      sameMistakeCount: extra?.sameMistakeCount,
    });
  }

  async function submit() {
    if (submitLock.current) return;
    const graded = lastGraded.current;
    if (graded?.key === answerKey && graded.passed) {
      onContinue?.();
      return;
    }
    if (!isRunnableExercise(ex.kind) && graded?.key === answerKey) return;
    const my = ++gradeGen.current;
    submitLock.current = true;
    try {
      const gap = shellGap(ex);
      if (gap) {
        showLocal(gap, "empty");
        return;
      }
      if ((ex.kind === "predict" || ex.kind === "mcq") && !choice) {
        showLocal("Pick an answer first, then Submit.", "empty");
        return;
      }
      if (ex.kind === "explain" && !explain.trim()) {
        showLocal("Write one sentence, then Submit.", "empty");
        return;
      }
      if (ex.kind === "trace" && ex.trace) {
        const missing = Object.keys(ex.trace.finalLocals).filter((name) => !String(locals[name] ?? "").trim());
        if (missing.length) {
          showLocal(`Fill in a value for ${missing.join(", ")}, then Submit.`, "empty");
          return;
        }
      }
      if (isRunnableExercise(ex.kind)) {
        if (!draft.trim()) {
          showLocal(EMPTY_CODE_DETAIL, "empty");
          return;
        }
        if (requirePredict && !predicted) {
          showLocal("Predict first. Submit stays off until you do.", "empty");
          return;
        }
        const live = runnerAdapter.status();
        if (live.kind === "unavailable") {
          queuedSubmit.current = false;
          setOutput(null);
          showLocal(live.reason ? `${UNAVAILABLE_PYTHON_DETAIL} Details: ${live.reason}` : UNAVAILABLE_PYTHON_DETAIL, "blocked");
          return;
        }
        if (live.kind !== "ready") {
          if (live.kind === "idle" || live.kind === "loading") void runnerAdapter.init();
          queuedSubmit.current = true;
          setOutput(null);
          showLocal(QUEUED_PYTHON_DETAIL, "blocked");
          return;
        }
        queuedSubmit.current = false;
        setVerdict(null);
        const result = await runCode(draft, undefined, true);
        // Only missing when it could not be downloaded. The grade does not depend on it.
        const kit = await loadTutor().catch(() => null);
        if (my !== gradeGen.current) return;
        const graded = gradeCodeResult(result, {
          runnerUnavailable: runnerAdapter.status().kind === "unavailable",
          exercise: ex,
          code: draft,
        });
        if (!result || result.blocked || graded.blocked === "unavailable" || graded.blocked === "needs-input") {
          if (graded.blocked === "needs-input") {
            setVerdict({ passed: false, detail: graded.detail, tone: "grade" });
            return;
          }
          const reason = result?.stderr || runnerAdapter.status().reason;
          showLocal(
            reason && reason !== UNAVAILABLE_PYTHON_DETAIL ? `${UNAVAILABLE_PYTHON_DETAIL} Details: ${reason}` : UNAVAILABLE_PYTHON_DETAIL,
            "blocked",
          );
          return;
        }
        const passed = graded.passed;
        const dets = (kit?.detectMisconceptions({ code: draft, traceback: result.stderr }) ?? [])
          // The program works; only talk about the change this exercise is for.
          .filter((d) => !graded.unmetRule || ex.conceptIds.includes(d.id));
        const misconceptionIds = dets.map((d) => d.id);
        let failures = fails;
        let sameCount: number | undefined;
        if (!passed) {
          failures = fails + 1;
          setFails(failures);
          const tracked = nextSameMistakeCount(mistake.current, draft.replace(/\s+/g, ""));
          mistake.current = tracked;
          sameCount = tracked.count;
          if (failures >= failsBeforeStuckHint(paceMode) && hintsShown === 0) revealHint();
          if (kit) onTutor(
            kit.tutorProvider.feedback({
              dayId: 0,
              conceptId: ex.conceptIds[0] ?? "",
              exerciseId: ex.id,
              code: draft,
              passed: false,
              traceback: result.stderr,
              line: result.exitError?.line ?? kit.lineFromTraceback(result.stderr),
              misconceptionIds,
              detections: dets,
              hintLevel,
              fromScratch: Boolean(ex.fromScratch),
              failedRuns: failures,
              sameMistakeCount: sameCount,
            }),
          );
        }
        finishGrade(passed, graded.unmetRule ? graded.detail : codeVerdictDetail(passed, result), misconceptionIds, failures, {
          code: draft,
          stderr: result.stderr,
          sameMistakeCount: sameCount,
        });
        return;
      }
      const answer =
        ex.kind === "explain"
          ? explain
          : ex.kind === "parsons"
            ? order
            : ex.kind === "trace"
              ? locals
              : ex.kind === "completion"
                ? draft
                : choice;
      const g = gradeNonCode(ex, answer);
      if (my !== gradeGen.current) return;
      if (ex.kind === "trace" && g.detail.startsWith("Fill in a value")) {
        showLocal(g.detail, "empty");
        return;
      }
      if (ex.kind === "predict" && g.passed) onPredict?.();
      let failures = fails;
      let sameCount: number | undefined;
      if (!g.passed) {
        failures = fails + 1;
        setFails(failures);
        const tracked = nextSameMistakeCount(mistake.current, JSON.stringify(answer));
        mistake.current = tracked;
        sameCount = tracked.count;
        if (failures >= failsBeforeStuckHint(paceMode) && hintsShown === 0) revealHint();
        const detections = g.misconceptionIds.map((id) => ({
          id,
          confidence: ex.kind === "parsons" ? 0.7 : 0.9,
          via: (ex.kind === "parsons" ? "source" : "choice") as "source" | "choice",
        }));
        withTutor(({ tutorProvider }) => onTutor(
          tutorProvider.feedback({
            dayId: 0,
            conceptId: ex.conceptIds[0] ?? "",
            exerciseId: ex.id,
            answer,
            passed: false,
            misconceptionIds: g.misconceptionIds,
            detections,
            hintLevel,
            fromScratch: false,
            failedRuns: failures,
            sameMistakeCount: sameCount,
          }),
        ));
      }
      finishGrade(g.passed, g.detail, g.misconceptionIds, failures, { answer, sameMistakeCount: sameCount });
    } finally {
      if (my === gradeGen.current) submitLock.current = false;
    }
  }

  submitRef.current = submit;

  const isCode = ex.kind === "blank" || ex.kind === "fix-bug" || ex.kind === "modify" || ex.kind === "completion";
  const runnable = isRunnableExercise(ex.kind);
  const choices = choiceList(ex);
  const gap = shellGap(ex);
  const runLocked = Boolean(requirePredict && !predicted);
  const banner = runnable ? runnerBanner(runnerKind, runnerAdapter.status().reason) : null;
  const parsonsPreview = useMemo(() => (ex.parsons ? parsonsCode(ex, order) : ""), [ex, order]);

  return (
    <div className="grid gap-4" data-exercise={ex.id}>
      <div>
        <h3 className="font-medium">{ex.title}</h3>
        <p className="mt-1 whitespace-pre-wrap">{ex.prompt}</p>
        {ex.bugDescription ? <p className="muted mt-1 text-sm">Planted issue: {learnerIssueText(ex.bugDescription)}</p> : null}
        {gap ? (
          <p className="mt-2 text-sm" data-testid="exercise-empty">
            {gap}
          </p>
        ) : null}
      </div>

      {ex.predict ? (
        <pre tabIndex={0} aria-label="Code to predict" className="overflow-auto rounded-xl bg-ink-950 p-3 font-mono text-sm text-slate-100">{ex.predict.code}</pre>
      ) : null}

      {(ex.kind === "predict" || ex.kind === "mcq") && choices.length > 0 && (
        <fieldset className="grid gap-2">
          <legend className="sr-only">{ex.title} choices</legend>
          {choices.map((c) => (
            <label key={c.id} className="flex min-h-11 items-center gap-2 rounded-xl border px-3" style={{ borderColor: "var(--line)" }}>
              <input type="radio" name={ex.id} checked={choice === c.id} onChange={() => setChoice(c.id)} />
              <span className="whitespace-pre-wrap">{c.text}</span>
            </label>
          ))}
        </fieldset>
      )}

      {ex.kind === "explain" && (
        <textarea
          className="min-h-24 rounded-xl border p-3"
          style={{ borderColor: "var(--line)", background: "var(--bg-elev)" }}
          value={explain}
          onChange={(e) => setExplain(e.target.value)}
          aria-label="Explain in your own words"
        />
      )}

      {ex.kind === "trace" && ex.trace && Object.keys(ex.trace.finalLocals).length > 0 && (
        <div className="grid gap-2">
          <pre tabIndex={0} aria-label="Code to trace" className="overflow-auto rounded-xl bg-ink-950 p-3 font-mono text-sm text-slate-100">{ex.trace.code}</pre>
          <p className="muted text-sm">Type each final value. Extra spaces and single or double quotes are fine.</p>
          {Object.keys(ex.trace.finalLocals).map((name) => (
            <label key={name} className="grid gap-1 text-sm">
              Final {name}
              <input
                className="min-h-11 rounded-xl border px-3 font-mono"
                style={{ borderColor: "var(--line)", background: "var(--bg-elev)" }}
                value={locals[name] ?? ""}
                onChange={(e) => setLocals((s) => ({ ...s, [name]: e.target.value }))}
              />
            </label>
          ))}
        </div>
      )}

      {ex.kind === "parsons" && ex.parsons && ex.parsons.blocks.length > 0 && (
        <div>
          <p className="muted mb-2 text-sm">Put the real lines in order. Leave extra lines out of the program.</p>
          {order.length === 0 ? (
            <p className="mb-2 text-sm" data-testid="parsons-empty">
              No lines in the program yet. Put a line back from the list below.
            </p>
          ) : null}
          <ol className="grid gap-2">
            {order.map((id, idx) => {
              const b = ex.parsons!.blocks.find((x) => x.id === id);
              if (!b) return null;
              return (
                <li key={id} className="flex items-center gap-2">
                  <div className="flex flex-col">
                    <button type="button" className="min-h-11 px-2" disabled={idx === 0} onClick={() => move(idx, -1)}>
                      <span aria-hidden="true">↑</span>
                      <span className="sr-only">Move up: {b.text}</span>
                    </button>
                    <button type="button" className="min-h-11 px-2" disabled={idx === order.length - 1} onClick={() => move(idx, 1)}>
                      <span aria-hidden="true">↓</span>
                      <span className="sr-only">Move down: {b.text}</span>
                    </button>
                  </div>
                  <pre className="flex-1 rounded-xl border p-2 font-mono text-sm" style={{ borderColor: "var(--line)", marginLeft: b.indent * 16 }}>
                    {b.text}
                  </pre>
                  <button type="button" className="min-h-11 rounded-xl border px-3 text-sm" style={{ borderColor: "var(--line)" }} onClick={() => leaveOut(idx)}>
                    Leave out<span className="sr-only">: {b.text}</span>
                  </button>
                </li>
              );
            })}
          </ol>
          {unused.length ? (
            <div className="mt-3">
              <p className="text-sm font-medium">Not in the program</p>
              <ul className="mt-2 grid gap-2">
                {unused.map((id) => {
                  const b = ex.parsons!.blocks.find((x) => x.id === id);
                  if (!b) return null;
                  return (
                    <li key={id} className="flex items-center gap-2">
                      <pre className="flex-1 rounded-xl border p-2 font-mono text-sm opacity-70" style={{ borderColor: "var(--line)" }}>
                        {b.text}
                      </pre>
                      <button type="button" className="min-h-11 rounded-xl border px-3 text-sm" style={{ borderColor: "var(--line)" }} onClick={() => restore(id)}>
                        Put back<span className="sr-only">: {b.text}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : null}
          <pre className="muted mt-2 text-xs" aria-hidden="true">{parsonsPreview}</pre>
        </div>
      )}

      {(ex.kind === "blank" || ex.kind === "fix-bug" || ex.kind === "modify" || ex.kind === "completion") && (
        <div className="grid min-h-[16rem] gap-2" style={{ gridTemplateRows: "1fr auto" }}>
          {runLocked ? <p className="text-warn text-sm">Predict first. Run stays off until you do.</p> : null}
          <Suspense fallback={<p className="muted text-sm">Loading editor…</p>}>
            <CodeEditor value={draft} onChange={onDraft} onRun={runFromKey} fontSize={fontSize} dark={dark} />
          </Suspense>
          {banner ? (
            <p className="text-sm" data-testid="runner-banner" role="status">
              {banner}
            </p>
          ) : null}
          {runnable && runnerKind === "unavailable" ? (
            <button
              type="button"
              className="min-h-11 justify-self-start rounded-xl border px-4 text-sm"
              style={{ borderColor: "var(--line)" }}
              data-testid="retry-python"
              onClick={() => {
                setRunnerKind("loading");
                void runnerAdapter.retry().then((status) => setRunnerKind(status.kind));
              }}
            >
              Try loading Python again
            </button>
          ) : null}
          <label className="grid gap-1 text-sm">
            Queued inputs for input()
            <span className="muted font-normal">Optional prep, one answer per line. Leave blank to type in the Output panel when the program waits.</span>
            <textarea
              className="min-h-16 rounded-xl border p-2 font-mono"
              style={{ borderColor: "var(--line)", background: "var(--bg-elev)" }}
              value={queued}
              onChange={(e) => {
                answersSoFar.current = undefined;
                setQueued(e.target.value);
              }}
            />
          </label>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {(ex.kind === "blank" || ex.kind === "fix-bug" || ex.kind === "modify") && (
          <>
            <button
              type="button"
              className="min-h-11 rounded-xl bg-indigo-600 px-4 text-white disabled:opacity-60"
              data-python-status={runnerKind}
              disabled={running || runLocked || runnerKind !== "ready"}
              onClick={() => void runCode(draft)}
            >
              {runnerKind === "loading" || runnerKind === "idle" ? "Python is loading" : running ? "Running…" : "Run"}
            </button>
            <button
              type="button"
              className="min-h-11 rounded-xl border px-4 disabled:opacity-50"
              style={{ borderColor: "var(--line)" }}
              disabled={!running && !awaitingInput}
              onClick={() => {
                setAwaitingInput(false);
                setInlineInput("");
                void runnerAdapter.cancel();
              }}
            >
              Stop<span className="sr-only"> the program</span>
            </button>
            <button type="button" className="min-h-11 rounded-xl border px-4" style={{ borderColor: "var(--line)" }} onClick={() => onDraft(ex.starterCode ?? "")}>
              Reset
            </button>
          </>
        )}
        <button
          type="button"
          data-testid="submit-exercise"
          className="min-h-11 rounded-xl bg-teal-700 px-4 text-white disabled:opacity-60"
          disabled={running}
          onClick={() => void submit()}
        >
          {running ? "Checking…" : verdict?.passed && onContinue ? continueLabel : "Submit"}
        </button>
        {!verdict?.passed ? (
          <>
            <button
              type="button"
              className="min-h-11 rounded-xl border px-4 disabled:opacity-50"
              style={{ borderColor: "var(--line)" }}
              disabled={hintsShown >= MAX_HINTS || shownAnswer}
              onClick={revealHint}
            >
              Hint {hintsShown}/{MAX_HINTS}
            </button>
            <button
              type="button"
              className="min-h-11 rounded-xl border border-amber-500/60 px-4 disabled:opacity-50"
              disabled={shownAnswer || !canShowAnswer}
              aria-describedby={shownAnswer ? undefined : showMeNoteId}
              onClick={showMe}
            >
              Show me
            </button>
          </>
        ) : null}
      </div>
      {!verdict?.passed && !shownAnswer ? (
        <p id={showMeNoteId} className={canShowAnswer ? "sr-only" : "muted text-sm"}>
          {canShowAnswer
            ? "Show me fills a worked answer and counts as help."
            : hintsShown >= 3
              ? "Show me was already used on this exercise. Your draft is saved. Submit when you are ready."
              : "Show me stays closed until two hints are open. Push pace climbs one step at a time."}
        </p>
      ) : null}

      {hintsShown > 0 && !shownAnswer ? (
        <ol className="grid gap-2 rounded-xl border-l-4 border-indigo-500 bg-indigo-500/10 p-3 text-sm" aria-live="polite">
          {Array.from({ length: hintsShown }, (_, i) => (
            <li key={i} className="pop-in whitespace-pre-wrap">
              <span className="font-semibold">Hint {i + 1}:</span> {ex.hintLadder[i as 0 | 1 | 2]}
            </li>
          ))}
        </ol>
      ) : null}

      {shownAnswer && !verdict?.passed ? (
        <p className="pop-in rounded-xl border-l-4 border-amber-500 bg-amber-500/10 p-3 text-sm" aria-live="polite">
          {isCode
            ? "The answer is in the editor, where you were typing. Read it line by line, then press Submit."
            : "The right answer is filled in. See why it works, then press Submit."}
        </p>
      ) : null}

      {verdict ? (
        <p
          className={`rounded-xl px-3 py-2 text-sm ${
            verdict.tone === "grade" && verdict.passed
              ? "pass-pop bg-teal-700/15 text-teal-900 dark:text-teal-200"
              : verdict.tone === "grade"
                ? "bg-amber-500/15 text-amber-950 dark:text-amber-200"
                : "bg-slate-500/10"
          }`}
          role="status"
          aria-live="polite"
          data-testid="exercise-verdict"
        >
          {verdict.tone === "grade" && verdict.passed ? (
            <span className="pop-in float-right rounded-full bg-amber-400 px-2 py-0.5 text-xs font-bold text-amber-950">
              +{usedHelp >= 3 ? 3 : usedHelp ? 6 : 10} XP
            </span>
          ) : null}
          <span className="font-semibold">
            {verdict.tone === "blocked" ? "Python isn't ready." : verdict.tone === "empty" ? "Nothing to check yet." : verdictHeadline(paceMode, verdict.passed)}
          </span>{" "}
          {verdict.detail}
          {verdict.tone === "grade" && !verdict.passed ? (
            <span className="mt-1 block text-sm opacity-90">{failNudge(paceMode)}</span>
          ) : verdict.tone === "grade" && verdict.passed && onContinue ? (
            <span className="mt-1 block text-sm opacity-90">{passNudge(paceMode, continueLabel)}</span>
          ) : null}
        </p>
      ) : null}

      {ex.kind === "trace" && verdict?.passed && ex.trace?.frames?.length ? (
        <div className="grid gap-2">
          <h4 className="font-medium">Step through the trace</h4>
          <Suspense fallback={null}>
            <TraceView code={ex.trace.code} frames={ex.trace.frames} />
          </Suspense>
        </div>
      ) : null}

      <OutputPanel
        placeholder={runnable}
        result={output}
        liveStdout={liveStdout}
        awaitingInput={awaitingInput}
        inputPrompt={inputPrompt}
        inlineInput={inlineInput}
        onInlineInput={setInlineInput}
        onSendInput={sendInlineInput}
        running={running}
      />
    </div>
  );

  function revealHint() {
    const next = nextHintLevel(paceMode, hintsShown, false);
    if (next === hintsShown) return;
    setHintsShown(next);
    onHintLevel(next);
  }

  function showMe() {
    const current = hintsShown;
    if (!showJustShowMe(paceMode, current)) return;
    const next = nextHintLevel(paceMode, current, true);
    if (next < 3) {
      setHintsShown(next);
      onHintLevel(next);
      return;
    }
    setShownAnswer(true);
    setVerdict(null);
    onHintLevel(3);
    if (isCode) {
      const code = solutionCode(ex, draft);
      if (code !== null) onDraft(code);
      return;
    }
    if (ex.kind === "predict" || ex.kind === "mcq") {
      const id = correctChoiceId(ex);
      if (id) setChoice(id);
    } else if (ex.kind === "parsons" && ex.parsons) {
      setOrder([...ex.parsons.solution]);
      setUnused(ex.parsons.blocks.map((b) => b.id).filter((id) => !ex.parsons!.solution.includes(id)));
    } else if (ex.kind === "trace" && ex.trace) {
      setLocals({ ...ex.trace.finalLocals });
    } else if (ex.kind === "explain") {
      setExplain(explainReveal(ex, ex.hintLadder[3]));
    }
  }

  function move(idx: number, dir: number) {
    setOrder((o) => {
      const n = [...o];
      const j = idx + dir;
      if (j < 0 || j >= n.length) return o;
      const tmp = n[idx]!;
      n[idx] = n[j]!;
      n[j] = tmp;
      return n;
    });
  }

  function leaveOut(idx: number) {
    const id = order[idx];
    if (!id) return;
    setOrder((o) => o.filter((_, i) => i !== idx));
    setUnused((u) => [...u, id]);
  }

  function restore(id: string) {
    setUnused((u) => u.filter((x) => x !== id));
    setOrder((o) => [...o, id]);
  }
}

const MAX_HINTS = 3;

function shuffled(ex: Exercise): string[] {
  if (!ex.parsons) return [];
  return shuffleAvoidingSolution(
    ex.parsons.blocks.map((b) => b.id),
    ex.parsons.solution,
  );
}

function OutputPanel({
  result,
  liveStdout,
  awaitingInput,
  inputPrompt,
  inlineInput,
  onInlineInput,
  onSendInput,
  running,
  placeholder,
}: {
  result: RunResult | null;
  liveStdout: string;
  awaitingInput: boolean;
  inputPrompt: string;
  inlineInput: string;
  onInlineInput: (v: string) => void;
  onSendInput: () => void;
  running: boolean;
  placeholder?: boolean;
}) {
  const stdout = liveStdout || result?.stdout || "";
  if (!result && !awaitingInput && !running && !stdout && !placeholder) return null;
  return (
    <div className="card p-3" aria-live="polite">
      <h4 className="font-medium">Output</h4>
      {stdout ? (
        <pre tabIndex={0} aria-label="Program output" className="mt-1 overflow-auto font-mono text-sm">{stdout}</pre>
      ) : (
        <p className="muted text-sm">
          {running && !awaitingInput ? "Running…" : awaitingInput ? "Waiting for your input…" : placeholder && !result ? "Output appears here after you Run." : "No stdout."}
        </p>
      )}
      {awaitingInput ? (
        <form
          className="mt-3 rounded-xl border border-indigo-500/40 bg-indigo-500/10 p-3"
          onSubmit={(e) => {
            e.preventDefault();
            onSendInput();
          }}
        >
          <p className="text-sm font-medium">The program is waiting for your answer</p>
          <p className="muted mt-1 text-xs">Type a line, then Send or press Enter. This is what input() reads.</p>
          <div className="mt-2 flex flex-wrap items-end gap-2">
            <label className="grid min-w-[12rem] flex-1 gap-1 text-sm">
              <span>{inputPrompt}</span>
              <input
                className="min-h-11 rounded-xl border px-3 font-mono"
                style={{ borderColor: "var(--line)", background: "var(--bg-elev)" }}
                value={inlineInput}
                onChange={(e) => onInlineInput(e.target.value)}
                autoFocus
                placeholder="Type here…"
                data-testid="inline-input"
              />
            </label>
            <button type="submit" className="min-h-11 rounded-xl bg-indigo-600 px-4 text-white" data-testid="inline-input-send">
              Send
            </button>
          </div>
        </form>
      ) : null}
      {result?.blocked ? <p className="mt-2 text-sm">{result.stderr}</p> : null}
      {result?.stderr && !result.blocked ? (
        /traceback/i.test(result.stderr) ? (
          <details className="mt-2">
            <summary>Traceback / details</summary>
            <pre className="overflow-auto font-mono text-sm text-red-700 dark:text-red-300">{result.stderr}</pre>
          </details>
        ) : (
          <p className="mt-2 text-sm text-red-700 dark:text-red-300">{result.stderr}</p>
        )
      ) : null}
      {result?.truncated ? <p className="text-sm">Output truncated after 20,000 characters.</p> : null}
      {result?.tests ? (
        <ul className="mt-2 grid gap-2">
          {result.tests.map((tr) => (
            <li key={tr.id} className="rounded-xl border p-2 text-sm" style={{ borderColor: "var(--line)" }}>
              <strong>{tr.passed ? "Pass" : "Fail"}</strong>
              {tr.stdin !== undefined ? <div>Input: {JSON.stringify(tr.stdin)}</div> : null}
              <div>Expected: {tr.expected}</div>
              <div>Actual: {tr.actual}</div>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
