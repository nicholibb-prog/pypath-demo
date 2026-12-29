import type {
  NeedInputInfo,
  RunOptions,
  RunResult,
  RunnerAdapter,
  RunnerProgress,
  RunnerStatus,
} from "../interfaces/runner";
import { DEFAULT_TIMEOUT_MS, PYODIDE_INDEX } from "./constants";
import { fallbackRunResult } from "./fallback";
import { cancelledRunResult } from "./harness";
import type { WorkerIn, WorkerOut } from "./protocol";
import workerUrl from "./pyodide.worker.ts?worker&url";

export interface PyodideWorkerHandle {
  postMessage(msg: WorkerIn): void;
  terminate(): void;
  onmessage: ((ev: MessageEvent<WorkerOut>) => void) | null;
  onerror: ((ev: Event) => void) | null;
}

export interface PyodideAdapterOptions {
  createWorker?: () => PyodideWorkerHandle;
  isolated?: boolean;
}

function crossOriginIsolatedNow(): boolean {
  return typeof crossOriginIsolated !== "undefined" && crossOriginIsolated && typeof SharedArrayBuffer !== "undefined";
}

/** Must match pyodide.worker.ts SharedArrayBuffer stdin layout. */
const STD_FLAG = 0;
const STD_LEN = 1;
const STD_DATA_START = 8;

/** A blob has no folder of its own, so everything it loads needs a full address. */
const absolute = (address: string) => new URL(address, window.location.href).href;

/**
 * Started from a blob on purpose. A worker loaded from a file follows only that file's
 * own headers, which GitHub Pages cannot send, but a blob worker follows the page's
 * policy. That keeps learner code from sending saved progress anywhere.
 */
let workerStart: string | undefined;
function defaultCreateWorker(): PyodideWorkerHandle {
  workerStart ??= URL.createObjectURL(new Blob([`import ${JSON.stringify(absolute(workerUrl))};`], { type: "text/javascript" }));
  return new Worker(workerStart, { type: "module" }) as PyodideWorkerHandle;
}

export class PyodideAdapter implements RunnerAdapter {
  private worker: PyodideWorkerHandle | null = null;
  private runId = 0;
  private current = new Map<number, (r: RunResult) => void>();
  private statusValue: RunnerStatus = { kind: "idle", isolation: "none", canRun: false };
  private interruptBuf: SharedArrayBuffer | null = null;
  private stdinBuf: SharedArrayBuffer | null = null;
  private timeoutHandle: number | null = null;
  private progressCb?: (p: RunnerProgress) => void;
  private needInputCb: ((info: NeedInputInfo) => void) | null = null;
  private initPromise: Promise<RunnerStatus> | null = null;
  private bootResolve: ((status: RunnerStatus) => void) | null = null;
  private becameReady = false;
  private awaitingStdin = false;
  private settlingTimeout = false;

  constructor(private readonly options: PyodideAdapterOptions = {}) {}

  status(): RunnerStatus {
    return this.statusValue;
  }

  private unavailableResult(): RunResult {
    return fallbackRunResult(this.statusValue.reason ?? "Run is unavailable.");
  }

  private settlePending(result: RunResult) {
    const pending = [...this.current.entries()];
    this.current.clear();
    for (const [, resolve] of pending) resolve(result);
  }

  private detachWorker() {
    if (!this.worker) return;
    this.worker.onmessage = null;
    this.worker.onerror = null;
    this.worker.terminate();
    this.worker = null;
  }

  /** Resolve in-flight runs so Submit cannot hang. A crash stays unavailable; a run-time error returns to ready. */
  private noteWorkerFailure(message: string, crashed: boolean) {
    this.clearTimeout();
    this.awaitingStdin = false;
    this.settlePending(fallbackRunResult(message));
    if (crashed || !this.becameReady) {
      if (crashed) this.detachWorker();
      this.statusValue = {
        kind: "unavailable",
        isolation: "none",
        canRun: false,
        reason: message,
      };
      const resolve = this.bootResolve;
      this.bootResolve = null;
      resolve?.(this.statusValue);
      return;
    }
    this.statusValue = { ...this.statusValue, kind: "ready", canRun: true };
  }

