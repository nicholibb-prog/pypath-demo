import type { ComponentProps } from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ladder } from "../content/ladder";
import type { Exercise, ExerciseKind } from "../interfaces/content";
import type { RunResult } from "../interfaces/runner";
import { ExerciseHost } from "./ExerciseHost";

const runner = vi.hoisted(() => {
  const state = { kind: "ready", reason: undefined as string | undefined };
  return {
    state,
    run: vi.fn(),
    cancel: vi.fn(),
    init: vi.fn(),
    retry: vi.fn(async () => ({ kind: "ready" as const, isolation: "none" as const, canRun: true })),
    onNeedInput: vi.fn(),
    provideInput: vi.fn(),
  };
});

vi.mock("../runner/pyodide-adapter", () => ({
  runnerAdapter: {
    status: () => ({
      kind: runner.state.kind,
      isolation: "none" as const,
      canRun: runner.state.kind === "ready",
      reason: runner.state.reason,
    }),
    run: runner.run,
    cancel: runner.cancel,
    init: runner.init,
    retry: runner.retry,
    onNeedInput: runner.onNeedInput,
    provideInput: runner.provideInput,
  },
}));

vi.mock("./CodeEditor", () => ({
  CodeEditor: ({ value, onChange }: { value: string; onChange: (v: string) => void }) => (
    <textarea aria-label="Python editor" value={value} onChange={(e) => onChange(e.target.value)} />
  ),
}));

const L = ladder({ nudge: "nudge text here", clue: "clue text here", partial: "partial here", full: "full explain here" });

function passedRun(): RunResult {
  return {
    ok: true,
    stdout: "hi\n",
    stderr: "",
    truncated: false,
    timedOut: false,
    cancelled: false,
    durationMs: 8,
    tests: [{ id: "t1", passed: true, expected: "hi\n", actual: "hi\n" }],
  };
}

function make(kind: ExerciseKind): Exercise {
  const base: Exercise = {
    id: `${kind}-1`,
    kind,
    conceptIds: ["print.basic"],
    title: `${kind} title`,
    prompt: "Prompt long enough to render.",
    estimatedMinutes: 1,
    hintLadder: L,
  };
  if (kind === "predict" || kind === "mcq") {
    const choices = [
      { id: "a", text: "prints five", correct: true },
      { id: "b", text: "prints two", misconceptionId: "var.box" },
    ];
    return kind === "predict" ? { ...base, predict: { code: "print(5)", choices } } : { ...base, choices };
  }
  if (kind === "explain") {
    return { ...base, explainBack: { prompt: "Say it.", keyIdeas: ["input", "print"] } };
  }
  if (kind === "parsons") {
    return {
      ...base,
      parsons: {
        blocks: [
          { id: "p1", text: 'print("Start")', indent: 0 },
          { id: "p2", text: 'print("Go")', indent: 0 },
          { id: "bad", text: "print(Start)", indent: 0, distractor: true, misconceptionId: "quote.mix" },
        ],
        solution: ["p1", "p2"],
      },
    };
  }
  if (kind === "trace") {
    return {
      ...base,
      trace: {
        code: "x = 2\ny = x",
        finalLocals: { x: "5", y: "2" },
        frames: [
          { line: 1, locals: { x: "2" }, stdout: "" },
          { line: 2, locals: { x: "5", y: "2" }, stdout: "" },
        ],
      },
    };
  }
  if (kind === "completion") {
    return { ...base, starterCode: "print('Hi')\n# missing line", blanks: [{ id: "b1", answer: 'print("Python")' }] };
  }
  return { ...base, starterCode: "print('hi')", tests: [{ id: "t1", expectedStdout: "hi\n" }] };
}

function host(ex: Exercise, extra: Partial<ComponentProps<typeof ExerciseHost>> = {}) {
  const onResult = vi.fn();
  const onContinue = vi.fn();
  const onTutor = vi.fn();
  const onPredict = vi.fn();
  const view = render(
    <ExerciseHost
      exercise={ex}
      draft={extra.draft ?? ex.starterCode ?? ""}
      onDraft={vi.fn()}
      dark={false}
      fontSize={16}
      hintLevel={0}
      onHintLevel={vi.fn()}
      onResult={onResult}
      onTutor={onTutor}
      onContinue={onContinue}
      onPredict={onPredict}
      {...extra}
    />,
  );
  return { ...view, onResult, onContinue, onTutor, onPredict };
}

