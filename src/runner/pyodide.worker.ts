/// <reference lib="webworker" />
import type { RunOptions, RunResult, TestResult } from "../interfaces/runner";
import { capOutput, classifyStderr, normalizeInputLines, scoreTest, splitStdin, summarizeTestRuns } from "./harness";
import { PYODIDE_ASM_JS, PYODIDE_WARM_FILES, pyodideWarmBytes, runtimeDownloadFraction } from "./pyodide-progress";
import type { WorkerIn, WorkerOut } from "./protocol";

type LoadPyodide = (opts: { indexURL: string }) => Promise<Pyodide>;

interface PyNamespace {
  set: (name: string, v: unknown) => void;
  destroy: () => void;
}

interface Pyodide {
  setInterruptBuffer(buf: Uint8Array | Int32Array): void;
  setStdin(opts: { stdin?: () => string | undefined; read?: (buf: Uint8Array) => number }): void;
  setStdout(opts: { batched?: (s: string) => void; write?: (buf: Uint8Array) => number }): void;
  setStderr(opts: { batched?: (s: string) => void; write?: (buf: Uint8Array) => number }): void;
  runPythonAsync(code: string, opts?: { globals?: PyNamespace }): Promise<unknown>;
  FS: {
    writeFile: (path: string, data: string) => void;
    mkdirTree: (path: string) => void;
    unlink: (path: string) => void;
    readdir: (path: string) => string[];
  };
  globals: { get: (name: string) => unknown; set: (name: string, v: unknown) => void };
}

let pyodide: Pyodide | null = null;
let interruptView: Uint8Array | null = null;
let stdinView: Int32Array | null = null;
let stdinBytes: Uint8Array | null = null;
const STD_FLAG = 0;
const STD_LEN = 1;
/** Byte offset after two Int32 slots (flag + length). */
const STD_DATA_START = 8;

const post = (msg: WorkerOut) => self.postMessage(msg);

async function readToCache(url: string, onBytes: (n: number) => void): Promise<void> {
  const res = await fetch(url, { credentials: "omit", mode: "cors", cache: "default" });
  if (!res.ok) throw new Error(`status ${res.status}`);
  if (!res.body) {
    onBytes((await res.arrayBuffer()).byteLength);
    return;
  }
  const reader = res.body.getReader();
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value?.byteLength) onBytes(value.byteLength);
    }
  } finally {
    reader.releaseLock();
  }
}

/**
 * Stream the large runtime files so the HTTP cache is warm and the UI can show
 * byte progress. `loadPyodide` then refetches the same URLs (cache hit on
 * jsDelivr's year-long cache). A failed warm does not fail startup.
 */
async function warmRuntime(base: string): Promise<void> {
  const expected = pyodideWarmBytes();
  let loaded = 0;
  let lastPost = 0;
  const note = (n: number) => {
    loaded += n;
    const now = Date.now();
    if (now - lastPost < 120 && loaded < expected) return;
    lastPost = now;
    const fraction = runtimeDownloadFraction(loaded, expected);
    const mb = (loaded / 1_000_000).toFixed(1);
    const totalMb = (expected / 1_000_000).toFixed(1);
    post({
      type: "progress",
      phase: "download",
      fraction,
      message: `Downloading Python runtime… ${mb} / ${totalMb} MB. First visit only, then it stays cached.`,
    });
  };
  await Promise.all(
    PYODIDE_WARM_FILES.map(async (file) => {
      try {
        await readToCache(`${base}${file.name}`, note);
      } catch {
        /* loadPyodide fetches anything the cache missed */
      }
    }),
  );
}

async function ensurePyodide(indexURL: string) {
  if (pyodide) return pyodide;
  const base = indexURL.endsWith("/") ? indexURL : `${indexURL}/`;
  post({ type: "progress", phase: "download", fraction: 0.02, message: "Downloading Python runtime…" });
  const modPromise = import(/* @vite-ignore */ `${base}pyodide.mjs`) as Promise<{ loadPyodide: LoadPyodide }>;
  // Defining `_createPyodideModule` lets loadPyodide skip its own asm.js fetch.
  const asmPromise = import(/* @vite-ignore */ `${base}${PYODIDE_ASM_JS}`).then(
    () => undefined,
    () => undefined,
  );
  await Promise.all([warmRuntime(base), asmPromise]);
  post({ type: "progress", phase: "init", fraction: 0.8, message: "Starting Python…" });
  const mod = await modPromise;
  pyodide = await mod.loadPyodide({ indexURL: base });
  post({ type: "progress", phase: "ready", fraction: 1, message: "Python is ready." });
  return pyodide;
}

