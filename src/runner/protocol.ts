import type { RunOptions, RunResult, TestResult } from "../interfaces/runner";

export type WorkerIn =
  | { type: "init"; indexURL: string; interruptBuffer?: SharedArrayBuffer; stdinBuffer?: SharedArrayBuffer }
  | { type: "run"; id: number; code: string; options: RunOptions }
  | { type: "stdin"; text: string }
  | { type: "interrupt" };

export type WorkerOut =
  | { type: "progress"; phase: "download" | "init" | "ready"; fraction: number; message: string }
  | { type: "ready" }
  | { type: "result"; id: number; result: RunResult }
  | { type: "error"; message: string }
  | { type: "need-input"; prompt: string; stdout?: string };

export type { TestResult };
