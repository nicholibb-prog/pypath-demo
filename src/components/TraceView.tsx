import { useState } from "react";
import type { TraceFrame } from "../interfaces/content";

interface Props {
  frames: TraceFrame[];
  code: string;
}

export function TraceView({ frames, code }: Props) {
  const [i, setI] = useState(0);
  if (!frames.length) return <p className="muted">No trace for this example.</p>;
  const frame = frames[Math.min(i, frames.length - 1)]!;
  const lines = code.split(/\r?\n/);
  return (
    <div className="grid gap-3 md:grid-cols-2">
      <div>
        <div className="mb-2 flex flex-wrap gap-2">
          <button type="button" className="min-h-11 rounded-xl border px-3" style={{ borderColor: "var(--line)" }} onClick={() => setI((n) => Math.max(0, n - 1))} disabled={i === 0}>
            Back
          </button>
          <button type="button" className="min-h-11 rounded-xl border px-3" style={{ borderColor: "var(--line)" }} onClick={() => setI((n) => Math.min(frames.length - 1, n + 1))} disabled={i >= frames.length - 1}>
            Step
          </button>
          <span className="muted self-center text-sm">
            Step {i + 1} / {frames.length}
          </span>
        </div>
        {code.trim() ? (
          <pre className="overflow-auto rounded-xl bg-ink-950 p-3 font-mono text-sm text-slate-100" tabIndex={0} aria-label="Code with current line">
            {lines.map((ln, idx) => {
              const n = idx + 1;
              const on = n === frame.line;
              return (
                <div key={n} className={on ? "border-l-4 border-amber-300 bg-amber-400/25" : ""} aria-current={on ? "true" : undefined}>
                  <span className="mr-3 text-slate-300">{n}</span>
                  {on ? <span className="sr-only">current line, </span> : null}
                  {ln || " "}
                </div>
              );
            })}
          </pre>
        ) : (
          <p className="muted text-sm">This example has no code to step through.</p>
        )}
      </div>
      <div>
        <h3 className="font-medium">Variables</h3>
        {Object.keys(frame.locals).length === 0 ? (
          <p className="muted mt-1 text-sm">No variables at this step.</p>
        ) : (
          <table className="mt-1 w-full text-sm">
            <thead>
              <tr>
                <th className="text-left" scope="col">Name</th>
                <th className="text-left" scope="col">Value</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(frame.locals).map(([k, v]) => (
                <tr key={k}>
                  <td className="font-mono">{k}</td>
                  <td className="font-mono">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {frame.aliases?.length ? (
          <p className="mt-2 text-sm">Shared: {frame.aliases.map(([a, b]) => `${a} → same as ${b}`).join("; ")}</p>
        ) : null}
        {frame.stack?.length ? (
          <p className="mt-2 text-sm">Stack: {frame.stack.join(" → ")}</p>
        ) : null}
        <h3 className="mt-3 font-medium">Output so far</h3>
        <pre className="mt-1 overflow-auto rounded-xl p-2 font-mono text-sm" style={{ background: "var(--bg)", border: "1px solid var(--line)" }}>
          {frame.stdout || "(empty)"}
        </pre>
        {frame.note ? <p className="mt-2 text-sm">{frame.note}</p> : null}
      </div>
    </div>
  );
}
