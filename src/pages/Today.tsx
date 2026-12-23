import { Link } from "react-router-dom";
import { HabitCard } from "../components/Habit";
import { SkipAhead } from "../components/SkipAhead";
import { PythonLoadStatus } from "../components/PythonLoadStatus";
import { DAY_SUMMARIES, daySummaryById } from "../content/day-index";
import { formatInterests } from "../lib/interests";
import { prefetchDay, prefetchPython } from "../lib/warm-lesson";
import { conceptLabel, masteryLabel, learningPaceLabel, resumeStepPhrase } from "../lib/labels";
import { encouragement } from "../learner/model";
import { lessonForDay, pathSnapshot } from "../learner/path";
import { dueConcepts } from "../learner/scheduler";
import { useAppState } from "../store/app-store";

export function TodayPage() {
  const { model, runnerProgress } = useAppState();
  if (!model) return null;
  const snap = pathSnapshot(model);
  const dayId = snap.focusDayId;
  const day = daySummaryById(dayId) ?? DAY_SUMMARIES[0]!;
  const due = dueConcepts(model.concepts, new Date(), 3);
  const ring = snap.pathComplete ? 100 : Math.round(((dayId - 1) / 30) * 100);
  const lesson = lessonForDay(model, dayId);
  const inProgress = Boolean(lesson && lesson.step !== "done" && !snap.pathComplete);
  const cta = snap.pathComplete ? "Review day 30" : inProgress ? "Continue where you left off" : "Start today's mission";

  return (
    <main id="main" tabIndex={-1} className="mx-auto max-w-3xl px-4 py-6 pb-24 md:pb-8">
      <div data-tour="today-card">
        <p className="muted text-sm">Today · your mission</p>
        <h1 className="text-3xl font-semibold">
          Day {day.id} of 30: {day.title}
        </h1>
        <p className="mt-2">{day.subtitle}</p>
      </div>
      {snap.pathComplete ? (
        <p className="mt-2 text-sm">You finished the 30-day path. Review any day whenever you want.</p>
      ) : null}
      <p className="muted mt-1">
        About {day.estimatedMinutes.core} minutes
        {day.estimatedMinutes.levelUp ? ` (Level Up +${day.estimatedMinutes.levelUp} if you want)` : ""}.{" "}
        Pace: {learningPaceLabel(model.settings.paceMode)} — change in Settings.
      </p>
      {runnerProgress && runnerProgress.fraction < 1 ? (
        <div className="mt-2">
          <PythonLoadStatus message={runnerProgress.message} fraction={runnerProgress.fraction} />
        </div>
      ) : runnerProgress ? (
        <p className="mt-2 text-sm">{runnerProgress.message}</p>
      ) : null}

      <HabitCard model={model} />

      <div className="mt-4 flex items-center gap-4">
        <svg
          viewBox="0 0 36 36"
          className="h-16 w-16 shrink-0"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={30}
          aria-valuenow={day.id}
          aria-label={`Day ${day.id} of 30`}
        >
          <circle cx="18" cy="18" r="16" fill="none" stroke="currentColor" opacity="0.15" strokeWidth="3" />
          <circle
            cx="18"
            cy="18"
            r="16"
            fill="none"
            stroke="#4f46e5"
            strokeWidth="3"
            strokeDasharray={`${ring}, 100`}
            transform="rotate(-90 18 18)"
          />
          <text x="18" y="20.5" textAnchor="middle" fontSize="8" fontWeight="600" fill="currentColor">
            {day.id}/30
          </text>
        </svg>
        <div>
          <p className="font-medium">
            {model.streak.daysPracticed} day{model.streak.daysPracticed === 1 ? "" : "s"} practiced in total
          </p>
          <p className="muted text-sm">Missing a day never takes this number away.</p>
          {inProgress ? (
            <p className="mt-1 text-sm text-indigo-700 dark:text-indigo-300">
              {resumeStepPhrase(lesson!.step, day.title)}
            </p>
          ) : null}
          {model.profile.interests.length > 0 ? (
            <p className="mt-1 text-sm">Curious about {formatInterests(model.profile.interests)}.</p>
          ) : null}
        </div>
      </div>

      <p className="card mt-4 p-4">{encouragement(model)}</p>

      <Link
        className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-indigo-600 px-5 text-white"
        to={`/learn/${day.id}`}
        onMouseEnter={() => prefetchDay(day.id)}
        onFocus={() => {
          prefetchDay(day.id);
          prefetchPython();
        }}
        onPointerDown={() => {
          prefetchDay(day.id);
          prefetchPython();
        }}
      >
        {cta}
      </Link>
      <p className="muted mt-2 text-sm">
        Prefer the map?{" "}
        <Link className="text-link" to="/roadmap">
          Open the 30-day roadmap
        </Link>
        .
      </p>

      <SkipAhead heading="Already finished earlier days?" whenDone="hide" framed />

      <section className="mt-8">
        <h2 className="font-semibold">Optional 3-minute review</h2>
        <p className="muted text-sm">Due topics first. Always here, never a punishment.</p>
        {due.length === 0 ? (
          <p className="mt-2">Nothing is overdue. A tiny warmup still waits inside the lesson.</p>
        ) : (
          <ul className="mt-2 grid gap-2">
            {due.map((c) => {
              const open = c.misconceptions.filter((m) => !m.repaired);
              return (
                <li key={c.conceptId} className="card p-3">
                  <p className="font-medium">{conceptLabel(c.conceptId)}</p>
                  <p className="muted text-sm">
                    {masteryLabel(c.mastery)}
                    {open.length
                      ? ` · ${open.length} sticky idea${open.length === 1 ? "" : "s"} still open`
                      : " · keep it warm"}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
        <Link
          className="mt-3 inline-flex min-h-11 items-center rounded-xl border px-4"
          style={{ borderColor: "var(--line)" }}
          to="/practice"
        >
          Open Practice Lab
        </Link>
      </section>
    </main>
  );
}
