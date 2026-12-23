import { useId, useState } from "react";
import { pathSnapshot, skipAheadButtonLabel, skipToDay, defaultSkipTarget, isPathDayId } from "../learner/path";
import { patchModel, useAppState } from "../store/app-store";

/**
 * Intentional "I already finished earlier days" control.
 * Confirming calls `skipToDay`, which moves the frontier and leaves mastery in place.
 */
export function SkipAhead({
  heading,
  whenDone,
  anchor,
  framed = false,
}: {
  heading: string;
  whenDone: "hide" | "note";
  anchor?: string;
  framed?: boolean;
}) {
  const { model } = useAppState();
  const snap = model ? pathSnapshot(model) : null;
  const focus = snap?.focusDayId ?? 1;
  const [raw, setRaw] = useState(() => String(defaultSkipTarget(focus)));
  const [msg, setMsg] = useState("");
  const helpId = useId();
  const titleId = useId();

  if (!model || !snap) return null;
  const blocked = snap.pathComplete || snap.focusDayId >= 30;
  if (blocked && whenDone === "hide") return null;

  const parsed = /^\d+$/.test(raw.trim()) ? Number(raw.trim()) : Number.NaN;
  const ready = isPathDayId(parsed) && parsed > snap.focusDayId;
  const buttonLabel = ready ? skipAheadButtonLabel(parsed) : "Mark earlier days complete";

  function apply() {
    if (!ready) return;
    const last = parsed - 1;
    const marked = last <= 1 ? "day 1" : `days 1–${last}`;
    const ok = window.confirm(
      `Mark ${marked} complete and continue from Day ${parsed}? Concept mastery, checkpoints, and saved work stay. You can still open earlier days to review.`,
    );
    if (!ok) {
      setMsg("Nothing was changed.");
      return;
    }
    patchModel((current) => skipToDay(current, parsed));
    const span = last <= 1 ? "Day 1 is" : `Days 1–${last} are`;
    setMsg(`${span} marked complete. Today continues from Day ${parsed}. Mastery was not changed.`);
  }

  return (
    <section id={anchor} className={framed ? "card mt-6 p-4" : "mt-6"} aria-labelledby={titleId}>
      <h2 id={titleId} className="font-semibold">
        {heading}
      </h2>
      {blocked ? (
        <p className="muted mt-1 text-sm">
          {snap.pathComplete
            ? "You finished the path. Earlier days stay open for review."
            : "You are on Day 30. Finish it from Today. Earlier days stay open for review."}
        </p>
      ) : (
        <>
          <p id={helpId} className="muted mt-1 text-sm">
            Days before the day you choose are marked complete. Concept mastery, checkpoints, streak, and saved
            work stay. Set this to 3 if you already finished Days 1 and 2.
          </p>
          <label className="mt-2 grid gap-1">
            Continue from day
            <input
              type="number"
              inputMode="numeric"
              min={snap.focusDayId + 1}
              max={30}
              className="min-h-11 w-full max-w-full rounded-xl border px-3"
              value={raw}
              aria-describedby={helpId}
              onChange={(e) => {
                setRaw(e.target.value);
                setMsg("");
              }}
            />
          </label>
          <button
            type="button"
            className="mt-2 min-h-11 rounded-xl border px-4 disabled:opacity-60"
            disabled={!ready}
            onClick={apply}
          >
            {buttonLabel}
          </button>
        </>
      )}
      {msg ? (
        <p className="mt-2 text-sm" role="status" aria-live="polite">
          {msg}
        </p>
      ) : null}
    </section>
  );
}
