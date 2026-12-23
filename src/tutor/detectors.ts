import { MISCONCEPTIONS } from "../content/misconceptions";

export interface Detection {
  id: string;
  confidence: number;
  via: "traceback" | "source" | "unused" | "choice";
}

export function detectMisconceptions(opts: {
  code?: string;
  traceback?: string;
  choiceMisconceptionId?: string;
}): Detection[] {
  const found: Detection[] = [];
  const code = opts.code ?? "";
  const tb = (opts.traceback ?? "").toLowerCase();

  if (opts.choiceMisconceptionId) {
    found.push({ id: opts.choiceMisconceptionId, confidence: 0.9, via: "choice" });
  }

  for (const m of MISCONCEPTIONS) {
    for (const needle of m.detect.tracebackIncludes ?? []) {
      if (tb.includes(needle.toLowerCase())) {
        found.push({ id: m.id, confidence: 0.8, via: "traceback" });
      }
    }
    for (const pat of m.detect.sourcePatterns ?? []) {
      try {
        if (new RegExp(pat, "m").test(code)) {
          found.push({ id: m.id, confidence: 0.55, via: "source" });
        }
      } catch {
        /* skip bad pattern */
      }
    }
    for (const pat of m.detect.unusedResultPatterns ?? []) {
      try {
        const re = new RegExp(`^\\s*${pat}`, "m");
        if (re.test(code) && !new RegExp(`=\\s*.*${pat}`).test(code)) {
          found.push({ id: m.id, confidence: 0.7, via: "unused" });
        }
      } catch {
        /* skip */
      }
    }
  }

  const byId = new Map<string, Detection>();
  for (const d of found) {
    const prev = byId.get(d.id);
    if (!prev || d.confidence > prev.confidence) byId.set(d.id, d);
  }
  return [...byId.values()];
}

export function lineFromTraceback(traceback: string): number | undefined {
  const matches = [...traceback.matchAll(/line (\d+)/gi)];
  const last = matches[matches.length - 1];
  if (!last) return undefined;
  const n = Number(last[1]);
  return Number.isFinite(n) ? n : undefined;
}

export function classifyError(stderr: string): "syntax" | "runtime" | "timeout" | "other" {
  const s = stderr.toLowerCase();
  if (s.includes("syntaxerror") || s.includes("indentationerror")) return "syntax";
  if (s.includes("timed out") || s.includes("keyboardinterrupt")) return "timeout";
  if (s.includes("error:")) return "runtime";
  return "other";
}
