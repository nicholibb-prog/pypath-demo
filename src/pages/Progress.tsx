import { Link } from "react-router-dom";
import { DAY_SUMMARIES } from "../content/day-index";
import { checkpointMeta, conceptLabel, masteryLabel } from "../lib/labels";
import { pathSnapshot, remainingPracticeDays } from "../learner/path";
import { useAppState } from "../store/app-store";

const CHECKPOINT_ORDER = ["d7", "d14", "d21", "d30"] as const;

export function ProgressPage() {
  const { model } = useAppState();
  const days = DAY_SUMMARIES;
  if (!model) return null;
  const snap = pathSnapshot(model);
  const dayId = snap.focusDayId;
  const remaining = remainingPracticeDays(snap);
  const pace = model.profile.dailyMinutes;
  const concepts = Object.values(model.concepts);
  const repaired = concepts.flatMap((c) => c.misconceptions).filter((m) => m.repaired);
  const open = concepts.flatMap((c) =>
    c.misconceptions.filter((m) => !m.repaired).map((m) => ({ ...m, conceptId: c.conceptId })),
  );

  return (
    <main id="main" tabIndex={-1} className="mx-auto max-w-4xl px-4 py-6 pb-24">
      <h1 className="text-3xl font-semibold">Progress</h1>
      <p className="muted mt-1">
        Where you are on the path — skills, checkpoints, and wins. Missing a day never erases practiced days.
      </p>

      <section className="card mt-6 grid gap-2 p-4 sm:grid-cols-3">
        <div>
          <p className="muted text-sm">Practiced</p>
          <p className="text-2xl font-semibold">{model.streak.daysPracticed}</p>
          <p className="muted text-xs">days (kept forever)</p>
        </div>
        <div>
          <p className="muted text-sm">On the path</p>
          <p className="text-2xl font-semibold">Day {dayId}</p>
          <p className="muted text-xs">~{remaining} practice day{remaining === 1 ? "" : "s"} to Day 30</p>
        </div>
        <div>
          <p className="muted text-sm">Daily target</p>
          <p className="text-2xl font-semibold">{pace} min</p>
          <p className="muted text-xs">Change this under Daily minutes in Settings.</p>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="font-semibold">Checkpoints</h2>
        <p className="muted text-sm">Days 7, 14, 21, and 30. Review plans appear if you need another pass.</p>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {CHECKPOINT_ORDER.map((k) => {
            const meta = checkpointMeta(k);
            const result = model.checkpoints[k];
            const status = !result
              ? "Not yet"
              : result.passed
                ? "Passed"
                : `Review — ${result.reviewPlan ?? "try again when ready"}`;
            return (
              <li key={k} className="card p-4">
                <p className="muted text-xs uppercase tracking-wide">Day {meta.day}</p>
                <p className="font-medium">{meta.title}</p>
                <p className="muted text-sm">{meta.blurb}</p>
                <p className="mt-2 text-sm">
                  <span className="font-medium">{status}</span>
                </p>
                {result && Object.keys(result.skillBands).length > 0 ? (
                  <ul className="muted mt-2 text-xs">
                    {Object.entries(result.skillBands).map(([skill, band]) => (
                      <li key={skill}>
                        {conceptLabel(skill)}: {masteryLabel(band)}
                      </li>
                    ))}
                  </ul>
                ) : null}
                <Link className="text-link mt-3 inline-flex min-h-11 items-center" to={`/learn/${meta.day}`}>
                  Open Day {meta.day}<span className="sr-only">: {meta.title}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="mt-8">
        <h2 className="font-semibold">Skills map</h2>
        <p className="muted text-sm">Ideas you have touched — not a grade, a memory aid.</p>
        {concepts.length === 0 ? (
          <p className="mt-2">Skills show up here as you practice.</p>
        ) : (
          <ul className="mt-2 grid gap-2 sm:grid-cols-2">
            {concepts.map((c) => (
              <li key={c.conceptId} className="card p-3">
                <p className="font-medium">{conceptLabel(c.conceptId)}</p>
                <p className="text-sm capitalize">{masteryLabel(c.mastery)}</p>
                <p className="muted text-sm">
                  from-scratch {c.evidence.fromScratch} · with hints {c.evidence.withHints} · next{" "}
                  {c.nextReviewAt.slice(0, 10)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-8">
        <h2 className="font-semibold">Sticky ideas</h2>
        <p className="muted text-sm">Open ones still need a clean repair. Repaired ones are wins.</p>
        {open.length === 0 && repaired.length === 0 ? (
          <p className="mt-2">No sticky ideas recorded yet.</p>
        ) : (
          <div className="mt-2 grid gap-4 sm:grid-cols-2">
            <div>
              <h3 className="text-sm font-medium">Still open</h3>
              {open.length === 0 ? (
                <p className="muted text-sm">None — nice.</p>
              ) : (
                <ul className="mt-1 grid gap-1 text-sm">
                  {open.map((m) => (
                    <li key={`${m.conceptId}-${m.id}`}>
                      {conceptLabel(m.id)} <span className="muted">({conceptLabel(m.conceptId)})</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div>
              <h3 className="text-sm font-medium">Repaired</h3>
              {repaired.length === 0 ? (
                <p className="muted text-sm">Repairs will land here.</p>
              ) : (
                <ul className="mt-1 grid gap-1 text-sm">
                  {repaired.map((m) => (
                    <li key={m.id}>{conceptLabel(m.id)}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
        <Link className="text-link mt-3 inline-flex min-h-11 items-center" to="/practice">
          Practice sticky ideas
        </Link>
      </section>

      <section className="mt-8">
        <h2 className="font-semibold">Practice calendar</h2>
        <ol className="mt-2 flex flex-wrap gap-1" aria-label="Practice calendar">
          {model.streak.calendar.length === 0 ? (
            <li className="muted text-sm">Your first practice day will show here.</li>
          ) : (
            model.streak.calendar.slice(-60).map((d) => (
              <li key={d} className="rounded-md bg-teal-700 px-2 py-1 text-xs text-white">
                <span aria-hidden="true">{d.slice(5)}</span>
                <span className="sr-only">{d}</span>
              </li>
            ))
          )}
        </ol>
      </section>

      <section className="mt-8">
        <h2 className="font-semibold">Wins</h2>
        {model.wins.length === 0 ? (
          <p className="mt-2 muted text-sm">Finish a day or repair a sticky idea to collect a win.</p>
        ) : (
          <ul className="mt-2 grid gap-2">
            {model.wins.slice(-12).map((w) => (
              <li key={w.at} className="card p-3">
                {w.text}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-8">
        <h2 className="font-semibold">Quiet milestones</h2>
        <ul className="mt-2 grid gap-1 text-sm">
          {model.streak.daysPracticed >= 1 ? <li>First practice day</li> : <li className="muted">First practice day — soon</li>}
          {model.streak.daysPracticed >= 7 ? (
            <li>Seven days practiced (not a punish-streak)</li>
          ) : (
            <li className="muted">Seven days practiced — {Math.max(0, 7 - model.streak.daysPracticed)} to go</li>
          )}
          {days.filter((d) => d.id < dayId && d.kind === "project").length > 0 ? (
            <li>Shipped a weekly project</li>
          ) : (
            <li className="muted">Weekly project — unlocks on project days</li>
          )}
        </ul>
      </section>
    </main>
  );
}
