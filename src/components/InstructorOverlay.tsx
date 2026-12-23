import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { InstructorState } from "../instructor/types";

/**
 * Guided-tour card. It is a modal but deliberately not an `A11yDialog`: the
 * overlay has its own arrow-key commands and has to refocus on every step
 * change. Focus trapping, Escape, label, and focus restore copy that file's
 * conventions so both dialogs behave the same for keyboard and screen reader
 * users.
 */

const FOCUSABLE = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

function focusable(root: HTMLElement): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => !el.closest("[aria-hidden='true']"));
}

/** Estimate of the card's height, used only to keep it off the spotlight. */
const CARD_ESTIMATE = 280;
const SPOTLIGHT_PAD = 6;

interface AnchorBox {
  top: number;
  left: number;
  width: number;
  height: number;
  bottom: number;
}

function anchorBox(selector: string | undefined): AnchorBox | null {
  if (!selector) return null;
  let el: Element | null = null;
  try {
    el = document.querySelector(selector);
  } catch {
    // A bad selector from content is a fallback, not a crash.
    return null;
  }
  if (!(el instanceof HTMLElement)) return null;
  const style = window.getComputedStyle(el);
  if (style.display === "none" || style.visibility === "hidden") return null;
  const rect = el.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return null;
  // Fully scrolled out of view counts as "not visible": fall back to the card
  // rather than dimming the page around a hole nobody can see.
  const width = window.innerWidth || 0;
  const height = window.innerHeight || 0;
  if (height > 0 && (rect.bottom <= 0 || rect.top >= height)) return null;
  if (width > 0 && (rect.right <= 0 || rect.left >= width)) return null;
  return {
    top: rect.top,
    left: rect.left,
    width: rect.width,
    height: rect.height,
    bottom: rect.bottom,
  };
}

function usePrefersReducedMotion(): boolean {
  const query = "(prefers-reduced-motion: reduce)";
  const [reduced, setReduced] = useState(
    () => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(query).matches,
  );
  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const media = window.matchMedia(query);
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener?.("change", update);
    return () => media.removeEventListener?.("change", update);
  }, []);
  return reduced;
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || target.isContentEditable;
}

