import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { REFERENCE } from "../content/reference";

export function ReferencePage() {
  const [q, setQ] = useState("");
  const filtered = useMemo(() => {
    const s = q.toLowerCase();
    return REFERENCE.filter((i) => !s || i.term.toLowerCase().includes(s) || i.summary.toLowerCase().includes(s));
  }, [q]);
  return (
    <main id="main" tabIndex={-1} className="mx-auto max-w-3xl px-4 py-6 pb-24">
      <h1 className="text-3xl font-semibold">Reference</h1>
      <p className="muted mt-1">Concept cards you can reopen anytime — not a quiz.</p>
      <label className="mt-4 grid gap-1">
        Search
        <input
          type="search"
          autoComplete="off"
          spellCheck={false}
          className="min-h-11 rounded-xl border px-3"
          style={{ borderColor: "var(--line)", background: "var(--bg-elev)" }}
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </label>
      <p className="sr-only" aria-live="polite">
        {filtered.length === 1 ? "1 card" : `${filtered.length} cards`}
      </p>
      {filtered.length === 0 ? (
        <p className="mt-4" role="status">No cards match that search. Try a shorter word, like print or list.</p>
      ) : (
      <ul className="mt-4 grid gap-3">
        {filtered.map((i) => (
          <li key={i.id} className="card p-4">
            <h2 className="font-mono text-lg">{i.term}</h2>
            <p>{i.summary}</p>
            <pre tabIndex={0} aria-label={`Example for ${i.term}`} className="mt-2 overflow-auto rounded-xl bg-ink-950 p-2 font-mono text-sm text-slate-100">{i.example}</pre>
            <Link className="text-link mt-2 inline-flex min-h-11 items-center" to={`/learn/${i.dayId}`}>
              Taught on day {i.dayId}<span className="sr-only">: {i.term}</span>
            </Link>
          </li>
        ))}
      </ul>
      )}
    </main>
  );
}
