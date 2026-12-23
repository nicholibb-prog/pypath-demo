import { useEffect, useMemo, useState } from "react";
import { ExerciseHost } from "../components/ExerciseHost";
import { DRILLS } from "../content/drills";
import { markPracticed } from "../learner/model";
import { dueConcepts, emptyConcept, applyReview } from "../learner/scheduler";
import { runnerAdapter } from "../runner/pyodide-adapter";
import { patchModel, setRunnerProgress, useAppState } from "../store/app-store";
import { conceptLabel, formatConceptList, masteryLabel } from "../lib/labels";
import { tutorProvider } from "../tutor/rule-tutor";
import type { TutorMessage } from "../interfaces/tutor";

export function PracticePage() {
  const { model } = useAppState();
  const [weakOnly, setWeakOnly] = useState(false);
  const [hint, setHint] = useState<0 | 1 | 2 | 3>(0);
  const [msgs, setMsgs] = useState<TutorMessage[]>([]);
  const due = dueConcepts(model?.concepts ?? {}, new Date(), 12);
  const drills = useMemo(() => {
    let list = [...DRILLS];
    if (weakOnly) {
      const ids = new Set(due.flatMap((c) => [c.conceptId, ...c.misconceptions.filter((m) => !m.repaired).map((m) => m.id)]));
      list = list.filter((d) => d.conceptIds.some((c) => ids.has(c)) || d.id.includes("drill"));
      list = list.filter((d) => d.conceptIds.some((c) => due.some((x) => x.conceptId === c || x.misconceptions.some((m) => m.id === c))));
    }
    const mixed = list.sort((a, b) => a.conceptIds[0]!.localeCompare(b.conceptIds[0]!));
    return mixed;
  }, [due, weakOnly]);
  const [i, setI] = useState(0);

  useEffect(() => {
    void runnerAdapter.init((p) => setRunnerProgress({ fraction: p.fraction, message: p.message }));
  }, []);
  const ex = drills[i];
  const [draft, setDraft] = useState(ex?.starterCode ?? "");
  const dark = model?.settings.theme === "dark";

  function openDrill(next: number) {
    if (next < 0 || next >= drills.length) return;
    setHint(0);
    setI(next);
    setDraft(drills[next]?.starterCode ?? "");
  }

  if (!model) return null;
  return (
    <main id="main" tabIndex={-1} className="mx-auto max-w-3xl px-4 py-6 pb-24">
      <h1 className="text-3xl font-semibold">Practice lab</h1>
      <p className="muted mt-1">Short drills for ideas that are due or still sticky. Open anytime — not a punishment for missing a day.</p>
      <label className="mt-3 flex min-h-11 items-center gap-2">
        <input type="checkbox" checked={weakOnly} onChange={(e) => setWeakOnly(e.target.checked)} />
        Weak spots only
      </label>
      <ul className="mt-3 grid gap-2">
        {due.slice(0, 6).map((c) => (
          <li key={c.conceptId} className="text-sm">
            <strong>{conceptLabel(c.conceptId)}</strong> is {masteryLabel(c.mastery)}
            {c.misconceptions.filter((m) => !m.repaired).length
              ? ` because ${c.misconceptions
                  .filter((m) => !m.repaired)
                  .map((m) => conceptLabel(m.id))
                  .join(", ")} still needs a repair.`
              : " — keep it warm with a retrieval item."}
          </li>
        ))}
      </ul>
      {ex ? (
        <div className="mt-6">
          <p className="text-sm" aria-live="polite">
            Drill {i + 1} of {drills.length}
            <span className="sr-only">, {ex.title}</span>
          </p>
          <p className="muted text-sm">
            {formatConceptList(ex.conceptIds)} · {ex.estimatedMinutes} min
          </p>
          <ExerciseHost
            key={ex.id}
            exercise={ex}
            draft={draft}
            onDraft={setDraft}
            dark={dark || window.matchMedia("(prefers-color-scheme: dark)").matches}
            fontSize={model.settings.codeFontSize}
            hintLevel={hint}
            onHintLevel={setHint}
            onTutor={(m) => setMsgs((x) => [...x, m])}
            onResult={(r) => {
              patchModel((m) => {
                const next = { ...m, concepts: { ...m.concepts } };
                for (const cid of ex.conceptIds) {
                  next.concepts[cid] = applyReview(next.concepts[cid] ?? emptyConcept(cid), {
                    correct: r.passed,
                    hintLevel: r.hintLevel,
                    fromScratch: r.fromScratch,
                    isTransfer: Boolean(ex.isTransfer),
                    misconceptionIds: r.misconceptionIds,
                  });
                }
                return markPracticed(next);
              });
              if (!r.passed) setMsgs((x) => [...x, tutorProvider.explain(ex.conceptIds[0]!, hint)]);
            }}
            onContinue={() => openDrill(i + 1)}
            continueLabel="Next drill"
          />
          <div className="mt-3 flex gap-2">
            <button type="button" className="min-h-11 rounded-xl border px-4" disabled={i === 0} onClick={() => openDrill(i - 1)}>
              Previous drill
            </button>
            <button type="button" className="min-h-11 rounded-xl border px-4" disabled={i >= drills.length - 1} onClick={() => openDrill(i + 1)}>
              Next drill
            </button>
          </div>
          <div className="sr-only" aria-live="polite">{msgs[msgs.length - 1]?.text}</div>
        </div>
      ) : (
        <p className="mt-4" role="status">No drills match that filter. Turn off weak spots to see every drill.</p>
      )}
    </main>
  );
}
