export type RunnerStatusKind = "idle" | "loading" | "ready" | "running" | "unavailable";

export interface RunnerProgress {
  phase: "download" | "init" | "ready";
  fraction: number;
  message: string;
}

export interface RunnerStatus {
  kind: RunnerStatusKind;
  isolation: "shared-buffer" | "terminate-only" | "none";
  reason?: string;
  canRun: boolean;
}

export interface RunOptions {
  stdin?: string;
  queuedInputs?: string[];
  tests?: {
    id: string;
    stdin?: string;
    files?: Record<string, string>;
    expectedStdout?: string;
    expectedStdoutContains?: string[];
  }[];
  timeoutMs: number;
  persistFiles?: Record<string, string>;
  resetFs?: boolean;
  trace?: boolean;
}

export interface TestResult {
  id: string;
  passed: boolean;
  stdin?: string;
  expected?: string;
  actual?: string;
  error?: string;
}

export interface RunResult {
  ok: boolean;
  stdout: string;
  stderr: string;
  truncated: boolean;
  timedOut: boolean;
  cancelled: boolean;
  exitError?: {
    type: "syntax" | "runtime" | "timeout" | "other";
    message: string;
    line?: number;
    traceback: string;
  };
  tests?: TestResult[];
  durationMs: number;
  needsInput?: boolean;
  inputPrompt?: string;
  /** True when Python never ran (still loading, offline, or the worker died). Not a learner mistake. */
  blocked?: boolean;
}

export interface NeedInputInfo {
  prompt: string;
  stdout?: string;
}

export interface RunnerAdapter {
  init(onProgress?: (p: RunnerProgress) => void): Promise<RunnerStatus>;
  run(code: string, options: RunOptions): Promise<RunResult>;
  provideInput?(value: string): void;
  /** SAB path: called when the worker is blocked on input(). */
  onNeedInput?(cb: ((info: NeedInputInfo) => void) | null): void;
  cancel(): Promise<void>;
  /** Boot Python again after an unavailable worker. */
  retry(): Promise<RunnerStatus>;
  status(): RunnerStatus;
}