  provideInput(value: string): void {
    // Worker is parked in Atomics.wait during input() — it cannot handle postMessage.
    // Write the SharedArrayBuffer from the main thread (same layout as the worker stdin handler).
    if (this.stdinBuf) {
      const view = new Int32Array(this.stdinBuf);
      const bytes = new Uint8Array(this.stdinBuf);
      const enc = new TextEncoder().encode(value.endsWith("\n") ? value : `${value}\n`);
      const max = bytes.length - STD_DATA_START;
      const slice = enc.length > max ? enc.slice(0, max) : enc;
      bytes.set(slice, STD_DATA_START);
      Atomics.store(view, STD_LEN, slice.length);
      Atomics.store(view, STD_FLAG, 1);
      Atomics.notify(view, STD_FLAG);
      return;
    }
    this.post({ type: "stdin", text: value });
  }

  onNeedInput(cb: ((info: NeedInputInfo) => void) | null): void {
    this.needInputCb = cb;
  }

  async init(onProgress?: (p: RunnerProgress) => void): Promise<RunnerStatus> {
    this.progressCb = onProgress;
    if (this.initPromise) return this.initPromise;
    this.initPromise = this.boot();
    return this.initPromise;
  }

  private boot(): Promise<RunnerStatus> {
    this.becameReady = false;
    this.statusValue = { kind: "loading", isolation: "none", canRun: false };
    return new Promise((resolve) => {
      this.bootResolve = resolve;
      try {
        const create = this.options.createWorker ?? defaultCreateWorker;
        this.worker = create();
      } catch (err) {
        this.noteWorkerFailure(
          "This browser blocked the Python worker. Prediction, Parsons, traces, and explanations still work. Code-writing is saved until Run is available.",
          true,
        );
        void err;
        return;
      }
      const isolated = this.options.isolated ?? crossOriginIsolatedNow();
      if (isolated) {
        this.interruptBuf = new SharedArrayBuffer(1);
        this.stdinBuf = new SharedArrayBuffer(4096);
      }
      this.worker.onmessage = (ev: MessageEvent<WorkerOut>) => {
        const msg = ev.data;
        if (msg.type === "progress") this.progressCb?.(msg);
        if (msg.type === "need-input") {
          // Waiting on input() is not an infinite loop — push the run deadline out.
          if (this.timeoutHandle !== null) {
            window.clearTimeout(this.timeoutHandle);
            this.timeoutHandle = null;
          }
          const pending = [...this.current.entries()];
          if (pending.length) {
            const [pendingId, pendingResolve] = pending[pending.length - 1]!;
            // Keep a safety net (3 min) so a forgotten prompt cannot hang forever.
            this.timeoutHandle = window.setTimeout(() => {
              void this.cancelWithReason(pendingId, pendingResolve, 180_000, "");
            }, 180_000);
          }
          this.awaitingStdin = true;
          this.needInputCb?.(msg);
        }
        if (msg.type === "ready") {
          this.becameReady = true;
          this.statusValue = {
            kind: "ready",
            isolation: isolated ? "shared-buffer" : "terminate-only",
            canRun: true,
          };
          this.bootResolve = null;
          resolve(this.statusValue);
        }
        if (msg.type === "result") {
          this.clearTimeout();
          this.awaitingStdin = false;
          this.statusValue = { ...this.statusValue, kind: "ready" };
          this.current.get(msg.id)?.(msg.result);
          this.current.delete(msg.id);
        }
        if (msg.type === "error") this.noteWorkerFailure(msg.message, false);
      };
      this.worker.onerror = () => {
        this.noteWorkerFailure(
          "Python could not start (blocked, offline first load, or unsupported browser). Prediction, Parsons, traces, and explanations still work.",
          true,
        );
      };
      this.post({
        type: "init",
        indexURL: absolute(PYODIDE_INDEX),
        interruptBuffer: this.interruptBuf ?? undefined,
        stdinBuffer: this.stdinBuf ?? undefined,
      });
    });
  }