export function InstructorOverlay(props: {
  state: InstructorState;
  onNext: () => void;
  onBack: () => void;
  onSkipStep: () => void;
  onSkipAll: () => void;
}): JSX.Element | null {
  const { state, onNext, onBack, onSkipStep, onSkipAll } = props;
  const rootRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const bodyId = useId();
  const [box, setBox] = useState<AnchorBox | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const reducedMotion = usePrefersReducedMotion();

  const step = state.step;
  const gate = step?.gate ?? "narration";
  const isLast = state.total > 0 ? state.index >= state.total - 1 : false;
  const nextBlocked = state.phase === "narrating" && gate === "narration";
  const canBack = state.index > 0;
  const canNext = !nextBlocked;
  const canSkipStep = step?.skippable !== false && !isLast;

  // Capture the opener when the tour opens and put focus back when it closes.
  // This cannot live in a mount-only effect: the overlay stays mounted in the
  // shell and merely renders null when idle, so its cleanup would only run on
  // a full unmount and focus would fall back to <body>.
  const isOpen = state.phase !== "idle" && state.phase !== "done";

  useLayoutEffect(() => {
    if (!isOpen) return;
    const active = document.activeElement;
    if (active instanceof HTMLElement && !active.closest("[data-instructor-overlay]")) {
      opener.current = active;
    }
    return () => {
      const back = opener.current;
      opener.current = null;
      requestAnimationFrame(() => {
        if (document.querySelector("[data-a11y-dialog]:not([data-instructor-overlay])")) return;
        back?.focus();
      });
    };
  }, [isOpen]);

  useLayoutEffect(() => {
    cardRef.current?.focus();
  }, [state.index]);

  // Spotlight follows the anchor across resize and scroll (including scrolls
  // inside a panel, hence capture=true).
  useEffect(() => {
    const update = () => setBox(anchorBox(step?.anchor));
    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [step?.anchor]);

  useEffect(() => {
    if (!step || state.phase === "idle" || state.phase === "done") {
      setAnnouncement("");
      return;
    }
    setAnnouncement(`Step ${state.index + 1} of ${state.total}: ${step.title}`);
  }, [state.index, state.phase, state.total, step]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const root = rootRef.current;
      const card = cardRef.current;
      if (!root || !card) return;

      if (event.key === "Escape") {
        event.preventDefault();
        onSkipAll();
        return;
      }

      // Let the learner type in a field without the tour hijacking arrows.
      if (isTypingTarget(event.target)) return;

      if (event.key === "ArrowRight") {
        if (canNext) {
          event.preventDefault();
          onNext();
        }
        return;
      }
      if (event.key === "ArrowLeft") {
        if (canBack) {
          event.preventDefault();
          onBack();
        }
        return;
      }
      if (event.key !== "Tab") return;

      const items = focusable(card);
      if (items.length === 0) {
        event.preventDefault();
        return;
      }
      const first = items[0]!;
      const last = items[items.length - 1]!;
      const active = document.activeElement;
      // The card itself is a tab stop target (tabIndex -1) only for programmatic
      // focus, so treat it as the edge in both directions.
      const atEdge = !(active instanceof Node) || !card.contains(active) || active === card;
      if (event.shiftKey && (atEdge || active === first)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (atEdge || active === last)) {
        event.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [canBack, canNext, onBack, onNext, onSkipAll]);

  if (!step || state.phase === "idle" || state.phase === "done" || typeof document === "undefined") return null;

  const cardAtTop = box ? box.bottom > window.innerHeight - CARD_ESTIMATE : false;

  const overlay = (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="Guided tour"
      data-instructor-overlay=""
      data-a11y-dialog=""
      className="fixed inset-0 z-[70]"
      style={{ pointerEvents: "none" }}
    >
      {box ? (
        <div
          data-instructor-spotlight=""
          aria-hidden="true"
          style={{
            position: "fixed",
            top: box.top - SPOTLIGHT_PAD,
            left: box.left - SPOTLIGHT_PAD,
            width: box.width + SPOTLIGHT_PAD * 2,
            height: box.height + SPOTLIGHT_PAD * 2,
            borderRadius: 14,
            boxShadow: "0 0 0 9999px rgba(2, 6, 23, 0.55)",
            outline: "2px solid rgba(255,255,255,0.9)",
            pointerEvents: "none",
            zIndex: 1,
            transition: reducedMotion ? "none" : "top 120ms ease, left 120ms ease, width 120ms ease, height 120ms ease",
          }}
        />
      ) : null}

      <div
        className={
          box
            ? "fixed inset-x-0 z-[2] mx-auto w-full max-w-md px-4"
            : "fixed inset-0 z-[2] grid place-items-center bg-black/50 p-4"
        }
        style={
          box
            ? { top: cardAtTop ? 16 : undefined, bottom: cardAtTop ? undefined : 16, pointerEvents: "none" }
            : { pointerEvents: "auto" }
        }
      >
        <div
          ref={cardRef}
          tabIndex={-1}
          className="card w-full max-w-md p-4 outline-none"
          style={{ background: "var(--bg-elev)", pointerEvents: "auto" }}
        >
          <p className="muted text-xs uppercase">
            Step {state.index + 1} of {state.total}
          </p>
          <h2 id={titleId} className="mt-1 text-lg font-semibold">
            {step.title}
          </h2>
          <p id={bodyId} className="mt-2 whitespace-pre-wrap">
            {step.body}
          </p>
          {step.code ? (
            <div className="mt-2">
              <pre
                tabIndex={0}
                aria-label="Worked example"
                className="overflow-auto rounded-xl bg-ink-950 p-3 font-mono text-xs leading-5 text-slate-100"
              >
                {step.code}
              </pre>
              {step.codeNote ? <p className="muted mt-1 text-xs">{step.codeNote}</p> : null}
            </div>
          ) : null}
          {state.captionsOnly ? (
            <p className="muted mt-2 text-sm">Sound unavailable — read the steps instead.</p>
          ) : null}
          {nextBlocked ? (
            <p className="muted mt-2 text-sm" id={`${titleId}-speaking`}>
              Speaking…
            </p>
          ) : null}
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              className="min-h-11 rounded-xl border px-3 text-sm disabled:opacity-60"
              style={{ borderColor: "var(--line)" }}
              disabled={!canBack}
              onClick={onBack}
            >
              Back
            </button>
            <button
              type="button"
              className="min-h-11 rounded-xl bg-indigo-600 px-4 text-sm text-white disabled:opacity-60"
              disabled={nextBlocked}
              aria-disabled={nextBlocked}
              aria-describedby={nextBlocked ? `${titleId}-speaking` : undefined}
              onClick={onNext}
            >
              {isLast ? "Finish" : "Next"}
            </button>
            {canSkipStep ? (
              <button
                type="button"
                className="min-h-11 rounded-xl border px-3 text-sm"
                style={{ borderColor: "var(--line)" }}
                onClick={onSkipStep}
              >
                Skip step
              </button>
            ) : null}
            <button
              type="button"
              className="min-h-11 rounded-xl border px-3 text-sm"
              style={{ borderColor: "var(--line)" }}
              onClick={onSkipAll}
            >
              Skip tour
            </button>
          </div>
          <p className="sr-only" aria-live="polite" aria-atomic="true">
            {announcement}
          </p>
        </div>
      </div>
    </div>
  );

  return createPortal(overlay, document.body);
}
