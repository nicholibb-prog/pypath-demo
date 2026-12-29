import { afterEach, describe, expect, it, vi } from "vitest";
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

function adapterWith(workers: FakeWorker[], isolated = false) {
  return new PyodideAdapter({
    isolated,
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

  describe("the time limit around input()", () => {
    afterEach(() => void vi.useRealTimers());

    async function started(isolated: boolean, code: string) {
      vi.useFakeTimers();
      const workers: FakeWorker[] = [];
      const adapter = adapterWith(workers, isolated);
      await adapter.init();
      let result: RunResult | undefined;
      void adapter.run(code, { timeoutMs: 5_000 }).then((r) => (result = r));
      await vi.advanceTimersByTimeAsync(0);
      const ask = () => workers[0]!.emit({ type: "need-input", prompt: "", stdout: "" });
      return { adapter, workers, ask, result: () => result };
    }

    it("stops an endless loop after an answer, with the true reason", async () => {
      const { adapter, ask, result } = await started(true, "name = input()\nwhile True:\n    pass");
      ask();
      await vi.advanceTimersByTimeAsync(60_000);
      expect(result()).toBeUndefined();
      adapter.provideInput("Maya");
      await vi.advanceTimersByTimeAsync(4_900);
      expect(result()).toBeUndefined();
      await vi.advanceTimersByTimeAsync(200);
      expect(result()).toMatchObject({ timedOut: true, durationMs: 5_000 });
      expect(result()?.stderr).toBe("Stopped after 5 seconds. Infinite loop? Check your while condition on line 2.");
      expect(adapter.status().kind).toBe("ready");
    });

    it("counts no waiting time, also with one question after another", async () => {
      const { adapter, workers, ask, result } = await started(true, "while True:\n    input()");
      for (let i = 0; i < 4; i += 1) {
        ask();
        await vi.advanceTimersByTimeAsync(30_000);
        adapter.provideInput("x");
        await vi.advanceTimersByTimeAsync(2_000);
      }
      expect(result()).toBeUndefined();
      workers[0]!.emit({ type: "result", id: 1, result: passed });
      await vi.advanceTimersByTimeAsync(400_000);
      expect(result()).toMatchObject({ ok: true });
    });

    it("stops a question that nobody answers, and says so", async () => {
      const { ask, result } = await started(true, "input()");
      ask();
      await vi.advanceTimersByTimeAsync(179_000);
      expect(result()).toBeUndefined();
      await vi.advanceTimersByTimeAsync(1_100);
      expect(result()?.stderr).toMatch(/^Stopped after waiting for input\(\)/);
    });

    it("stops an endless loop without shared memory, where the answer starts the program again", async () => {
      const { result } = await started(false, "name = input()\nwhile True:\n    pass");
      await vi.advanceTimersByTimeAsync(5_100);
      expect(result()?.stderr).toMatch(/^Stopped after 5 seconds.*line 2/);
    });
  });
});
