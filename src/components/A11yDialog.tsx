import { useEffect, useLayoutEffect, useRef, type ReactNode, type RefObject } from "react";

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

export function A11yDialog({
  label,
  onClose,
  children,
  className,
  restoreFocus,
}: {
  label: string;
  onClose: () => void;
  children: ReactNode;
  className?: string;
  restoreFocus?: RefObject<HTMLElement | null>;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const opener = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    const root = ref.current;
    const fallback = restoreFocus?.current ?? null;
    const active = document.activeElement;
    // Once the page behind is inert, focus has already dropped to <body>. That is not what opened this.
    const opened = active instanceof HTMLElement && active !== document.body && root && !root.contains(active);
    opener.current = opened ? active : fallback;
    if (root) focusable(root)[0]?.focus();
    return () => {
      const back = opener.current ?? fallback;
      requestAnimationFrame(() => {
        if (document.querySelector("[data-a11y-dialog]")) return;
        back?.focus();
      });
    };
  }, [restoreFocus]);

  useEffect(() => {
    const root = ref.current;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab" || !root) return;
      const items = focusable(root);
      if (items.length === 0) {
        event.preventDefault();
        return;
      }
      const first = items[0]!;
      const last = items[items.length - 1]!;
      const active = document.activeElement;
      const inside = active instanceof Node && root.contains(active);
      if (event.shiftKey && (!inside || active === first)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (!inside || active === last)) {
        event.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      data-a11y-dialog=""
    >
      {children}
    </div>
  );
}
