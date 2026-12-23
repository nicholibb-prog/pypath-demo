import { describe, expect, it } from "vitest";
import type { RunResult } from "../interfaces/runner";
import type { WorkerIn, WorkerOut } from "./protocol";
import { PyodideAdapter, type PyodideWorkerHandle } from "./pyodide-adapter";

class FakeWorker implements PyodideWorkerHandle {
  onmessage: ((ev: MessageEvent<WorkerOut>) => void) | null = null;
  onerror: ((ev: Event) => void) | null = null;
  sent: WorkerIn[] = [];
  terminated = false;

  postMessage(msg: WorkerIn) {
    this.sent.push(msg);
    if (msg.type === "init") queueMicrotask(() => this.emit({ type: "ready" }));
  }

  terminate() {
    this.terminated = true;
  }

  emit(msg: WorkerOut) {
    this.onmessage?.({ data: msg } as MessageEvent<WorkerOut>);
  }
}

function adapterWith(workers: FakeWorker[]) {
  return new PyodideAdapter({
    isolated: false,
    createWorker: () => {
      const worker = new FakeWorker();
      workers.push(worker);
      return worker;
    },
  });
}

async function until(check: () => boolean) {
  for (let i = 0; i < 20; i += 1) {
    if (check()) return;
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
  throw new Error("timed out waiting for the worker");
}

const passed: RunResult = {
  ok: true,
  stdout: "1\n",
  stderr: "",
  truncated: false,
  timedOut: false,
  cancelled: false,
  durationMs: 4,
};

describe("PyodideAdapter", () => {
  it("reports an honest unavailable status when the worker cannot be created", async () => {
    let calls = 0;
    const adapter = new PyodideAdapter({
      isolated: false,
      createWorker: () => {
        calls += 1;
        throw new Error("blocked");
      },
    });
    const status = await adapter.init();
    expect(status.kind).toBe("unavailable");
    expect(status.reason).toMatch(/explanations still work/);
    const result = await adapter.run("print(1)", { timeoutMs: 50 });
    expect(result.blocked).toBe(true);
    expect(result.ok).toBe(false);
    expect(result.stderr).toMatch(/blocked the Python worker/);
    expect(calls).toBe(1);
  });

  it("settles a run immediately when the worker posts an error", async () => {
    const workers: FakeWorker[] = [];
    const adapter = adapterWith(workers);
    const pending = adapter.run("print(1)", { timeoutMs: 5_000 });
    await until(() => workers[0]?.sent.some((m) => m.type === "run") ?? false);
    workers[0]!.emit({ type: "error", message: "Python is not ready." });
    const result = await pending;
    expect(result.blocked).toBe(true);
    expect(result.stderr).toBe("Python is not ready.");
    expect(adapter.status().kind).toBe("ready");
  });

  it("marks the runtime unavailable when the worker crashes, and retry boots again", async () => {
    const workers: FakeWorker[] = [];
    const adapter = adapterWith(workers);
    const pending = adapter.run("print(1)", { timeoutMs: 5_000 });
    await until(() => workers[0]?.sent.some((m) => m.type === "run") ?? false);
    workers[0]!.onerror?.(new Event("error"));
    const result = await pending;
    expect(result.blocked).toBe(true);
    expect(result.stderr).toMatch(/could not start/);
    expect(adapter.status().kind).toBe("unavailable");
    expect(adapter.status().reason).toMatch(/Prediction, Parsons, traces, and explanations/);

    const again = await adapter.run("print(2)", { timeoutMs: 5_000 });
    expect(again.blocked).toBe(true);
    expect(workers).toHaveLength(1);

    const retry = adapter.retry();
    await until(() => workers.length === 2 && adapter.status().kind === "ready");
    await expect(retry).resolves.toMatchObject({ kind: "ready", canRun: true });
    expect(workers[1]).not.toBe(workers[0]);
  });

  it("stops a terminate-only run without waiting for the deadline", async () => {
    const workers: FakeWorker[] = [];
    const adapter = adapterWith(workers);
    const pending = adapter.run("while True:\n    pass", { timeoutMs: 5_000 });
    await until(() => workers[0]?.sent.some((m) => m.type === "run") ?? false);
    const started = Date.now();
    await adapter.cancel();
    const result = await pending;
    expect(Date.now() - started).toBeLessThan(2_000);
    expect(result.cancelled).toBe(true);
    expect(result.stderr).toBe("Stopped.");
    expect(workers[0]!.terminated).toBe(true);
    expect(adapter.status().kind).toBe("ready");
  });

  it("times out a while-loop and names the line", async () => {
    const workers: FakeWorker[] = [];
    const adapter = adapterWith(workers);
    const result = await adapter.run("while True:\n    pass", { timeoutMs: 30 });
    expect(result.timedOut).toBe(true);
    expect(result.stderr).toMatch(/line 1/);
    expect(adapter.status().kind).toBe("ready");
  });

  it("posts stdin when the page is not cross-origin isolated", async () => {
    const workers: FakeWorker[] = [];
    const adapter = adapterWith(workers);
    await adapter.init();
    await until(() => adapter.status().kind === "ready");
    adapter.provideInput("Maya");
    expect(workers[0]!.sent.some((m) => m.type === "stdin" && m.text === "Maya")).toBe(true);
  });

  it("returns a normal result when the worker finishes", async () => {
    const workers: FakeWorker[] = [];
    const adapter = adapterWith(workers);
    const pending = adapter.run("print(1)", { timeoutMs: 5_000 });
    await until(() => workers[0]?.sent.some((m) => m.type === "run") ?? false);
    const runMsg = workers[0]!.sent.find((m) => m.type === "run");
    if (!runMsg || runMsg.type !== "run") throw new Error("missing run");
    workers[0]!.emit({ type: "result", id: runMsg.id, result: passed });
    await expect(pending).resolves.toMatchObject({ ok: true, stdout: "1\n" });
  });
});
