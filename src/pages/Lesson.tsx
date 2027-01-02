import { Suspense, lazy, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ExerciseHost } from "../components/ExerciseHost";
import type { ExplainBackResult } from "../components/explain-back-feedback";
import { TutorPanel } from "../components/TutorPanel";
import { loadDay, prefetchNeighborDays } from "../content/day-loader";
import type { DayContent, Exercise } from "../interfaces/content";
import type { LessonStepId } from "../interfaces/learner";
import { orderByInterest } from "../lib/interests";
import { lessonStepLabel } from "../lib/labels";
import { prefersDark } from "../lib/theme";
import type { TutorMessage } from "../interfaces/tutor";
import { exerciseCompletedOnDay, requiredCheckpointExercises, withCheckpointOnComplete } from "../learner/checkpoint";
import { markPracticed } from "../learner/model";
import {
  activateDay,
  clampHintLevel,
  clampTryIndex,
  completeDay,
  furtherStep,
  isAheadOfPath,
  isPathDayId,
  lessonForDay,
  pathSnapshot,
  withLessonResume,
} from "../learner/path";
import { applyReview, emptyConcept } from "../learner/scheduler";
import { lessonWarmup } from "../learner/warmup-mix";
import {
  coreTryExercises,
  levelUpExercises,
  levelUpOpenByDefault,
} from "../learner/pace";
import { PROJECT_TIMEOUT_MS } from "../runner/constants";
import { runnerAdapter } from "../runner/pyodide-adapter";
import { patchModel, setRunnerProgress, useAppState } from "../store/app-store";
import { withTutor } from "../tutor/lazy";
import { plainCode } from "../lib/plain-code";

const A11yDialog = lazy(() => import("../components/A11yDialog").then((m) => ({ default: m.A11yDialog })));
const TraceView = lazy(() => import("../components/TraceView").then((m) => ({ default: m.TraceView })));
const ExplainBack = lazy(() => import("../components/ExplainBack"));
const DayDone = lazy(() => import("../components/DayDone"));

const STEPS: LessonStepId[] = ["warmup", "learn", "see", "try", "make", "recap", "done"];

const TUTOR_KINDS = new Set<TutorMessage["kind"]>([
  "nudge",
  "clue",
  "partial",
  "explain",
  "praise",
  "question",
  "stuck",
  "status",
]);

function restoredTutorKind(kind: string | undefined): TutorMessage["kind"] {
  return kind && TUTOR_KINDS.has(kind as TutorMessage["kind"]) ? (kind as TutorMessage["kind"]) : "explain";
}

function tutorMessagesFromLog(log: { at: string; text: string; kind?: string }[]): TutorMessage[] {
  return log.slice(-20).map((entry, index) => ({
    id: `resume-${index}-${entry.at}`,
    at: entry.at,
    kind: restoredTutorKind(entry.kind),
    text: entry.text,
  }));
}

