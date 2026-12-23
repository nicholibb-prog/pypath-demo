import { Link } from "react-router-dom";
import { DAY_SUMMARIES } from "../content/day-index";
import { pathSnapshot } from "../learner/path";
import { useAppState } from "../store/app-store";

export function RoadmapPage() {
  const { model } = useAppState();
  const days = DAY_SUMMARIES;
  const snap = model ? pathSnapshot(model) : null;
  return (
    <main id="main" tabIndex={-1} className="mx-auto max-w-4xl px-4 py-6 pb-24">
      <h1 className="text-3xl font-semibold">30-day roadmap</h1>
      <p className="muted mt-2">
        Days ahead of your current day are Locked. Finish that day on Today, or use Skip ahead on Today or Settings if you already finished earlier days. A locked day cannot be marked complete. Completed days stay open for review.
      </p>
      <div className="mt-6 grid gap-6">
        {[1, 2, 3, 4].map((week) => (
          <section key={week}>
            <h2 className="font-semibold">Week {week}</h2>
            <ol className="mt-2 grid gap-2 sm:grid-cols-2">
              {days
                .filter((d) => d.week === week)
                .map((d) => {
                  const done = snap ? snap.completedDayIds.includes(d.id) : false;
                  const here = snap ? d.id === snap.focusDayId && !done : d.id === 1;
                  const locked = snap ? d.id > snap.unlockedThrough : d.id > 1;
                  const focus = snap?.focusDayId ?? 1;
                  return (
                    <li key={d.id} className="card p-4">
                      <p className="text-sm uppercase tracking-wide muted">
                        Day {d.id}
                        {d.checkpoint ? ` · Checkpoint` : ""} {d.kind === "project" ? "· Project" : ""}
                      </p>
                      <h3 className="font-medium">{d.title}</h3>
                      <p className="muted text-sm">{d.skills.join(" · ")}</p>
                      <p className="text-sm">{d.estimatedMinutes.core} min</p>
                      <p className="text-sm">{done ? "Complete" : here ? "Current" : locked ? "Locked" : "Open"}</p>
                      {locked ? (
                        <p className="muted mt-2 text-sm">
                          Locked. Finish Day {focus} on Today before this counts. Skip ahead on Today or Settings to move your path here.
                        </p>
                      ) : (
                        <Link className="text-link mt-2 inline-flex min-h-11 items-center" to={`/learn/${d.id}`}>
                          Open<span className="sr-only"> day {d.id}: {d.title}</span>
                        </Link>
                      )}
                    </li>
                  );
                })}
            </ol>
          </section>
        ))}
      </div>
    </main>
  );
}
