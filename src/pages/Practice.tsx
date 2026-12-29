import { useEffect, useState } from "react";
import { ExerciseHost } from "../components/ExerciseHost";
import { DRILLS } from "../content/drills";
import { markPracticed } from "../learner/model";
import { dueConcepts, emptyConcept, applyReview } from "../learner/scheduler";
import { runnerAdapter } from "../runner/pyodide-adapter";
import { patchModel, setRunnerProgress, useAppState } from "../store/app-store";
import { conceptLabel, formatConceptList, masteryLabel } from "../lib/labels";
import { prefersDark } from "../lib/theme";
import type { Exercise } from "../interfaces/content";
import type { ConceptState } from "../interfaces/learner";
import type { TutorMessage } from "../interfaces/tutor";
import { plainCode } from "../lib/plain-code";

/** Drills for the ideas that are due now, or every drill. */
function pickDrills(due: ConceptState[], weakOnly: boolean): Exercise[] {
  const ids = new Set(due.flatMap((c) => [c.conceptId, ...c.misconceptions.filter((m) => !m.repaired).map((m) => m.id)]));
  const list = weakOnly ? DRILLS.filter((d) => d.conceptIds.some((c) => ids.has(c))) : [...DRILLS];
  return list.sort((a, b) => a.conceptIds[0]!.localeCompare(b.conceptIds[0]!));
}

export function PracticePage() {
  const { model } = useAppState();
  const [weakOnly, setWeakOnly] = useState(false);
  const [hint, setHint] = useState<0 | 1 | 2 | 3>(0);
  const [msgs, setMsgs] = useState<TutorMessage[]>([]);
  const due = dueConcepts(model?.concepts ?? {}, new Date(), 12);
  // Picked once per filter choice. Passing a drill makes its idea less due, and the list must not shift under the learner.
  const [drills, setDrills] = useState(() => pickDrills(due, false));
  const [i, setI] = useState(0);

  useEffect(() => {
    void runnerAdapter.init((p) => setRunnerProgress({ fraction: p.fraction, message: p.message }));
  }, []);
  const ex = drills[i];
  const [draft, setDraft] = useState(ex?.starterCode ?? "");

  function openDrill(next: number, from = drills) {
    if (next < 0 || (next > 0 && next >= from.length)) return;
    setHint(0);
    setMsgs([]);
    setI(next);
    setDraft(from[next]?.starterCode ?? "");
  }

  function filterWeak(on: boolean) {
    const next = pickDrills(due, on);
    setWeakOnly(on);
    setDrills(next);
    openDrill(0, next);
  }

  const latest = msgs[msgs.length - 1];
  if (!model) return null;
  return (
    <main id="main" tabIndex={-1} className="mx-auto max-w-3xl px-4 py-6 pb-24">
      <h1 className="text-3xl font-semibold">Practice lab</h1>
      <p className="muted mt-1">Short drills for ideas that are due or still sticky. Open anytime. Not a punishment for missing a day.</p>
      <label className="mt-3 flex min-h-11 items-center gap-2">
        <input type="checkbox" checked={weakOnly} onChange={(e) => filterWeak(e.target.checked)} />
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
              : ". Keep it warm with a retrieval item."}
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
            dark={prefersDark(model.settings.theme)}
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
            }}
            onContinue={i < drills.length - 1 ? () => openDrill(i + 1) : undefined}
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
          <div role="status" className={latest ? "mt-4 whitespace-pre-wrap rounded-xl bg-indigo-600/10 p-3 text-sm" : undefined}>
            {latest ? (
              <>
                <span className="font-semibold">Tutor:</span> {plainCode(latest.text)}
              </>
            ) : null}
          </div>
        </div>
      ) : (
        <p className="mt-4" role="status">Nothing is weak or due right now. Turn off weak spots to see every drill.</p>
      )}
    </main>
  );
}
