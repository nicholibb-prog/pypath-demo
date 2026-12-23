import { useEffect, useLayoutEffect } from "react";
import { NavLink, Navigate, Outlet, useLocation } from "react-router-dom";
import { currentRun, levelInfo, localDay, totalXp } from "../learner/habit";
import { applyA11y } from "../lib/a11y";
import { formatHour, nextReminderDelayMs } from "../lib/reminders";
import { applyTheme } from "../lib/theme";
import { Flame } from "./Habit";
import { InstructorOverlay } from "./InstructorOverlay";
import { showRuntimeStatus } from "../lib/runtime-status";
import { useAppState } from "../store/app-store";
import { useInstructor } from "../instructor/useInstructor";
import { useNarrator } from "../voice";

const links = [
  { to: "/today", label: "Today", hint: "Today's mission" },
  { to: "/roadmap", label: "Roadmap", hint: "30-day map" },
  { to: "/practice", label: "Practice", hint: "Drill sticky ideas" },
  { to: "/projects", label: "Projects", hint: "Weekly builds" },
  { to: "/progress", label: "Progress", hint: "Skills and checkpoints" },
  { to: "/reference", label: "Reference", hint: "Concept cards" },
  { to: "/settings", label: "Settings", hint: "Theme and comfort" },
];

export function Layout() {
  const { model, runnerProgress } = useAppState();
  const loc = useLocation();
  const theme = model?.settings.theme ?? "system";
  const { prefs: voicePrefs, setPrefs: setVoicePrefs, status: voiceStatus } = useNarrator();
  const { state: tourState, start: startTour, next, back, skipStep, skipAll } = useInstructor();

  useEffect(() => applyTheme(theme), [theme]);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyTheme(theme);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [theme]);

  const a11y = model?.profile.a11y;
  const reducedMotion = Boolean(model?.settings.reducedMotion || a11y?.reducedMotion);
  useLayoutEffect(() => {
    const prefs = {
      fontScale: a11y?.fontScale ?? 1,
      reducedMotion,
      highContrast: Boolean(a11y?.highContrast),
      screenReaderHints: Boolean(a11y?.screenReaderHints),
    };
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => applyA11y(prefs, mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [a11y?.fontScale, a11y?.highContrast, a11y?.screenReaderHints, reducedMotion]);

  const reminderHour = model?.settings.reminderHour ?? 19;
  const reminderEnabled = Boolean(model?.settings.reminderEnabled);
  useEffect(() => {
    if (!reminderEnabled) return;
    if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
    const id = window.setTimeout(() => {
      new Notification("PyPath", { body: `A short Python session is waiting around ${formatHour(reminderHour)}.` });
    }, nextReminderDelayMs(reminderHour));
    return () => window.clearTimeout(id);
  }, [reminderEnabled, reminderHour]);

  if (!model?.current.onboardingComplete && loc.pathname !== "/onboarding") {
    return <Navigate to="/onboarding" replace />;
  }

  return (
    <div className="min-h-screen">
      <InstructorOverlay
        state={tourState}
        onNext={next}
        onBack={back}
        onSkipStep={skipStep}
        onSkipAll={skipAll}
      />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div className="md:grid md:grid-cols-[16rem_1fr]">
        <aside
          className="hidden border-r md:sticky md:top-0 md:flex md:h-screen md:flex-col md:p-4"
          style={{ borderColor: "var(--line)", background: "var(--bg-elev)" }}
        >
          <p className="text-lg font-semibold tracking-tight">PyPath</p>
          <p className="muted text-sm">30 days. One tutor.</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <button
              type="button"
              data-tour="speak"
              aria-pressed={voicePrefs.enabled}
              title={voicePrefs.enabled ? "Turn spoken narration off" : "Turn spoken narration on"}
              className="min-h-11 rounded-xl border px-3 text-sm"
              style={{ borderColor: "var(--line)" }}
              onClick={() => setVoicePrefs({ enabled: !voicePrefs.enabled })}
            >
              {voicePrefs.enabled ? "Sound on" : "Sound off"}
            </button>
            {voicePrefs.enabled && voiceStatus === "unsupported" ? (
              <p className="w-full text-xs" role="status" style={{ color: "var(--ink-2)" }}>
                This device has no speech voices, so nothing is spoken yet. Choose the natural voice in
                Settings.
              </p>
            ) : null}
            <button
              type="button"
              className="min-h-11 rounded-xl border px-3 text-sm"
              style={{ borderColor: "var(--line)" }}
              onClick={startTour}
            >
              Show me around
            </button>
          </div>
          <nav aria-label="Primary" className="mt-6 flex flex-col gap-1" data-tour="nav">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                title={l.hint}
                className={({ isActive }) =>
                  `rounded-xl px-3 py-2 ${isActive ? "bg-indigo-600 font-semibold text-white" : "hover:bg-black/5 dark:hover:bg-white/5"}`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>
          {model && (
            <p className="mt-auto flex items-center gap-2 text-sm">
              <Flame lit={model.streak.calendar.includes(localDay())} className="h-5 w-5" />
              <span>
                {currentRun(model.streak.calendar)} in a row · Lv {levelInfo(totalXp(model)).level}
              </span>
            </p>
          )}
        </aside>
        <div>
          {a11y?.screenReaderHints ? (
            <p className="mx-auto max-w-3xl px-4 pt-3 text-sm">Screen-reader hints are on.</p>
          ) : null}
          {showRuntimeStatus(runnerProgress, loc.pathname) ? (
            <p className="mx-auto max-w-3xl px-4 pt-3 text-sm" role="status">
              {runnerProgress?.message}
            </p>
          ) : null}
          <Outlet />
        </div>
      </div>
      <nav
        aria-label="Primary mobile"
        className="mobile-tabbar fixed inset-x-0 bottom-0 z-40 flex gap-0.5 overflow-x-auto overscroll-x-contain border-t px-0.5 py-1.5 md:hidden"
        style={{ background: "var(--bg-elev)", borderColor: "var(--line)", WebkitOverflowScrolling: "touch" }}
      >
        {/* Phone widths have no sidebar, so the tour and narration toggle need
            their own entry points here or the feature is unreachable. They go
            first because this bar scrolls horizontally: appended at the end
            they would sit off-screen behind the seven destination links. */}
        <button
          type="button"
          onClick={startTour}
          className="flex min-h-11 min-w-[3.85rem] shrink-0 snap-start items-center justify-center rounded-xl px-1.5 text-center text-xs leading-tight sm:min-w-[4.25rem] sm:px-2"
        >
          Tour
        </button>
        <button
          type="button"
          aria-pressed={voicePrefs.enabled}
          title={voicePrefs.enabled ? "Turn spoken narration off" : "Turn spoken narration on"}
          onClick={() => setVoicePrefs({ enabled: !voicePrefs.enabled })}
          className="flex min-h-11 min-w-[3.85rem] shrink-0 snap-start items-center justify-center rounded-xl px-1.5 text-center text-xs leading-tight sm:min-w-[4.25rem] sm:px-2"
        >
          {voicePrefs.enabled ? "Sound on" : "Sound off"}
        </button>
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            title={l.hint}
            className={({ isActive }) =>
              `flex min-h-11 min-w-[3.85rem] shrink-0 snap-start items-center justify-center rounded-xl px-1.5 text-center text-xs leading-tight sm:min-w-[4.25rem] sm:px-2 ${isActive ? "bg-indigo-600 font-semibold text-white" : ""}`
            }
          >
            {l.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
