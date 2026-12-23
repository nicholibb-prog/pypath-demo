import { useEffect, useLayoutEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { applyA11y } from "../lib/a11y";
import { INTERESTS } from "../lib/interests";
import { clearOnboardingDraft, loadOnboardingDraft, saveOnboardingDraft } from "../lib/onboarding-draft";
import { learnerStore } from "../learner/store";
import { placementChoice } from "../learner/placement";
import { createLearner } from "../learner/model";
import { applyReview, emptyConcept } from "../learner/scheduler";
import { setModel } from "../store/app-store";
import type { DailyMinutes, LearnerProfile, PaceMode } from "../interfaces/learner";

export const PROBES = [
  {
    id: "p1",
    code: "print(\"Hi\")",
    question: "Have you ever seen code like this? What do you think it prints?",
    options: [
      { id: "a", text: "Hi", concept: "print.basic", ok: true },
      { id: "b", text: "print", concept: "print.basic", ok: false },
      { id: "c", text: "I'm not sure yet", concept: "print.basic", ok: false },
    ],
  },
  {
    id: "p2",
    code: "n = 2\nprint(n + n)",
    question: "What about this?",
    options: [
      { id: "a", text: "4", concept: "var.name", ok: true },
      { id: "b", text: "22", concept: "var.name", ok: false },
      { id: "c", text: "n + n", concept: "var.name", ok: false },
    ],
  },
  {
    id: "p3",
    code: "print(2 == 2)",
    question: "One more — no grades, just so Day 1 can meet you where you are.",
    options: [
      { id: "a", text: "True", concept: "if.else", ok: true },
      { id: "b", text: "2", concept: "assign.eq", ok: false },
      { id: "c", text: "I haven't seen == before", concept: "if.else", ok: false },
    ],
  },
];

const STEPS = [
  { id: "you", title: "About you" },
  { id: "q1", title: "Quick check 1" },
  { id: "q2", title: "Quick check 2" },
  { id: "q3", title: "Quick check 3" },
  { id: "path", title: "Your path" },
] as const;

function BackupOffer() {
  const nav = useNavigate();
  const [ready, setReady] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    let cancelled = false;
    void learnerStore.hasBackup().then((yes) => {
      if (!cancelled) setReady(yes);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!ready) return null;

  return (
    <section className="mt-4 rounded-xl border p-3" style={{ borderColor: "var(--line)" }}>
      <p>A backup of progress from this device is still stored here.</p>
      <button
        type="button"
        className="mt-2 min-h-11 rounded-xl border px-4"
        onClick={async () => {
          if (!window.confirm("Restore the progress backed up on this device?")) return;
          try {
            const restored = await learnerStore.restoreBackup();
            if (!restored) {
              setReady(false);
              setMsg("No backup is stored on this device.");
              return;
            }
            await setModel(restored);
            nav("/today");
          } catch (err) {
            setMsg(err instanceof Error ? err.message : "Could not restore the backup.");
          }
        }}
      >
        Restore backup
      </button>
      {msg ? <p className="mt-2 text-sm">{msg}</p> : null}
    </section>
  );
}

export function OnboardingPage() {
  const nav = useNavigate();
  const saved = loadOnboardingDraft();
  const [step, setStep] = useState(saved?.step ?? 0);
  const [name, setName] = useState(saved?.name ?? "");
  const [prior, setPrior] = useState<LearnerProfile["priorExperience"]>(saved?.prior ?? "none");
  const [interests, setInterests] = useState<string[]>(saved?.interests ?? []);
  const [goal, setGoal] = useState(saved?.goal ?? "Write small Python programs from a blank editor.");
  const [minutes, setMinutes] = useState<DailyMinutes>(saved?.minutes ?? 30);
  const [paceMode, setPaceMode] = useState<PaceMode>(saved?.paceMode ?? "calm");
  const [fontScale, setFontScale] = useState<1 | 1.15 | 1.3>(saved?.fontScale ?? 1);
  const [reduced, setReduced] = useState(saved?.reduced ?? false);
  const [highContrast, setHighContrast] = useState(saved?.highContrast ?? false);
  const [sr, setSr] = useState(saved?.sr ?? false);
  const [answers, setAnswers] = useState<string[]>(saved?.answers ?? []);

  useLayoutEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () =>
      applyA11y(
        { fontScale, reducedMotion: reduced, highContrast, screenReaderHints: sr },
        mq.matches,
      );
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [fontScale, highContrast, reduced, sr]);

  useEffect(() => {
    saveOnboardingDraft({
      step,
      name,
      prior,
      interests,
      goal,
      minutes,
      paceMode,
      fontScale,
      reduced,
      highContrast,
      sr,
      answers,
    });
  }, [answers, fontScale, goal, highContrast, interests, minutes, name, paceMode, prior, reduced, sr, step]);

  async function finish() {
    clearOnboardingDraft();
    const profile: LearnerProfile = {
      name: name.trim() || "Learner",
      dailyMinutes: minutes,
      priorExperience: prior,
      interests,
      goal,
      a11y: { fontScale, reducedMotion: reduced, highContrast, screenReaderHints: sr },
    };
    const model = createLearner(profile, ["print.basic", "var.name", "if.else", "input.str"]);
    model.settings.paceMode = paceMode;
    PROBES.forEach((p, i) => {
      const opt = placementChoice(p.options, answers[i]);
      if (!opt) return;
      const conceptId = opt.concept;
      model.concepts[conceptId] = applyReview(
        model.concepts[conceptId] ?? emptyConcept(conceptId),
        {
          correct: opt.ok,
          hintLevel: 0,
          fromScratch: false,
          isTransfer: false,
        },
      );
    });
    await setModel(model);
    nav("/today");
  }

  const stepMeta = STEPS[step] ?? STEPS[0]!;

  return (
    <main id="main" tabIndex={-1} className="mx-auto max-w-xl px-4 py-8 pb-16">
      <p className="muted text-sm">
        Step {step + 1} of {STEPS.length} · {stepMeta.title}
      </p>
      <h1 className="text-3xl font-semibold">Welcome to PyPath</h1>
      <p className="muted mt-2">
        Stays on this device. No account. About {minutes} minutes a day for 30 days — you can change that later.
      </p>
      <BackupOffer />
      <ol className="mt-4 flex gap-1" aria-label="Onboarding progress">
        {STEPS.map((s, i) => (
          <li
            key={s.id}
            className={`h-1.5 flex-1 rounded-full ${i <= step ? "bg-indigo-600" : "bg-black/10 dark:bg-white/15"}`}
            aria-current={i === step ? "step" : undefined}
            title={s.title}
          >
            <span className="sr-only">
              {s.title}
              {i === step ? ", current" : i < step ? ", done" : ", upcoming"}
            </span>
          </li>
        ))}
      </ol>

      {step === 0 && (
        <form
          className="mt-6 grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            setStep(1);
          }}
        >
          <label className="grid gap-1">
            What should I call you?
            <input
              className="min-h-11 rounded-xl border px-3"
              style={{ borderColor: "var(--line)", background: "var(--bg-elev)" }}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoComplete="nickname"
            />
          </label>
          <label className="grid gap-1">
            Have you coded before?
            <select
              className="min-h-11 rounded-xl border px-3"
              style={{ borderColor: "var(--line)", background: "var(--bg-elev)" }}
              value={prior}
              onChange={(e) => setPrior(e.target.value as LearnerProfile["priorExperience"])}
            >
              <option value="none">Never coded</option>
              <option value="seen-code">Seen code, not written it</option>
              <option value="other-language">Coded in another language</option>
              <option value="some-python">Some Python already</option>
            </select>
          </label>
          <fieldset>
            <legend>What are you curious about? (pick any)</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {INTERESTS.map((i) => (
                <label
                  key={i}
                  className="flex min-h-11 items-center gap-2 rounded-xl border px-3"
                  style={{ borderColor: "var(--line)" }}
                >
                  <input
                    type="checkbox"
                    checked={interests.includes(i)}
                    onChange={() =>
                      setInterests((s) => (s.includes(i) ? s.filter((x) => x !== i) : [...s, i]))
                    }
                  />
                  {i}
                </label>
              ))}
            </div>
          </fieldset>
          <label className="grid gap-1">
            What do you want to be able to do?
            <input
              className="min-h-11 rounded-xl border px-3"
              style={{ borderColor: "var(--line)", background: "var(--bg-elev)" }}
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
            />
          </label>
          <fieldset>
            <legend>Daily minutes (you can change this in Settings)</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {([30, 45, 60] as const).map((n) => (
                <label
                  key={n}
                  className="flex min-h-11 items-center gap-2 rounded-xl border px-3"
                  style={{ borderColor: "var(--line)" }}
                >
                  <input type="radio" name="daily-minutes" checked={minutes === n} onChange={() => setMinutes(n)} />
                  {n} min
                </label>
              ))}
            </div>
          </fieldset>
          <details className="rounded-xl border p-3" style={{ borderColor: "var(--line)" }}>
            <summary className="cursor-pointer font-medium">Comfort options (optional)</summary>
            <label className="mt-3 flex min-h-11 items-center gap-2">
              Text size
              <select
                className="min-h-11 rounded-xl border px-2"
                style={{ borderColor: "var(--line)", background: "var(--bg-elev)" }}
                value={fontScale}
                onChange={(e) => setFontScale(Number(e.target.value) as 1 | 1.15 | 1.3)}
              >
                <option value={1}>Default</option>
                <option value={1.15}>Larger</option>
                <option value={1.3}>Largest</option>
              </select>
            </label>
            <label className="flex min-h-11 items-center gap-2">
              <input type="checkbox" checked={reduced} onChange={(e) => setReduced(e.target.checked)} />
              Reduce motion
            </label>
            <label className="flex min-h-11 items-center gap-2">
              <input type="checkbox" checked={highContrast} onChange={(e) => setHighContrast(e.target.checked)} />
              Stronger contrast
            </label>
            <label className="flex min-h-11 items-center gap-2">
              <input type="checkbox" checked={sr} onChange={(e) => setSr(e.target.checked)} />
              Extra screen-reader hints
            </label>
          </details>
          <button className="min-h-11 rounded-xl bg-indigo-600 px-4 text-white" type="submit">
            Next: three quick questions
          </button>
        </form>
      )}

      {step >= 1 && step <= 3 && (
        <div className="card mt-6 p-5">
          <p className="muted text-sm">No pressure — answers only help Day 1 meet you. Wrong guesses are fine.</p>
          <pre tabIndex={0} aria-label="Example code" className="mt-3 overflow-auto rounded-xl bg-ink-950 p-3 font-mono text-sm text-slate-100">
            {PROBES[step - 1]!.code}
          </pre>
          <p className="mt-3">{PROBES[step - 1]!.question}</p>
          <div className="mt-3 grid gap-2">
            {PROBES[step - 1]!.options.map((o) => (
              <button
                key={o.id}
                type="button"
                className="min-h-11 rounded-xl border px-3 text-left"
                style={{ borderColor: "var(--line)" }}
                aria-pressed={answers[step - 1] === o.id}
                onClick={() => {
                  const next = [...answers];
                  next[step - 1] = o.id;
                  setAnswers(next);
                  if (step < 3) setStep(step + 1);
                  else setStep(4);
                }}
              >
                {o.text}
              </button>
            ))}
          </div>
          {step > 1 ? (
            <button
              type="button"
              className="muted mt-3 min-h-11 text-sm underline-offset-2 hover:underline"
              onClick={() => setStep(step - 1)}
            >
              Back
            </button>
          ) : (
            <button
              type="button"
              className="muted mt-3 min-h-11 text-sm underline-offset-2 hover:underline"
              onClick={() => setStep(0)}
            >
              Back to About you
            </button>
          )}
        </div>
      )}

      {step === 4 && (
        <div className="card mt-6 p-5">
          <h2 className="text-xl font-semibold">Your 30-day path is ready</h2>
          <p className="mt-2">
            Hi {name.trim() || "there"}. Week 1 talks to the computer. Week 2 repeats and collects. Week 3 organizes
            and protects. Week 4 builds a real project. Checkpoints on days 7, 14, 21, and 30. Daily target: {minutes}{" "}
            minutes. Missing a day never resets your practiced-day count.
          </p>
          <p className="muted mt-2 text-sm">Today will open Day 1. The roadmap and Progress pages stay one tap away.</p>
          
          <fieldset className="mt-4">
            <legend className="font-medium">Learning pace (change anytime in Settings)</legend>
            <p className="muted mt-1 text-sm">Same pass bars either way. Calm keeps transfers in Level Up; Push keeps them in core Try.</p>
            <div className="mt-2 grid gap-2">
              <label className="flex min-h-11 items-center gap-2 rounded-xl border px-3" style={{ borderColor: "var(--line)" }}>
                <input type="radio" name="pace" checked={paceMode === "calm"} onChange={() => setPaceMode("calm")} />
                <span><strong>Calm</strong> — shorter core path, stretch in Level Up, hints ready sooner</span>
              </label>
              <label className="flex min-h-11 items-center gap-2 rounded-xl border px-3" style={{ borderColor: "var(--line)" }}>
                <input type="radio" name="pace" checked={paceMode === "push"} onChange={() => setPaceMode("push")} />
                <span><strong>Push</strong> — transfers stay in core Try, Level Up prompted</span>
              </label>
            </div>
          </fieldset>
<button
            className="mt-4 min-h-11 w-full rounded-xl bg-indigo-600 px-4 text-white"
            type="button"
            onClick={() => void finish()}
          >
            Start Day 1 — talk to the computer
          </button>
        </div>
      )}
    </main>
  );
}
