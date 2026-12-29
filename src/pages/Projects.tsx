import { Link } from "react-router-dom";
import { DAY_SUMMARIES } from "../content/day-index";
import { pathSnapshot } from "../learner/path";
import { useAppState } from "../store/app-store";

export function ProjectsPage() {
  const { model } = useAppState();
  const snap = model ? pathSnapshot(model) : null;
  const days = DAY_SUMMARIES.filter((d) => d.kind === "project" || d.kind === "capstone" || d.checkpoint === "d30");
  return (
    <main id="main" tabIndex={-1} className="mx-auto max-w-3xl px-4 py-6 pb-24">
      <h1 className="text-3xl font-semibold">Projects</h1>
      <p className="muted mt-2">Three weekly builds plus the capstone. Starter code fades; tests stay honest.</p>
      <ul className="mt-4 grid gap-3">
        {days.map((d) => (
          <li key={d.id} className="card p-4">
            <p className="muted text-sm">Day {d.id} · {d.kind}</p>
            <h2 className="font-medium">{d.title}</h2>
            <p>{d.subtitle}</p>
            <p className="text-sm mt-1">Skills: {d.skills.join(", ")}</p>
            {snap ? (
              <p className="text-sm">
                {snap.completedDayIds.includes(d.id)
                  ? "Complete"
                  : d.id === snap.focusDayId
                    ? "Current"
                    : d.id > snap.unlockedThrough
                      ? "Upcoming"
                      : "Open for practice"}
              </p>
            ) : null}
            <Link className="text-link mt-2 inline-flex min-h-11 items-center" to={`/learn/${d.id}`}>
              Open project<span className="sr-only">, day {d.id}: {d.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