function writeFiles(py: Pyodide, files?: Record<string, string>) {
  if (!files) return;
  for (const [path, data] of Object.entries(files)) {
    const parts = path.split("/").slice(0, -1).join("/");
    if (parts) {
      try {
        py.FS.mkdirTree(parts);
      } catch {
        /* exists */
      }
    }
    py.FS.writeFile(path, data);
  }
}

function resetWorkspace(py: Pyodide) {
  try {
    for (const name of py.FS.readdir("/home/pyodide")) {
      if (name === "." || name === "..") continue;
      try {
        py.FS.unlink(`/home/pyodide/${name}`);
      } catch {
        /* ignore */
      }
    }
  } catch {
    /* ignore */
  }
}

function stdinFromQueue(queue: string[]): () => string | undefined {
  const lines = [...queue];
  return () => {
    if (!lines.length) return undefined;
    const next = lines.shift() ?? "";
    return next.endsWith("\n") ? next : `${next}\n`;
  };
}

let stdinStdoutSnap: (() => string) | null = null;
let stdinAwaitingLine = false;

function blockingStdinRead(buf: Uint8Array): number {
  if (!stdinView || !stdinBytes) return 0;
  if (!stdinAwaitingLine) {
    stdinAwaitingLine = true;
    post({
      type: "need-input",
      prompt: "Program is waiting for input()",
      stdout: stdinStdoutSnap?.() ?? "",
    });
  }
  while (true) {
    Atomics.wait(stdinView, STD_FLAG, 0, 100);
    if (interruptView && interruptView[0] === 2) {
      stdinAwaitingLine = false;
      return 0;
    }
    // Require an explicit provideInput (flag === 1). Spurious wakes / timeouts stay parked.
    if (Atomics.load(stdinView, STD_FLAG) !== 1) continue;
    const len = Atomics.load(stdinView, STD_LEN);
    const n = Math.min(Math.max(len, 0), buf.length);
    for (let i = 0; i < n; i += 1) buf[i] = stdinBytes[STD_DATA_START + i] ?? 0;
    Atomics.store(stdinView, STD_FLAG, 0);
    Atomics.notify(stdinView, STD_FLAG);
    stdinAwaitingLine = false;
    return n;
  }
}