  async run(code: string, options: RunOptions): Promise<RunResult> {
    if (this.statusValue.kind === "unavailable") {
      return this.unavailableResult();
    }
    if (!this.worker || this.statusValue.kind !== "ready") {
      await this.init(this.progressCb);
    }
    const booted = this.status();
    if (booted.kind === "unavailable" || !this.worker) {
      return this.unavailableResult();
    }
    const id = ++this.runId;
    const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    this.statusValue = { ...this.statusValue, kind: "running" };
    if (this.stdinBuf) {
      const view = new Int32Array(this.stdinBuf);
      Atomics.store(view, STD_FLAG, 0);
      Atomics.store(view, STD_LEN, 0);
    }
    if (this.interruptBuf) new Uint8Array(this.interruptBuf)[0] = 0;
    this.awaitingStdin = false;
    return new Promise((resolve) => {
      this.current.set(id, resolve);
      this.timeoutHandle = window.setTimeout(() => {
        void this.cancelWithReason(id, resolve, timeoutMs, code);
      }, timeoutMs);
      this.post({ type: "run", id, code, options: { ...options, timeoutMs } });
    });
  }

  async retry(): Promise<RunnerStatus> {
    this.clearTimeout();
    this.awaitingStdin = false;
    this.settlePending(fallbackRunResult("Restarting Python."));
    this.detachWorker();
    this.initPromise = null;
    this.bootResolve = null;
    this.becameReady = false;
    this.statusValue = { kind: "idle", isolation: "none", canRun: false };
    return this.init(this.progressCb);
  }

  async cancel(): Promise<void> {
    if (this.statusValue.isolation === "shared-buffer" && this.interruptBuf) {
      new Uint8Array(this.interruptBuf)[0] = 2;
      this.post({ type: "interrupt" });
      return;
    }
    const pending = [...this.current.entries()];
    if (!this.settlingTimeout) this.clearTimeout();
    await this.respawn();
    if (this.settlingTimeout) return;
    for (const [id, resolve] of pending) {
      if (!this.current.has(id)) continue;
      this.current.delete(id);
      resolve(cancelledRunResult());
    }
    this.clearTimeout();
    this.awaitingStdin = false;
    this.statusValue = { ...this.statusValue, kind: this.worker ? "ready" : "unavailable" };
  }

  private async cancelWithReason(
    id: number,
    resolve: (r: RunResult) => void,
    timeoutMs: number,
    code: string,
  ) {
    if (!this.current.has(id)) return;
    const line = guessWhileLine(code);
    const message = this.awaitingStdin
      ? `Stopped after waiting for input(). Press Run when you are ready again.`
      : line
        ? `Stopped after ${Math.round(timeoutMs / 1000)} seconds. Infinite loop? Check your while condition on line ${line}.`
        : `Stopped after ${Math.round(timeoutMs / 1000)} seconds. Infinite loop? Check your while condition.`;
    this.settlingTimeout = true;
    try {
      await this.cancel();
    } finally {
      this.settlingTimeout = false;
    }
    const result: RunResult = {
      ok: false,
      stdout: "",
      stderr: message,
      truncated: false,
      timedOut: true,
      cancelled: true,
      exitError: { type: "timeout", message, line, traceback: message },
      durationMs: timeoutMs,
    };
    this.current.delete(id);
    this.statusValue = { ...this.statusValue, kind: this.worker ? "ready" : "unavailable" };
    resolve(result);
  }

  private async respawn() {
    this.detachWorker();
    this.initPromise = null;
    this.bootResolve = null;
    this.initPromise = this.boot();
    await this.initPromise;
  }

  private clearTimeout() {
    if (this.timeoutHandle !== null) {
      window.clearTimeout(this.timeoutHandle);
      this.timeoutHandle = null;
    }
  }

  private post(msg: WorkerIn) {
    this.worker?.postMessage(msg);
  }
}

function guessWhileLine(code: string): number | undefined {
  const lines = code.split(/\r?\n/);
  for (let i = 0; i < lines.length; i += 1) {
    if (/^\s*while\b/.test(lines[i] ?? "")) return i + 1;
  }
  return undefined;
}

export const runnerAdapter = new PyodideAdapter();
