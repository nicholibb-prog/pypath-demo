interface Props {
  message: string;
  fraction: number;
}

/** Determinate status for the one-time Python runtime download. */
export function PythonLoadStatus({ message, fraction }: Props) {
  const pct = Math.max(0, Math.min(100, Math.round(fraction * 100)));
  return (
    <div className="grid gap-1">
      <p className="text-sm">
        Python is loading… <span className="muted">{message}</span>
      </p>
      <div
        className="h-2 overflow-hidden rounded-full"
        style={{ background: "var(--line)" }}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        aria-valuetext={message}
        aria-label="Python runtime download"
      >
        <div style={{ width: `${pct}%`, height: "100%", background: "var(--accent)" }} />
      </div>
    </div>
  );
}