export function LessonPage() {
  const { dayId = "1" } = useParams();
  const id = Number(dayId);
  const { model } = useAppState();
  const nav = useNavigate();
  const [day, setDay] = useState<DayContent | null>(null);
  const [drills, setDrills] = useState<Exercise[]>([]);
  const [dayError, setDayError] = useState(false);
  const [tutorOpen, setTutorOpen] = useState(false);
  const [messages, setMessages] = useState<TutorMessage[]>([]);
  const [lastAttempt, setLastAttempt] = useState<{
    exerciseId: string;
    misconceptionIds: string[];
    fails: number;
    code?: string;
    stderr?: string;
    answer?: unknown;
    sameMistakeCount?: number;
  } | null>(null);
  const [hint, setHint] = useState<0 | 1 | 2 | 3>(0);
  // Which exercise that hint level is for. A sibling must not start with its hints already used up.
  const [hintFor, setHintFor] = useState<string | undefined>();
  const [tryIndex, setTryIndex] = useState(0);
  const [stepAnnounce, setStepAnnounce] = useState("");
  const shellRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const tutorBtnRef = useRef<HTMLButtonElement>(null);
  const hasCompletedADay = (model?.history ?? []).some((e) => e.type === "day-complete");
  const completedADay = useRef(hasCompletedADay);
  completedADay.current = hasCompletedADay;
  const seenStep = useRef<string | null>(null);
  const restoredDay = useRef<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    setDay(null);
    setDayError(false);
    if (!isPathDayId(id)) {
      setDayError(true);
      return;
    }
    // Drills only join the warmup once a day is finished, so a first lesson does not fetch them.
    const reviewing = completedADay.current ? import("../content/drills").then(({ DRILLS }) => DRILLS) : [];
    void Promise.all([loadDay(id), reviewing]).then(([d, review]) => {
      if (cancelled) return;
      setDrills(review);
      if (!d) setDayError(true);
      else {
        setDay(d);
        prefetchNeighborDays(id);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const lesson = model?.current.lesson?.dayId === id ? model.current.lesson : undefined;
  const explainBackSaved = lesson?.answers["explain-back"] as { passed?: boolean; at?: string } | undefined;
  const rawStep = lesson?.step ?? "warmup";
  const dark = prefersDark(model?.settings.theme);

  useEffect(() => {
    void runnerAdapter.init((p) => setRunnerProgress({ fraction: p.fraction, message: p.message }));
  }, []);

  useEffect(() => {
    const slot = model && isPathDayId(id) ? lessonForDay(model, id) : undefined;
    const log = tutorMessagesFromLog(slot?.tutorLog ?? []);
    if (restoredDay.current !== id) {
      if (!model) return;
      restoredDay.current = id;
      setTryIndex(clampTryIndex(slot?.tryIndex));
      setHint(clampHintLevel(slot?.hintLevel));
      setHintFor(typeof slot?.answers.hintFor === "string" ? slot.answers.hintFor : undefined);
      setMessages(log);
      setTutorOpen(false);
      return;
    }
    setMessages((existing) => (existing.length > 0 || log.length === 0 ? existing : log));
  }, [id, model]);

  useEffect(() => {
    if (!model || !day || !isPathDayId(id)) return;
    if (model.current.lesson?.dayId === id) return;
    patchModel((m) => activateDay(m, id));
  }, [day, id, model]);

  const warmupItems = useMemo(() => {
    if (!day) return [];
    return lessonWarmup({
      base: day.warmup,
      concepts: model?.concepts ?? {},
      drills,
      hasCompletedADay,
    });
  }, [day, hasCompletedADay, model?.concepts, drills]);
  const warmupItem = warmupItems[0];
  const steps = warmupItems.length ? STEPS : STEPS.filter((s) => s !== "warmup");
  const step = rawStep === "warmup" && !warmupItems.length ? "learn" : rawStep;

  useEffect(() => {
    if (seenStep.current === null) {
      seenStep.current = step;
      return;
    }
    if (seenStep.current !== step) {
      seenStep.current = step;
      setStepAnnounce(`${lessonStepLabel(step)} step`);
      mainRef.current?.focus();
    }
  }, [step]);

  useLayoutEffect(() => {
    const el = shellRef.current;
    if (!el) return;
    if (tutorOpen) el.setAttribute("inert", "");
    else el.removeAttribute("inert");
    return () => el.removeAttribute("inert");
  }, [tutorOpen]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const onChange = () => {
      if (mq.matches) setTutorOpen(false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  const paceMode = model?.settings.paceMode ?? "calm";
  const snap = model ? pathSnapshot(model) : null;
  const ahead = Boolean(snap && isAheadOfPath(snap, id));
  const tryList = day ? coreTryExercises(day, paceMode) : [];
  const safeTryIndex = tryList.length ? Math.min(tryIndex, tryList.length - 1) : 0;
  const levelUpList = day
    ? orderByInterest(levelUpExercises(day, paceMode), model?.profile.interests ?? [])
    : [];
  const tryItem = tryList[safeTryIndex];
  const tryItemPassed = Boolean(day && tryItem && model && exerciseCompletedOnDay(model, id, tryItem.id));
  const canMarkComplete = Boolean(
    day &&
      model &&
      !ahead &&
      requiredCheckpointExercises(day).every((ex) => exerciseCompletedOnDay(model, id, ex.id)),
  );


  const stepExercise: Exercise | undefined = useMemo(() => {
    if (!day) return undefined;
    if (step === "warmup") return warmupItems[Number(lesson?.answers.warmupIndex ?? 0)] ?? warmupItems[0];
    if (step === "see") return day.see.predict;
    if (step === "try") return tryItem;
    if (step === "make") return day.makeItYours;
    if (step === "recap") return day.recap.masteryCheck[0];
    return undefined;
  }, [day, lesson?.answers.warmupIndex, step, tryItem, warmupItems]);

  if (!isPathDayId(id) || dayError) {
    return (
      <main id="main" tabIndex={-1} className="p-6" role="alert">
        <h1 className="text-xl font-semibold">That day is not in this pack</h1>
        <p className="mt-2">Open the roadmap and pick a day from 1 to 30.</p>
      </main>
    );
  }
  if (!day || !model) {
    return (
      <main id="main" ref={mainRef} tabIndex={-1} className="p-6">
        <p role="status">Loading day {id}…</p>
      </main>
    );
  }


  function go(next: LessonStepId) {
    setHint(0);
    patchModel((m) => {
      if (!m.current.lesson || m.current.lesson.dayId !== id) return m;
      const furthestStep = furtherStep(m.current.lesson.furthestStep ?? m.current.lesson.step, next);
      return {
        ...m,
        current: {
          ...m.current,
          lesson: {
            ...m.current.lesson,
            step: next,
            furthestStep,
            hintLevel: 0,
            lastActiveAt: new Date().toISOString(),
          },
        },
      };
    });
  }

  function rememberTry(nextIndex: number) {
    const stored = clampTryIndex(nextIndex);
    setTryIndex(stored);
    setHint(0);
    patchModel((m) => withLessonResume(m, id, { tryIndex: stored, hintLevel: 0 }));
  }

  function hintLevelOf(exerciseId: string | undefined): 0 | 1 | 2 | 3 {
    return exerciseId !== undefined && exerciseId === hintFor ? hint : 0;
  }

  function rememberHint(exerciseId: string, level: 0 | 1 | 2 | 3) {
    setHint(level);
    setHintFor(exerciseId);
    patchModel((m) => {
      const open = m.current.lesson;
      if (open?.dayId !== id) return m;
      const lesson = { ...open, answers: { ...open.answers, hintFor: exerciseId } };
      return withLessonResume({ ...m, current: { ...m.current, lesson } }, id, { hintLevel: level });
    });
  }

  function record(
    ex: Exercise,
    r: {
      passed: boolean;
      misconceptionIds: string[];
      fromScratch: boolean;
      hintLevel: number;
      detail: string;
      fails: number;
      code?: string;
      stderr?: string;
      answer?: unknown;
      sameMistakeCount?: number;
    },
  ) {
    if (r.passed) {
      setLastAttempt(null);
    } else {
      setLastAttempt({
        exerciseId: ex.id,
        misconceptionIds: r.misconceptionIds,
        fails: r.fails,
        code: r.code,
        stderr: r.stderr,
        answer: r.answer,
        sameMistakeCount: r.sameMistakeCount,
      });
    }
    patchModel((m) => {
      let next = { ...m, concepts: { ...m.concepts } };
      for (const cid of ex.conceptIds) {
        const prev = next.concepts[cid] ?? emptyConcept(cid);
        next.concepts[cid] = applyReview(prev, {
          correct: r.passed,
          hintLevel: r.hintLevel,
          fromScratch: r.fromScratch,
          isTransfer: Boolean(ex.isTransfer),
          misconceptionIds: r.misconceptionIds,
        });
      }
      const lessonNow = next.current.lesson;
      if (lessonNow) {
        const completed = r.passed && !lessonNow.completedExerciseIds.includes(ex.id)
          ? [...lessonNow.completedExerciseIds, ex.id]
          : lessonNow.completedExerciseIds;
        next = {
          ...next,
          current: { ...next.current, lesson: { ...lessonNow, completedExerciseIds: completed } },
          history: [
            ...next.history,
            {
              at: new Date().toISOString(),
              type: "submit",
              dayId: id,
              conceptId: ex.conceptIds[0],
              exerciseId: ex.id,
              correct: r.passed,
              fromScratch: r.fromScratch,
              misconceptionIds: r.misconceptionIds,
              hintLevel: r.hintLevel,
              detail: r.detail,
            },
          ],
        };
        if (r.passed && r.fromScratch) {
          next.wins = [...next.wins, { at: new Date().toISOString(), text: r.detail }];
        }
      }
      return markPracticed(next);
    });
  }

  /** "I'm stuck" uses the real attempt and real elapsed time, not a canned 4 minutes. */
  function askWhenStuck(exerciseId?: string): void {
    // The panel only exists inside a loaded day; the fallback keeps the type honest.
    const conceptId = day?.conceptIds[0] ?? "";
    const current =
      lastAttempt && (exerciseId === undefined || lastAttempt.exerciseId === exerciseId)
        ? lastAttempt
        : null;
    const startedAt = lesson ? Date.parse(lesson.startedAt) : NaN;
    const minutesOnStep = Number.isFinite(startedAt)
      ? Math.min(180, Math.max(0, (Date.now() - startedAt) / 60000))
      : 0;
    const ex = stepExercise && stepExercise.id === exerciseId ? stepExercise : undefined;
    const codeKind =
      ex?.kind === "blank" || ex?.kind === "fix-bug" || ex?.kind === "modify" || ex?.kind === "completion";
    const code = codeKind ? (lesson?.drafts[`${id}:${ex?.id}`] ?? ex?.starterCode ?? "") : current?.code;
    withTutor(({ tutorProvider }) => pushTutor(tutorProvider.nextPrompt({
      dayId: id,
      conceptId,
      exerciseId,
      step,
      hintLevel: hintLevelOf(exerciseId),
      minutesOnStep,
      failedRuns: current?.fails ?? 0,
      misconceptionIds: current?.misconceptionIds ?? [],
      escalate: true,
      code,
      stderr: current?.stderr,
      answer: current?.answer,
      sameMistakeCount: current?.sameMistakeCount,
    })));
  }

  function askTutor(utterance: string) {
    const ex = stepExercise;
    const codeKind =
      ex?.kind === "blank" || ex?.kind === "fix-bug" || ex?.kind === "modify" || ex?.kind === "completion";
    const code = codeKind ? (lesson?.drafts[`${id}:${ex?.id}`] ?? ex?.starterCode ?? "") : lastAttempt?.code;
    withTutor(({ tutorProvider }) => pushTutor(
      tutorProvider.reply(utterance, {
        dayId: id,
        conceptId: ex?.conceptIds[0] ?? day?.conceptIds[0] ?? "",
        exerciseId: ex?.id,
        step,
        hintLevel: hintLevelOf(ex?.id),
        minutesOnStep: 0,
        failedRuns: lastAttempt?.fails ?? 0,
        misconceptionIds: lastAttempt?.misconceptionIds,
        code,
        stderr: lastAttempt?.stderr,
        answer: lastAttempt?.answer,
        sameMistakeCount: lastAttempt?.sameMistakeCount,
      }),
    ));
  }

  function recordExplainBack(r: ExplainBackResult): void {
    if (!day) return;
    patchModel((m) => {
      let next = { ...m, concepts: { ...m.concepts } };
      for (const cid of day.conceptIds) {
        const prev = next.concepts[cid] ?? emptyConcept(cid);
        next.concepts[cid] = applyReview(prev, {
          correct: r.passed,
          hintLevel: 0,
          fromScratch: true,
          isTransfer: true,
        });
      }
      const at = new Date().toISOString();
      next = {
        ...next,
        history: [
          ...next.history,
          {
            at,
            type: "explain-back",
            dayId: id,
            conceptId: day.conceptIds[0],
            correct: r.passed,
            fromScratch: true,
            detail: r.detail,
          },
        ],
        wins: r.passed
          ? [...next.wins, { at, text: `Explained Day ${id} in your own words.` }]
          : next.wins,
      };
      const current = next.current.lesson;
      if (current) {
        next = {
          ...next,
          current: {
            ...next.current,
            lesson: {
              ...current,
              answers: { ...current.answers, "explain-back": { passed: r.passed, at } },
            },
          },
        };
      }
      return markPracticed(next);
    });
  }

  function pushTutor(msg: TutorMessage) {
    setMessages((ms) => [...ms.slice(-20), msg]);
    patchModel((m) => {
      if (!m.current.lesson) return m;
      return {
        ...m,
        current: {
          ...m.current,
          lesson: {
            ...m.current.lesson,
            tutorLog: [...m.current.lesson.tutorLog, { at: msg.at, role: "tutor" as const, text: msg.text, kind: msg.kind }].slice(-40),
          },
        },
      };
    });
  }

  function draftKey(ex: Exercise) {
    return `${id}:${ex.id}`;
  }

  const fontSize = model.settings.codeFontSize;

  return (
    <>
    <div ref={shellRef} className="pb-24 md:pb-0">
      <header className="border-b px-3 py-3 sm:px-4" style={{ borderColor: "var(--line)" }}>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="muted text-sm">Day {day.id} · Learn → See → Try → Recap</p>
            <h1 className="text-lg font-semibold leading-snug sm:text-xl">{day.title}</h1>
          </div>
          <button
            ref={tutorBtnRef}
            type="button"
            className="min-h-11 shrink-0 rounded-xl border px-3 md:hidden"
            style={{ borderColor: "var(--line)" }}
            aria-haspopup="dialog"
            aria-expanded={tutorOpen}
            onClick={() => setTutorOpen(true)}
          >
            Tutor
          </button>
        </div>
        <ol className="-mx-3 mt-2 flex gap-1 overflow-x-auto px-3 pb-1 text-sm sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0" aria-label="Lesson steps">
          {steps.filter((s) => s !== "done").map((s, i) => {
            const past = i < steps.indexOf(step);
            return (
              <li key={s} className="shrink-0">
                <button
                  type="button"
                  className={`min-h-11 rounded-xl px-2.5 transition-colors sm:px-3 ${
                    s === step ? "bg-indigo-600 text-white" : past ? "text-ok border border-emerald-600/70" : "border"
                  }`}
                  style={s === step || past ? undefined : { borderColor: "var(--line)" }}
                  aria-current={s === step ? "step" : undefined}
                  onClick={() => go(s)}
                >
                  {past ? "✓ " : ""}
                  {lessonStepLabel(s)}
                </button>
              </li>
            );
          })}
        </ol>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-indigo-500/15" aria-hidden>
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-500"
            style={{ width: `${(Math.max(0, steps.indexOf(step)) / (steps.length - 1)) * 100}%` }}
          />
        </div>
      </header>

      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_20rem]">
        <main id="main" ref={mainRef} tabIndex={-1} className="min-w-0 p-4">
          <p className="sr-only" aria-live="polite">{stepAnnounce}</p>
          {messages.length ? (
            // The tutor log below announces this. A second live region would read it twice.
            <p className="mb-4 rounded-xl bg-indigo-600/10 p-3 text-sm">
              {plainCode(messages[messages.length - 1]!.text)}
            </p>
          ) : null}
          {step === "learn" && (
            <article className="prose-p:leading-relaxed grid max-w-3xl gap-4">
              <p className="text-lg font-medium">{day.learn.bigIdea}</p>
              <p>{day.learn.plainEnglish}</p>
              <div className="card p-4">
                <p className="font-medium">Analogy</p>
                <p>{day.learn.analogy.setup}</p>
                <p className="mt-2">{day.learn.analogy.mapping}</p>
              </div>
              <p>{day.learn.whyItMatters}</p>
              <div className="card p-4">
                <h2 className="font-semibold">{day.learn.workedExample.title}</h2>
                <ul className="mt-2 list-disc pl-5 text-sm">
                  {day.learn.workedExample.subgoals.map((g) => (
                    <li key={g.label}>
                      Lines {g.lineStart}–{g.lineEnd}: {g.label}
                    </li>
                  ))}
                </ul>
                <Suspense fallback={<p className="muted text-sm">Loading the example…</p>}>
                <TraceView
                  code={day.learn.workedExample.code}
                  frames={
                    day.learn.workedExample.precomputedTrace ?? [
                      { line: 1, locals: {}, stdout: day.learn.workedExample.precomputedOutput ?? "" },
                    ]
                  }
                />
                </Suspense>
              </div>
              <button type="button" className="min-h-11 max-w-xs rounded-xl bg-indigo-600 px-4 text-white" onClick={() => go("see")}>
                Continue to See
              </button>
            </article>
          )}

          {step === "warmup" && warmupItem && (
            <Warmup
              items={warmupItems}
              index={Number(lesson?.answers.warmupIndex ?? 0)}
              onIndex={(n) =>
                patchModel((m) =>
                  m.current.lesson
                    ? { ...m, current: { ...m.current, lesson: { ...m.current.lesson, answers: { ...m.current.lesson.answers, warmupIndex: n } } } }
                    : m,
                )
              }
              onDone={() => go("learn")}
              render={(ex) =>
                host(
                  ex,
                  false,
                  () => {
                    const i = Number(lesson?.answers.warmupIndex ?? 0);
                    if (i < warmupItems.length - 1) {
                      patchModel((m) =>
                        m.current.lesson
                          ? {
                              ...m,
                              current: {
                                ...m.current,
                                lesson: { ...m.current.lesson, answers: { ...m.current.lesson.answers, warmupIndex: i + 1 } },
                              },
                            }
                          : m,
                      );
                    } else {
                      go("learn");
                    }
                  },
                  Number(lesson?.answers.warmupIndex ?? 0) < warmupItems.length - 1 ? "Next warmup" : "Teach me today's idea",
                )
              }
            />
          )}

          {step === "see" && (
            <div className="grid gap-4">
              <p>Predict what the example does. Run stays locked until you choose.</p>
              {host(day.see.predict, true)}
              {day.see.investigate.map((ex) => (
                <div key={ex.id}>{host(ex, false)}</div>
              ))}
              <button type="button" className="min-h-11 max-w-xs rounded-xl bg-indigo-600 px-4 text-white" onClick={() => go("try")}>
                Continue to Try
              </button>
            </div>
          )}

          {step === "try" && tryItem && (
            <div className="grid gap-4">
              <p>
                Challenge {safeTryIndex + 1} of {tryList.length}
              </p>
              {host(
                tryItem,
                false,
                () => {
                  if (safeTryIndex < tryList.length - 1) rememberTry(safeTryIndex + 1);
                  else go("make");
                },
                safeTryIndex < tryList.length - 1 ? "Next challenge" : "Make it yours",
              )}
              <div className="flex gap-2">
                <button type="button" className="min-h-11 rounded-xl border px-4" disabled={safeTryIndex === 0} onClick={() => rememberTry(safeTryIndex - 1)}>
                  Previous challenge
                </button>
                <button
                  type="button"
                  className="min-h-11 rounded-xl bg-indigo-600 px-4 text-white disabled:opacity-50"
                  disabled={!tryItemPassed}
                  onClick={() => {
                    if (!tryItemPassed) return;
                    if (safeTryIndex < tryList.length - 1) rememberTry(safeTryIndex + 1);
                    else go("make");
                  }}
                >
                  {safeTryIndex < tryList.length - 1 ? "Next challenge" : "Make it yours"}
                </button>
              </div>
            </div>
          )}

          {step === "make" && (
            <div>
              {host(day.makeItYours, false, () => go("recap"), "Recap")}
              <button type="button" className="mt-4 min-h-11 rounded-xl bg-indigo-600 px-4 text-white" onClick={() => go("recap")}>
                Recap
              </button>
            </div>
          )}

          {step === "recap" && (
            <div className="grid gap-4">
              <ul className="list-disc pl-5">
                {day.recap.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
              <Suspense fallback={null}>
                <ExplainBack
                  prompt={day.recap.explainBack.prompt}
                  ideas={day.recap.explainBack.keyIdeas}
                  saved={explainBackSaved}
                  onGraded={recordExplainBack}
                />
              </Suspense>
              {day.recap.masteryCheck.map((ex) => (
                <div key={ex.id}>{host(ex, false)}</div>
              ))}
              {levelUpList.length ? (
                <details open={levelUpOpenByDefault(paceMode)}>
                  <summary>
                    {paceMode === "push" ? "Level Up (recommended stretch)" : "Level Up (optional stretch)"}
                  </summary>
                  {paceMode === "calm" && tryList.length < (day.try?.length ?? 0) ? (
                    <p className="muted mt-2 text-sm">
                      Calm mode moved transfer challenges here so the core path stays finishable. Same pass bars.
                    </p>
                  ) : null}
                  {levelUpList.map((ex) => (
                    <div key={ex.id} className="mt-3">
                      {host(ex, false)}
                    </div>
                  ))}
                </details>
              ) : null}
              <button
                type="button"
                className="min-h-11 max-w-xs rounded-xl bg-indigo-600 px-4 text-white disabled:opacity-50"
                disabled={!canMarkComplete}
                aria-describedby={canMarkComplete ? undefined : "complete-help"}
                onClick={() => {
                  if (!canMarkComplete) return;
                  const at = new Date();
                  patchModel((m) => {
                    const finished = completeDay(m, id, at);
                    if (finished === m) return m;
                    return withCheckpointOnComplete(finished, day, at);
                  });
                  go("done");
                }}
              >
                Mark day complete
              </button>
              {ahead ? (
                <p id="complete-help" className="muted text-sm">
                  This day is ahead of your path. Finish Day {snap?.focusDayId ?? 1} on Today before it counts.
                  You can still practice everything on this page.
                </p>
              ) : !canMarkComplete ? (
                <p id="complete-help" className="muted text-sm">
                  Pass today's core challenges before marking the day complete. Stretch items stay optional.
                </p>
              ) : null}
            </div>
          )}

          {step === "done" && (
            <div className="grid gap-4">
              <Suspense fallback={null}>
                <DayDone model={model} nextDayId={snap && !snap.pathComplete && id + 1 === snap.focusDayId ? id + 1 : undefined} />
              </Suspense>
              <div className="flex flex-wrap gap-2">
                <Link className="min-h-11 rounded-xl bg-indigo-600 px-4 py-2 text-white" to="/today">
                  Today
                </Link>
                <Link className="min-h-11 rounded-xl border px-4 py-2" style={{ borderColor: "var(--line)" }} to="/progress">
                  Progress
                </Link>
                {id < 30 ? (
                  <button type="button" className="min-h-11 rounded-xl border px-4" onClick={() => nav(`/learn/${id + 1}`)}>
                    Next day
                  </button>
                ) : null}
              </div>
            </div>
          )}
        </main>

        <div className="border-t lg:border-l lg:border-t-0" style={{ borderColor: "var(--line)" }}>
          <TutorPanel
            messages={messages}
            onStuck={() => askWhenStuck(stepExercise?.id)}
            onAsk={askTutor}
            onSimpler={() => pushTutor({ id: "s", at: new Date().toISOString(), kind: "explain", text: day.tutor.simpler })}
            onExample={() =>
              pushTutor({
                id: "e",
                at: new Date().toISOString(),
                kind: "explain",
                text: `${day.tutor.anotherExample.title}\n\n${day.tutor.anotherExample.code}\n\n${day.tutor.anotherExample.whyItMatters}`,
              })
            }
            onReview={() => pushTutor({ id: "r", at: new Date().toISOString(), kind: "question", text: day.tutor.reviewYesterday })}
            onExplainBack={() =>
              pushTutor({ id: "eb", at: new Date().toISOString(), kind: "question", text: day.recap.explainBack.prompt })
            }
          />
        </div>
      </div>
    </div>

      {tutorOpen ? (
        <Suspense fallback={null}>
        <A11yDialog
          label="Tutor"
          onClose={() => setTutorOpen(false)}
          restoreFocus={tutorBtnRef}
          className="fixed inset-0 z-50 bg-black/40 p-3 md:hidden"
        >
          <div className="card flex h-full flex-col overflow-auto overscroll-contain">
            <button type="button" className="m-2 min-h-11 self-end px-3" onClick={() => setTutorOpen(false)}>
              Close
            </button>
            <TutorPanel
              messages={messages}
              onStuck={() => askWhenStuck(stepExercise?.id)}
              onAsk={askTutor}
              onSimpler={() => pushTutor({ id: "s", at: new Date().toISOString(), kind: "explain", text: day.tutor.simpler })}
              onExample={() =>
                pushTutor({
                  id: "e",
                  at: new Date().toISOString(),
                  kind: "explain",
                  text: day.tutor.anotherExample.code,
                })
              }
              onReview={() => pushTutor({ id: "r", at: new Date().toISOString(), kind: "question", text: day.tutor.reviewYesterday })}
              onExplainBack={() =>
                pushTutor({ id: "eb", at: new Date().toISOString(), kind: "question", text: day.recap.explainBack.prompt })
              }
            />
          </div>
        </A11yDialog>
        </Suspense>
      ) : null}
    </>
  );

  function host(ex: Exercise, requirePredict: boolean, onContinue?: () => void, continueLabel?: string) {
    const draft = lesson?.drafts[draftKey(ex)] ?? ex.starterCode ?? "";
    return (
      <ExerciseHost
        key={ex.id}
        exercise={ex}
        draft={draft}
        onDraft={(v) =>
          patchModel((m) =>
            m.current.lesson
              ? { ...m, current: { ...m.current, lesson: { ...m.current.lesson, drafts: { ...m.current.lesson.drafts, [draftKey(ex)]: v } } } }
              : m,
          )
        }
        dark={dark}
        fontSize={fontSize}
        hintLevel={hintLevelOf(ex.id)}
        onHintLevel={(level) => rememberHint(ex.id, level)}
        onTutor={pushTutor}
        requirePredict={requirePredict}
        predicted={lesson?.predictedExampleIds.includes(ex.id)}
        onPredict={() =>
          patchModel((m) =>
            m.current.lesson
              ? {
                  ...m,
                  current: {
                    ...m.current,
                    lesson: {
                      ...m.current.lesson,
                      predictedExampleIds: [...new Set([...m.current.lesson.predictedExampleIds, ex.id])],
                    },
                  },
                }
              : m,
          )
        }
        onResult={(r) => record(ex, r)}
        onContinue={onContinue}
        continueLabel={continueLabel}
        paceMode={paceMode}
        timeoutMs={day?.kind === "lesson" ? undefined : PROJECT_TIMEOUT_MS}
      />
    );
  }
}

function Warmup({
  items,
  index,
  render,
}: {
  items: Exercise[];
  index: number;
  onIndex: (n: number) => void;
  onDone: () => void;
  render: (ex: Exercise) => ReactNode;
}) {
  const ex = items[index]!;
  return (
    <div>
      <p className="muted text-sm">
        Warm-up {index + 1}/{items.length}
      </p>
      {render(ex)}
    </div>
  );
}
