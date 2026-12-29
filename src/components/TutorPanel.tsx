import { useEffect, useId, useState } from "react";
import type { TutorMessage } from "../interfaces/tutor";
import { useNarrator } from "../voice";
import { spokenTutorText } from "../voice/spoken-feedback";
import { markSpoken, wasSpoken } from "../voice/spoken-log";
import { plainCode } from "../lib/plain-code";

interface Props {
  messages: TutorMessage[];
  onStuck: () => void;
  onSimpler: () => void;
  onExample: () => void;
  onReview: () => void;
  onExplainBack: () => void;
  /** A typed question ("why?", "I give up") answered by the rule tutor. */
  onAsk?: (utterance: string) => void;
  mobile?: boolean;
}

export function TutorPanel({
  messages,
  onStuck,
  onSimpler,
  onExample,
  onReview,
  onExplainBack,
  onAsk,
}: Props) {
  const { narrator, prefs, status } = useNarrator();
  const askId = useId();
  const [question, setQuestion] = useState("");

  // Only the newest message is spoken, and only once. The shared key list
  // survives re-renders, StrictMode's double effects, new array identities and
  // a remount. The key includes `at` because Lesson reuses ids like "s" for
  // repeat button presses.
  const latest = messages.length > 0 ? messages[messages.length - 1] : null;
  const latestKey = latest ? `${latest.id}\u0000${latest.at}` : null;
  const latestSpoken = latest ? spokenTutorText(latest) : "";
  const canSpeak = prefs.enabled && status !== "unsupported";

  useEffect(() => {
    if (latestKey === null) return;
    if (wasSpoken(latestKey)) return;
    // Messages that arrive while voice is off are recorded as handled so that
    // turning narration on later never replays something already read.
    markSpoken(latestKey);
    if (!canSpeak || latestSpoken.length === 0) return;
    narrator.speak(latestSpoken, `tutor:${latestKey}`);
  }, [latestKey, latestSpoken, canSpeak, narrator]);

  return (
    <aside className="flex h-full flex-col gap-3 p-3" aria-label="Tutor" data-tour="tutor">
      <h2 className="font-semibold">Tutor</h2>
      <div className="flex flex-wrap gap-2">
        {[
          ["I'm stuck", onStuck],
          ["Explain more simply", onSimpler],
          ["Show another example", onExample],
          ["Review yesterday", onReview],
          ["Explain it back", onExplainBack],
        ].map(([label, fn]) => (
          <button
            key={String(label)}
            type="button"
            className="min-h-11 rounded-xl border px-3 text-sm"
            style={{ borderColor: "var(--line)" }}
            onClick={fn as () => void}
          >
            {label as string}
          </button>
        ))}
      </div>
      <form
        className="flex flex-wrap gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (!onAsk) return;
          onAsk(question.trim());
          setQuestion("");
        }}
      >
        <label className="sr-only" htmlFor={askId}>
          Ask the tutor
        </label>
        <input
          id={askId}
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder="Ask why, or say you are stuck"
          className="min-h-11 min-w-[12rem] flex-1 rounded-xl border px-3 text-sm"
          style={{ borderColor: "var(--line)", background: "var(--bg)" }}
        />
        <button type="submit" className="min-h-11 rounded-xl border px-3 text-sm" style={{ borderColor: "var(--line)" }}>
          Send
        </button>
      </form>
      <div className="min-h-[8rem] flex-1 space-y-2 overflow-auto" aria-live="polite" aria-relevant="additions" role="log">
        {messages.length === 0 ? (
          <p className="muted text-sm">I'll ask before I tell. Try the exercise. I'll watch this attempt.</p>
        ) : (
          messages.map((m) => (
            <div key={`${m.id}:${m.at}`} className="card p-3 text-sm">
              <p className="sr-only">Tutor says</p>
              <p className="muted text-xs uppercase">{m.kind}</p>
              <p className="whitespace-pre-wrap">{plainCode(m.text)}</p>
              {m.line ? <p className="mt-1 text-sm">Look at line {m.line}.</p> : null}
              {m.nextStep ? <p className="mt-1 text-sm">{m.nextStep}</p> : null}
              {m.revealCode ? (
                <pre className="mt-2 overflow-auto font-mono text-xs" tabIndex={0} aria-label="Example code">
                  {m.revealCode}
                </pre>
              ) : null}
            </div>
          ))
        )}
      </div>
    </aside>
  );
}