async function runOnce(py: Pyodide, code: string, options: RunOptions): Promise<RunResult> {
  const started = Date.now();
  let stdout = "";
  let stderr = "";
  py.setStdout({
    write(buf: Uint8Array) {
      stdout += new TextDecoder().decode(buf);
      return buf.length;
    },
  });
  py.setStderr({
    write(buf: Uint8Array) {
      stderr += new TextDecoder().decode(buf);
      return buf.length;
    },
  });
  if (interruptView) interruptView[0] = 0;
  if (options.resetFs !== false) resetWorkspace(py);
  writeFiles(py, options.persistFiles);

  const queue =
    options.queuedInputs !== undefined
      ? normalizeInputLines(options.queuedInputs)
      : options.stdin !== undefined
        ? splitStdin(options.stdin)
        : [];
  const hasPreparedInput = options.queuedInputs !== undefined || options.stdin !== undefined;
  // Without shared memory Python cannot wait for an answer. The page asks for it and runs again with all answers so far.
  const canAskForMore = !hasPreparedInput || (!stdinView && !options.tests?.length);
  stdinStdoutSnap = () => stdout;
  stdinAwaitingLine = false;
  if (!hasPreparedInput && stdinView && stdinBytes) {
    Atomics.store(stdinView, STD_FLAG, 0);
    py.setStdin({ read: blockingStdinRead });
  } else {
    stdinStdoutSnap = null;
    py.setStdin({ stdin: stdinFromQueue(queue) });
  }

  let timedOut = false;
  let cancelled = false;
  let needsInput = false;
  // Each run gets its own names, so `sum = 0` in one exercise cannot break the next one.
  const namespace = (py.globals.get("dict") as () => PyNamespace)();
  namespace.set("__name__", "__main__");
  try {
    await py.runPythonAsync(code, { globals: namespace });
  } catch (err) {
    const text = err instanceof Error ? err.message : String(err);
    stderr = stderr ? `${stderr}\n${text}` : text;
    const interrupted = Boolean(interruptView && interruptView[0] === 2);
    if (/KeyboardInterrupt/i.test(text) || interrupted) {
      // Stop during Atomics.wait returns 0 bytes → EOFError; treat as cancel, not a new prompt.
      timedOut = /time/i.test(text);
      cancelled = true;
      needsInput = false;
      if (interrupted && !/KeyboardInterrupt/i.test(text)) {
        stderr = "Stopped.";
      }
    } else if (canAskForMore && /EOFError/i.test(text)) {
      needsInput = true;
    }
  } finally {
    namespace.destroy();
    stdinStdoutSnap = null;
    stdinAwaitingLine = false;
  }
  const out = capOutput(stdout);
  const err = capOutput(stderr);
  const exitError = needsInput ? undefined : classifyStderr(err.text);
  return {
    ok: !exitError && !needsInput,
    stdout: out.text,
    stderr: needsInput ? "" : err.text,
    truncated: out.truncated || err.truncated,
    timedOut,
    cancelled,
    exitError,
    durationMs: Date.now() - started,
    needsInput,
    inputPrompt: needsInput ? "Program is waiting for input()" : undefined,
  };
}

async function runTests(py: Pyodide, code: string, options: RunOptions): Promise<{ tests: TestResult[]; summary: RunResult }> {
  const results: TestResult[] = [];
  const runs: RunResult[] = [];
  for (const t of options.tests ?? []) {
    const run = await runOnce(py, code, {
      ...options,
      stdin: t.stdin,
      queuedInputs: t.stdin !== undefined ? splitStdin(t.stdin) : options.queuedInputs,
      persistFiles: { ...(options.persistFiles ?? {}), ...(t.files ?? {}) },
    });
    runs.push(run);
    results.push(scoreTest(t, run));
  }
  return { tests: results, summary: summarizeTestRuns(results, runs) };
}

self.onmessage = async (ev: MessageEvent<WorkerIn>) => {
  const data = ev.data;
  try {
    if (data.type === "init") {
      if (data.interruptBuffer) {
        interruptView = new Uint8Array(data.interruptBuffer);
      }
      if (data.stdinBuffer) {
        stdinView = new Int32Array(data.stdinBuffer);
        stdinBytes = new Uint8Array(data.stdinBuffer);
      }
      const py = await ensurePyodide(data.indexURL);
      if (interruptView) py.setInterruptBuffer(interruptView);
      post({ type: "ready" });
      return;
    }
    if (data.type === "interrupt") {
      if (interruptView) interruptView[0] = 2;
      return;
    }
    if (data.type === "stdin") {
      if (!stdinView || !stdinBytes) return;
      const enc = new TextEncoder().encode(data.text.endsWith("\n") ? data.text : `${data.text}\n`);
      const max = stdinBytes.length - STD_DATA_START;
      const slice = enc.length > max ? enc.slice(0, max) : enc;
      stdinBytes.set(slice, STD_DATA_START);
      Atomics.store(stdinView, STD_LEN, slice.length);
      Atomics.store(stdinView, STD_FLAG, 1);
      Atomics.notify(stdinView, STD_FLAG);
      return;
    }
    if (data.type === "run") {
      if (!pyodide) throw new Error("Python is not ready.");
      let result: RunResult;
      if (data.options.tests?.length) {
        const { summary } = await runTests(pyodide, data.code, data.options);
        result = summary;
      } else {
        result = await runOnce(pyodide, data.code, data.options);
      }
      post({ type: "result", id: data.id, result });
    }
  } catch (err) {
    post({ type: "error", message: err instanceof Error ? err.message : String(err) });
  }
};
