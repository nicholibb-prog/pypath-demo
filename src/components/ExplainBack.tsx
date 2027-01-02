import { useState } from "react";
import { explainBackStatus, gradeExplainBack, type ExplainBackResult } from "./explain-back-feedback";

export default function ExplainBack({
  prompt,
  ideas,
  saved,
  onGraded,
}: {
  prompt: string;
  ideas: string[];
  saved?: { passed?: boolean; at?: string };
  onGraded: (result: ExplainBackResult) => void;
}) {
  const [text, setText] = useState("");
  const [result, setResult] = useState<ExplainBackResult | null>(null);
  return (
    <div className="card p-4">
      <label className="grid gap-2">
        {prompt}
        <textarea className="min-h-24 rounded-xl border p-3" style={{ borderColor: "var(--line)", background: "var(--bg)" }} value={text} onChange={(e) => setText(e.target.value)} />
      </label>
      <p className="mt-2 text-sm" role="status" aria-live="polite">
        {result ? result.detail : explainBackStatus(text, ideas)}
      </p>
      <button
        type="button"
        className="mt-2 min-h-11 rounded-xl border px-4 text-sm disabled:opacity-60"
        style={{ borderColor: "var(--line)" }}
        disabled={!text.trim()}
        onClick={() => {
          const graded = gradeExplainBack(text, ideas);
          setResult(graded);
          onGraded(graded);
        }}
      >
        Check my explanation
      </button>
      {saved?.passed ? <p className="muted mt-2 text-xs">You already explained this day on your own. This check records another attempt.</p> : null}
    </div>
  );
}
