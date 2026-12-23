# Integration interfaces

PyPath is standalone. A later merge into the grok bot Project should only need these four interfaces. Core learning makes **no network calls** and does not know whether a future agent-backed `TutorProvider` exists.

All events between UI and modules are plain typed objects. There is a single app store, not a web of singletons.

## ContentPack

Loaded with `loadContent(): ContentPack`.

The pack is versioned JSON-serializable data: 30 days, exercises, misconception catalog, reference, and practice drills. Default implementation: `src/content/pack.ts` assembling TS modules. Schema: `src/content/schema.ts` (Zod), validated in unit tests at build/test time.

```ts
import type { ContentPack } from "../interfaces/content";
export function loadContent(): ContentPack;
```

## LearnerModelStore

```ts
interface LearnerModelStore {
  load(): Promise<LearnerModel | null>;
  save(model: LearnerModel): Promise<void>;
  export(): Promise<string>; // JSON file contents
  import(json: string): Promise<LearnerModel>;
}
```

Default: IndexedDB database `pypath` (object store `kv`, key `learner.v1`) with a `localStorage` mirror (`pypath.learner.v1`). Load validates and migrates both copies, keeps the newer one, and quarantines unreadable bytes at `learner.quarantine` / `pypath.learner.quarantine`. Import and reset write `learner.backup` before replacing progress. Export JSON is an envelope (`pypath`, `exportedAt`, `canonicalOrigin`, `model`) and still accepts a raw model. Quota errors open a dialog with Export progress (a JSON download on this device; nothing is uploaded). Settings keeps the same message and export action. Progress belongs to `http://127.0.0.1:4173` only; other hosts or ports show a warning.

## RunnerAdapter

```ts
interface RunnerAdapter {
  init(onProgress?: (p: RunnerProgress) => void): Promise<RunnerStatus>;
  run(code: string, options: RunOptions): Promise<RunResult>;
  cancel(): Promise<void>;
  status(): RunnerStatus;
}
```

Default: Pyodide in a Web Worker (`src/runner/pyodide-adapter.ts`).

- Timeout: 5s lessons, 10s projects.
- Cancel: `setInterruptBuffer` when SharedArrayBuffer / COI is available; otherwise terminate and respawn the worker.
- `input()`: `Atomics.wait` + inline prompt when SAB is available; otherwise queued-inputs panel then re-run.
- Fallback: if init fails, precomputed traces and non-run item types still work; code-writing tasks queue with an honest reason.

## TutorProvider

```ts
interface TutorProvider {
  nextPrompt(context: TutorContext): TutorMessage;
  feedback(attempt: AttemptContext): TutorMessage;
  explain(conceptId: string, level: 0 | 1 | 2 | 3): TutorMessage;
}
```

Default: deterministic rule-based tutor from authored question ladders + misconception detectors (`src/tutor/rule-tutor.ts`). A future agent-backed provider may implement the same interface. The app must not branch on provider kind.

## Persistence keys

Meaningful actions auto-save: onboarding, lesson step, editor drafts, answers, learner model, settings, streak (days practiced). Refresh restores the exact step, editor text, and tutor panel. A failed write to one store leaves the other copy in place. Unreadable data is copied aside before a later save replaces the live key.