describe("ExerciseHost", () => {
  beforeEach(() => {
    runner.state.kind = "ready";
    runner.state.reason = undefined;
    runner.run.mockReset();
    runner.init.mockReset();
    runner.retry.mockClear();
    runner.cancel.mockReset();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it.each(["predict", "mcq", "explain", "completion", "parsons", "fix-bug", "blank", "trace", "modify"] as const)(
    "keeps the %s exercise",
    (kind) => {
      host(make(kind));
      expect(screen.getByRole("button", { name: "Submit" })).toBeInTheDocument();
      const runnable = kind === "blank" || kind === "fix-bug" || kind === "modify";
      if (runnable) expect(screen.getByRole("button", { name: "Run" })).toBeInTheDocument();
      if (kind === "completion") expect(screen.queryByRole("button", { name: "Run" })).not.toBeInTheDocument();
    },
  );

  it("grades a prediction without Python and ignores a second click", () => {
    runner.state.kind = "unavailable";
    const { onResult, onContinue } = host(make("predict"));
    expect(screen.queryByTestId("runner-banner")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: "prints five" }));
    const submit = screen.getByTestId("submit-exercise");
    fireEvent.click(submit);
    fireEvent.click(submit);
    expect(onResult).toHaveBeenCalledTimes(1);
    expect(onResult).toHaveBeenCalledWith(expect.objectContaining({ passed: true }));
    expect(onContinue).toHaveBeenCalledTimes(1);
    expect(runner.run).not.toHaveBeenCalled();
    expect(screen.getByTestId("exercise-verdict")).toHaveTextContent(/Nice work/);
    expect(screen.queryByText(/Python isn't ready/)).not.toBeInTheDocument();
  });

  it("does not record a second miss for the same prediction, and clears it when the answer changes", async () => {
    const { onResult } = host(make("predict"));
    fireEvent.click(screen.getByRole("radio", { name: "prints two" }));
    const submit = screen.getByTestId("submit-exercise");
    fireEvent.click(submit);
    fireEvent.click(submit);
    expect(onResult).toHaveBeenCalledTimes(1);
    expect(onResult).toHaveBeenCalledWith(expect.objectContaining({ passed: false, misconceptionIds: ["var.box"] }));
    expect(screen.getByTestId("exercise-verdict")).toHaveTextContent(/Not yet/);

    fireEvent.click(screen.getByRole("radio", { name: "prints five" }));
    await waitFor(() => expect(screen.queryByTestId("exercise-verdict")).not.toBeInTheDocument());
    fireEvent.click(screen.getByTestId("submit-exercise"));
    expect(onResult).toHaveBeenCalledTimes(2);
    expect(onResult).toHaveBeenLastCalledWith(expect.objectContaining({ passed: true }));
  });

  it("asks for a choice, a sentence, or a trace value before it records an attempt", () => {
    const predict = host(make("predict"));
    fireEvent.click(screen.getByTestId("submit-exercise"));
    expect(predict.onResult).not.toHaveBeenCalled();
    expect(screen.getByTestId("exercise-verdict")).toHaveTextContent(/Pick an answer first/);
    expect(screen.queryByText(/Change one thing/)).not.toBeInTheDocument();
    predict.unmount();

    const explain = host(make("explain"));
    fireEvent.click(screen.getByTestId("submit-exercise"));
    expect(explain.onResult).not.toHaveBeenCalled();
    expect(screen.getByTestId("exercise-verdict")).toHaveTextContent(/Write one sentence/);
    fireEvent.change(screen.getByLabelText("Explain in your own words"), { target: { value: "we input a name and print it" } });
    fireEvent.click(screen.getByTestId("submit-exercise"));
    expect(explain.onResult).toHaveBeenCalledWith(expect.objectContaining({ passed: true }));
    explain.unmount();

    const trace = host(make("trace"));
    fireEvent.click(screen.getByTestId("submit-exercise"));
    expect(trace.onResult).not.toHaveBeenCalled();
    expect(screen.getByTestId("exercise-verdict")).toHaveTextContent(/Fill in a value for x, y/);
    fireEvent.change(screen.getByLabelText(/Final x/), { target: { value: "5" } });
    fireEvent.change(screen.getByLabelText(/Final y/), { target: { value: "2" } });
    fireEvent.click(screen.getByTestId("submit-exercise"));
    expect(trace.onResult).toHaveBeenCalledWith(expect.objectContaining({ passed: true }));
    expect(screen.getByText("Step through the trace")).toBeInTheDocument();
  });

  it("keeps Show me closed on Push until two hints are open", () => {
    const pushed = host(make("parsons"), { paceMode: "push" });
    const show = screen.getByRole("button", { name: "Show me" });
    expect(show).toBeDisabled();
    expect(screen.getByText(/until two hints are open/i)).toBeInTheDocument();
    fireEvent.click(show);
    expect(pushed.onResult).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Hint 0/3" }));
    expect(screen.getByRole("button", { name: "Show me" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Hint 1/3" }));
    expect(screen.getByRole("button", { name: "Show me" })).toBeEnabled();
    fireEvent.click(screen.getByRole("button", { name: "Show me" }));
    fireEvent.click(screen.getByTestId("submit-exercise"));
    expect(pushed.onResult).toHaveBeenCalledWith(expect.objectContaining({ passed: true, hintLevel: 3 }));
  });

  it("offers Show me immediately when Push already has two hints", () => {
    host(make("explain"), { paceMode: "push", hintLevel: 2 });
    expect(screen.getByRole("button", { name: "Show me" })).toBeEnabled();
  });

  it("keeps Show me available when another exercise raises the shared hint", () => {
    const first = host(make("parsons"), { paceMode: "calm", hintLevel: 0 });
    expect(screen.getByRole("button", { name: "Show me" })).toBeEnabled();
    first.rerender(
      <ExerciseHost
        exercise={make("parsons")}
        draft=""
        onDraft={vi.fn()}
        dark={false}
        fontSize={16}
        hintLevel={3}
        onHintLevel={vi.fn()}
        onResult={vi.fn()}
        onTutor={vi.fn()}
        paceMode="calm"
      />,
    );
    expect(screen.getByRole("button", { name: "Show me" })).toBeEnabled();
    expect(screen.queryByText(/until two hints are open/i)).not.toBeInTheDocument();
  });

  it("grades Parsons after Show me, and when every line is left out", () => {
    const shown = host(make("parsons"));
    fireEvent.click(screen.getByRole("button", { name: "Show me" }));
    fireEvent.click(screen.getByTestId("submit-exercise"));
    expect(shown.onResult).toHaveBeenCalledWith(expect.objectContaining({ passed: true }));
    expect(runner.run).not.toHaveBeenCalled();
    shown.unmount();

    host(make("parsons"));
    while (screen.queryAllByRole("button", { name: /^Leave out/ }).length) {
      fireEvent.click(screen.getAllByRole("button", { name: /^Leave out/ })[0]!);
    }
    expect(screen.getByTestId("parsons-empty")).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("submit-exercise"));
    expect(screen.getByTestId("exercise-verdict")).toHaveTextContent(/Put the real lines back/);
  });

  it("without shared memory, asks for one input() after another and runs again with every answer", async () => {
    const waiting: RunResult = { ...passedRun(), ok: false, stdout: "", tests: undefined, needsInput: true, inputPrompt: "input()" };
    runner.run.mockResolvedValueOnce(waiting).mockResolvedValueOnce(waiting).mockResolvedValueOnce(waiting).mockResolvedValue({ ...passedRun(), tests: undefined });
    host(make("blank"), { draft: "print(input(), input(), input())" });
    fireEvent.click(screen.getByRole("button", { name: "Run" }));
    for (const answer of ["Ada", "", "36"]) {
      fireEvent.change(await screen.findByTestId("inline-input"), { target: { value: answer } });
      fireEvent.click(screen.getByTestId("inline-input-send"));
      await waitFor(() => expect(screen.queryByText("Running…")).not.toBeInTheDocument());
    }
    expect(runner.run.mock.calls.map(([, options]) => options.stdin)).toEqual([undefined, "Ada\n", "Ada\n\n", "Ada\n\n36\n"]);
    expect(screen.queryByTestId("inline-input")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Program output")).toHaveTextContent("hi");
  });

  it("without shared memory, a fresh Run asks again, and Submit still gets the answers", async () => {
    const waiting: RunResult = { ...passedRun(), ok: false, stdout: "", tests: undefined, needsInput: true, inputPrompt: "input()" };
    const done: RunResult = { ...passedRun(), tests: undefined };
    const { run } = runner;
    run.mockResolvedValueOnce(waiting).mockResolvedValueOnce(done).mockResolvedValueOnce(done).mockResolvedValueOnce(waiting).mockResolvedValue(done);
    host(make("blank"), { draft: "print(input())" });
    const answer = async (text: string) => {
      fireEvent.change(await screen.findByTestId("inline-input"), { target: { value: text } });
      fireEvent.click(screen.getByTestId("inline-input-send"));
      await waitFor(() => expect(screen.getByRole("button", { name: "Run" })).toBeEnabled());
    };
    fireEvent.click(screen.getByRole("button", { name: "Run" }));
    await answer("Ada");
    expect(screen.getByLabelText(/Queued inputs/)).toHaveValue("");
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    await waitFor(() => expect(run).toHaveBeenCalledTimes(3));
    expect(run.mock.calls[2]![1].queuedInputs).toEqual(["Ada"]);
    await waitFor(() => expect(screen.getByRole("button", { name: "Run" })).toBeEnabled());
    fireEvent.click(screen.getByRole("button", { name: "Run" }));
    await answer("Grace");
    expect(run.mock.calls.slice(3).map(([, options]) => options.stdin)).toEqual([undefined, "Grace\n"]);
  });

  it("keeps the inputs that the learner prepared for every Run", async () => {
    runner.run.mockResolvedValue({ ...passedRun(), tests: undefined });
    host(make("blank"), { draft: "print(input())" });
    fireEvent.change(screen.getByLabelText(/Queued inputs/), { target: { value: "Ada" } });
    for (const times of [1, 2]) {
      fireEvent.click(screen.getByRole("button", { name: "Run" }));
      await waitFor(() => expect(runner.run).toHaveBeenCalledTimes(times));
      await waitFor(() => expect(screen.getByRole("button", { name: "Run" })).toBeEnabled());
    }
    expect(runner.run.mock.calls.map(([, options]) => options.stdin)).toEqual(["Ada", "Ada"]);
  });

  it("makes Stop look switched off while nothing runs", () => {
    host(make("blank"), { draft: "print(1)" });
    const stop = screen.getByRole("button", { name: /^Stop/ });
    expect(stop).toBeDisabled();
    expect(stop).toHaveClass("disabled:opacity-50");
  });

  it("shows an empty shell instead of a fake miss", () => {
    host(make("predict"), {
      exercise: { ...make("predict"), predict: { code: "print(1)", choices: [] } },
    });
    expect(screen.getByTestId("exercise-empty")).toHaveTextContent(/no choices/);
    fireEvent.click(screen.getByTestId("submit-exercise"));
    expect(screen.getByTestId("exercise-verdict")).toHaveTextContent(/no choices/);
  });

  it("does not grade code while Python is loading or unavailable", async () => {
    runner.state.kind = "loading";
    const loading = host(make("blank"), { draft: "print('hi')" });
    expect(screen.getByTestId("runner-banner")).toHaveTextContent(/explanations still work/);
    expect(screen.getByRole("button", { name: "Python is loading" })).toBeDisabled();
    expect(screen.getByText(/Output appears here after you Run/)).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("submit-exercise"));
    expect(runner.run).not.toHaveBeenCalled();
    expect(loading.onResult).not.toHaveBeenCalled();
    expect(screen.getByTestId("exercise-verdict")).toHaveTextContent(/still starting/);
    expect(screen.getByTestId("exercise-verdict")).toHaveTextContent(/as soon as Run is ready/);
    expect(screen.getByTestId("exercise-verdict")).toHaveTextContent(/Python isn't ready/);
    expect(screen.getByRole("button", { name: "Python is loading" })).toHaveAttribute("data-python-status", "loading");
    loading.unmount();

    runner.state.kind = "loading";
    runner.run.mockResolvedValue(passedRun());
    const queued = host(make("blank"), { draft: "print('hi')" });
    fireEvent.click(screen.getByTestId("submit-exercise"));
    expect(runner.run).not.toHaveBeenCalled();
    runner.state.kind = "ready";
    await waitFor(() => expect(runner.run).toHaveBeenCalledTimes(1), { timeout: 3_000 });
    await waitFor(() => expect(queued.onResult).toHaveBeenCalledWith(expect.objectContaining({ passed: true })));
    expect(screen.getByTestId("exercise-verdict")).toHaveTextContent(/hidden tests/);
    expect(screen.queryByText(/Python isn't ready/)).not.toBeInTheDocument();
    queued.unmount();

    runner.state.kind = "loading";
    runner.run.mockReset();
    const dropped = host(make("blank"), { draft: "print('hi')" });
    fireEvent.click(screen.getByTestId("submit-exercise"));
    runner.state.kind = "unavailable";
    runner.state.reason = "offline";
    await waitFor(() => expect(screen.getByTestId("exercise-verdict")).toHaveTextContent(/not graded/));
    expect(runner.run).not.toHaveBeenCalled();
    expect(dropped.onResult).not.toHaveBeenCalled();
    dropped.unmount();

    runner.state.kind = "unavailable";
    runner.state.reason = "offline";
    const down = host(make("blank"), { draft: "print('hi')" });
    fireEvent.click(screen.getByTestId("submit-exercise"));
    expect(runner.run).not.toHaveBeenCalled();
    expect(down.onResult).not.toHaveBeenCalled();
    expect(screen.getByTestId("exercise-verdict")).toHaveTextContent(/not graded/);
    expect(screen.getByTestId("runner-banner")).toHaveTextContent(/offline/);
    await act(async () => {
      fireEvent.click(screen.getByTestId("retry-python"));
    });
    expect(runner.retry).toHaveBeenCalledTimes(1);
  });

  it("saves an empty editor without calling Python", () => {
    const { onResult } = host(make("blank"), { draft: "   " });
    fireEvent.click(screen.getByTestId("submit-exercise"));
    expect(runner.run).not.toHaveBeenCalled();
    expect(onResult).not.toHaveBeenCalled();
    expect(screen.getByTestId("exercise-verdict")).toHaveTextContent(/Write some Python first/);
  });

  it("grades code once when Python returns tests, even if Submit is clicked twice", async () => {
    let resolveRun: (result: RunResult) => void = () => {};
    runner.run.mockImplementation(() => new Promise((resolve) => { resolveRun = resolve; }));
    const { onResult } = host(make("fix-bug"), { draft: "n = 4\nprint(n)" });
    const submit = screen.getByTestId("submit-exercise");
    fireEvent.click(submit);
    fireEvent.click(submit);
    expect(runner.run).toHaveBeenCalledTimes(1);
    await act(async () => {
      resolveRun(passedRun());
    });
    expect(onResult).toHaveBeenCalledTimes(1);
    expect(onResult).toHaveBeenCalledWith(expect.objectContaining({ passed: true }));
    expect(screen.getByTestId("exercise-verdict")).toHaveTextContent(/hidden tests/);
  });

  it("shows the failing test instead of a Python-down message", async () => {
    runner.run.mockResolvedValue({
      ...passedRun(),
      ok: false,
      tests: [{ id: "t1", passed: false, expected: "hi\n", actual: "no\n" }],
    });
    const { onResult } = host(make("modify"), { draft: "print('no')" });
    fireEvent.click(screen.getByTestId("submit-exercise"));
    expect(await screen.findByText(/Expected and Actual/)).toBeInTheDocument();
    expect(screen.getByText(/Expected:/)).toBeInTheDocument();
    expect(onResult).toHaveBeenCalledWith(expect.objectContaining({ passed: false }));
    expect(screen.queryByText(/Python isn't ready/)).not.toBeInTheDocument();
  });

  it("grades a completion from the draft and does not ask Python", () => {
    const { onResult } = host(make("completion"), { draft: 'print("Python")' });
    fireEvent.click(screen.getByTestId("submit-exercise"));
    expect(runner.run).not.toHaveBeenCalled();
    expect(onResult).toHaveBeenCalledWith(expect.objectContaining({ passed: true }));
  });

  it("asks the tutor once after a long failed attempt", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-10-05T12:00:00Z"));
    const { onTutor } = host(make("mcq"));
    fireEvent.click(screen.getByRole("radio", { name: "prints two" }));
    fireEvent.click(screen.getByTestId("submit-exercise"));
    const before = onTutor.mock.calls.length;
    expect(before).toBeGreaterThan(0);
    act(() => {
      vi.advanceTimersByTime(4 * 60_000 + 30_000);
    });
    expect(onTutor.mock.calls.length).toBe(before + 1);
    act(() => {
      vi.advanceTimersByTime(90_000);
    });
    expect(onTutor.mock.calls.length).toBe(before + 1);
  });
});
