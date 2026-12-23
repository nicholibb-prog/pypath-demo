import { useId } from "react";
import type { LearnerModel } from "../interfaces/learner";
import { DAILY_GOAL_XP, currentRun, lastWeek, levelInfo, localDay, totalXp, xpToday } from "../learner/habit";

export function Flame({ lit, className = "h-6 w-6" }: { lit: boolean; className?: string }) {
  const gid = `flame-${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="0 0 24 24" className={`${className} ${lit ? "flame-lit" : ""}`} aria-hidden>
      <path
        d="M12 2c1 3.5 5 6 5 11a5 5 0 0 1-10 0c0-2.2 1-3.8 2.2-5 .2 1.6 1 2.7 2.3 3.2C11 8.6 11.3 5.2 12 2Z"
        fill={lit ? `url(#${gid})` : "currentColor"}
        opacity={lit ? 1 : 0.25}
      />
      <defs>
        <linearGradient id={gid} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#f97316" />
          <stop offset="1" stopColor="#facc15" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function HabitCard({ model }: { model: LearnerModel }) {
  const run = currentRun(model.streak.calendar);
  const doneToday = model.streak.calendar.includes(localDay());
  const today = xpToday(model);
  const goal = Math.min(100, Math.round((today / DAILY_GOAL_XP) * 100));
  const lv = levelInfo(totalXp(model));

  return (
    <section className="card mt-4 grid gap-4 p-4 sm:grid-cols-[auto_1fr]" aria-label="Your daily habit">
      <div className="flex items-center gap-3">
        <Flame lit={doneToday && run > 0} className="h-12 w-12" />
        <div>
          <p className="text-2xl font-bold leading-none">
            {run} <span className="text-base font-medium">day{run === 1 ? "" : "s"} in a row</span>
          </p>
          <p className="muted mt-1 text-sm">
            {doneToday ? "Lit for today." : run > 0 ? "One challenge today keeps it going." : "Solve one challenge to light it."}
          </p>
        </div>
      </div>

      <div className="grid gap-3">
        <ol className="flex justify-between gap-1" aria-label="Last 7 days">
          {lastWeek(model.streak.calendar).map((d, i) => (
            <li key={d.day} className="flex flex-col items-center gap-1 text-xs" title={d.day}>
              <span
                className={`grid h-7 w-7 place-items-center rounded-full ${
                  d.done ? "bg-gradient-to-br from-orange-400 to-amber-300 text-white" : "border"
                } ${i === 6 ? "ring-2 ring-indigo-500/50" : ""}`}
                style={d.done ? undefined : { borderColor: "var(--line)" }}
                aria-hidden="true"
              >
                {d.done ? "✓" : ""}
              </span>
              <span className="muted">
                {d.label}
                <span className="sr-only">{d.done ? ", practiced" : ", not yet"}</span>
              </span>
            </li>
          ))}
        </ol>
        <Bar label={`Daily goal ${Math.min(today, DAILY_GOAL_XP)}/${DAILY_GOAL_XP} XP`} pct={goal} done={goal >= 100} />
        <Bar label={`Level ${lv.level} · ${lv.title} · ${lv.into}/${lv.need} XP`} pct={(lv.into / lv.need) * 100} />
      </div>
    </section>
  );
}

function Bar({ label, pct, done }: { label: string; pct: number; done?: boolean }) {
  const labelId = useId();
  const value = Math.max(0, Math.min(100, Math.round(pct)));
  return (
    <div>
      <p id={labelId} className="mb-1 flex justify-between text-xs">
        <span>{label}</span>
        {done ? <span className="font-semibold text-ok">Goal met</span> : null}
      </p>
      <div
        className="h-2 overflow-hidden rounded-full bg-indigo-500/15"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        aria-labelledby={labelId}
      >
        <div
          className={`h-full rounded-full transition-all duration-700 ${done ? "bg-emerald-500" : "bg-gradient-to-r from-indigo-500 to-fuchsia-500"}`}
          style={{ width: `${Math.max(3, value)}%` }}
        />
      </div>
    </div>
  );
}

const CONFETTI = ["#6366f1", "#f97316", "#10b981", "#eab308", "#ec4899"];

export function Celebration({ model, tomorrow }: { model: LearnerModel; tomorrow?: { id: number; title: string; subtitle: string } }) {
  const run = currentRun(model.streak.calendar);
  const lv = levelInfo(totalXp(model));
  return (
    <div className="card relative overflow-hidden p-6">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-0" aria-hidden>
        {Array.from({ length: 24 }, (_, i) => (
          <span
            key={i}
            className="confetti"
            style={{
              left: `${(i * 37) % 100}%`,
              background: CONFETTI[i % CONFETTI.length],
              animationDelay: `${(i % 8) * 0.08}s`,
            }}
          />
        ))}
      </div>
      <div className="pop-in flex items-center gap-3">
        <Flame lit className="h-12 w-12" />
        <div>
          <p className="text-warn text-sm font-semibold uppercase tracking-wide">Day done</p>
          <p className="text-xl font-bold">
            {run} day{run === 1 ? "" : "s"} in a row · +{xpToday(model)} XP today
          </p>
        </div>
      </div>
      <p className="mt-3 text-sm">
        Level {lv.level} {lv.title}: {lv.need - lv.into} XP to the next level.
      </p>
      {tomorrow ? (
        <div className="mt-4 rounded-xl border-l-4 border-fuchsia-500 bg-fuchsia-500/10 p-3">
          <p className="text-xs font-semibold uppercase tracking-wide">Next day unlocked</p>
          <p className="font-semibold">
            Day {tomorrow.id}: {tomorrow.title}
          </p>
          <p className="muted text-sm">{tomorrow.subtitle}</p>
        </div>
      ) : null}
    </div>
  );
}
