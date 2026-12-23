import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { InstructorState, InstructorStep } from "../instructor/types";
import { InstructorOverlay } from "./InstructorOverlay";

function makeStep(overrides: Partial<InstructorStep> = {}): InstructorStep {
  return {
    id: "step-1",
    title: "Meet the editor",
    body: "This is where Python goes. Type a line and run it.",
    narration: "This is where Python goes.",
    ...overrides,
  };
}

function makeState(overrides: Partial<InstructorState> = {}): InstructorState {
  return {
    phase: "ready",
    index: 0,
    total: 3,
    step: makeStep(),
    seen: [],
    captionsOnly: false,
    ...overrides,
  };
}

function makeHandlers() {
  return { onNext: vi.fn(), onBack: vi.fn(), onSkipStep: vi.fn(), onSkipAll: vi.fn() };
}

describe("InstructorOverlay visibility", () => {
  it("renders nothing while idle or done", () => {
    const handlers = makeHandlers();
    const { rerender } = render(
      <InstructorOverlay state={makeState({ phase: "idle", index: -1, step: null })} {...handlers} />,
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    rerender(<InstructorOverlay state={makeState({ phase: "done", step: null })} {...handlers} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("portals a labelled modal with the step title, body, progress, and captions note", () => {
    render(
      <InstructorOverlay
        state={makeState({ index: 1, total: 3, step: makeStep({ title: "Run a file" }), captionsOnly: true })}
        {...makeHandlers()}
      />,
    );

    const dialog = screen.getByRole("dialog", { name: "Guided tour" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog.parentElement).toBe(document.body);
    expect(screen.getByRole("heading", { name: "Run a file" })).toBeInTheDocument();
    expect(screen.getByText(/Type a line and run it/)).toBeInTheDocument();
    expect(screen.getByText("Step 2 of 3")).toBeInTheDocument();
    expect(screen.getByText("Sound unavailable — read the steps instead.")).toBeInTheDocument();
  });
});

describe("InstructorOverlay worked example", () => {
  it("renders code and its caption accessibly", () => {
    render(
      <InstructorOverlay
        state={makeState({
          step: makeStep({
            title: "Mistakes are the lesson",
            code: "print(Hello)\n\nNameError: name 'Hello' is not defined",
            codeNote: "Quotes mark text; bare words are names.",
          }),
        })}
        {...makeHandlers()}
      />,
    );

    const example = screen.getByLabelText("Worked example");
    expect(example.tagName).toBe("PRE");
    expect(example).toHaveTextContent("NameError: name 'Hello' is not defined");
    expect(example).toHaveAttribute("tabindex", "0");
    expect(screen.getByText(/Quotes mark text/)).toBeInTheDocument();
  });

  it("omits the block when a step has no example", () => {
    render(<InstructorOverlay state={makeState()} {...makeHandlers()} />);
    expect(screen.queryByLabelText("Worked example")).not.toBeInTheDocument();
  });
});

describe("InstructorOverlay buttons", () => {  it("gates Next on narration but enables it once ready", () => {
    const handlers = makeHandlers();
    const { rerender } = render(
      <InstructorOverlay state={makeState({ phase: "narrating" })} {...handlers} />,
    );

    const next = screen.getByRole("button", { name: "Next" });
    expect(next).toBeDisabled();
    expect(next).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByText("Speaking…")).toBeInTheDocument();

    rerender(<InstructorOverlay state={makeState({ phase: "ready" })} {...handlers} />);
    expect(screen.getByRole("button", { name: "Next" })).toBeEnabled();
    expect(screen.queryByText("Speaking…")).not.toBeInTheDocument();
  });

  it("does not gate a manual step on narration", () => {
    render(
      <InstructorOverlay state={makeState({ phase: "narrating", step: makeStep({ gate: "manual" }) })} {...makeHandlers()} />,
    );
    expect(screen.getByRole("button", { name: "Next" })).toBeEnabled();
  });

  it("disables Back at the first step and calls onBack later", async () => {
    const user = userEvent.setup();
    const handlers = makeHandlers();
    const { rerender } = render(<InstructorOverlay state={makeState({ index: 0 })} {...handlers} />);
    expect(screen.getByRole("button", { name: "Back" })).toBeDisabled();

    rerender(<InstructorOverlay state={makeState({ index: 1, step: makeStep({ id: "step-2", title: "Second" }) })} {...handlers} />);
    const back = screen.getByRole("button", { name: "Back" });
    expect(back).toBeEnabled();
    await user.click(back);
    expect(handlers.onBack).toHaveBeenCalledTimes(1);
  });

  it("labels the last step Finish and hides Skip step", () => {
    const handlers = makeHandlers();
    render(<InstructorOverlay state={makeState({ index: 2, total: 3 })} {...handlers} />);
    expect(screen.getByRole("button", { name: "Finish" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Skip step" })).not.toBeInTheDocument();
  });

  it("offers Skip step only for skippable, non-final steps", () => {
    const handlers = makeHandlers();
    const { rerender } = render(<InstructorOverlay state={makeState({ index: 0 })} {...handlers} />);
    expect(screen.getByRole("button", { name: "Skip step" })).toBeInTheDocument();

    rerender(
      <InstructorOverlay state={makeState({ index: 0, step: makeStep({ skippable: false }) })} {...handlers} />,
    );
    expect(screen.queryByRole("button", { name: "Skip step" })).not.toBeInTheDocument();
  });

  it("calls the skip handlers", async () => {
    const user = userEvent.setup();
    const handlers = makeHandlers();
    render(<InstructorOverlay state={makeState({ index: 0 })} {...handlers} />);
    await user.click(screen.getByRole("button", { name: "Skip step" }));
    await user.click(screen.getByRole("button", { name: "Skip tour" }));
    expect(handlers.onSkipStep).toHaveBeenCalledTimes(1);
    expect(handlers.onSkipAll).toHaveBeenCalledTimes(1);
  });
});

describe("InstructorOverlay keyboard and focus", () => {
  it("maps Escape, ArrowRight, and ArrowLeft", () => {
    const handlers = makeHandlers();
    const { rerender } = render(<InstructorOverlay state={makeState({ index: 0 })} {...handlers} />);

    act(() => {
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
    });
    expect(handlers.onBack).not.toHaveBeenCalled();

    act(() => {
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    });
    expect(handlers.onNext).toHaveBeenCalledTimes(1);

    rerender(<InstructorOverlay state={makeState({ index: 1, step: makeStep({ id: "step-2", title: "Second" }) })} {...handlers} />);
    act(() => {
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
    });
    expect(handlers.onBack).toHaveBeenCalledTimes(1);

    act(() => {
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    });
    expect(handlers.onSkipAll).toHaveBeenCalledTimes(1);
  });

  it("ignores arrows typed into a field", () => {
    const handlers = makeHandlers();
    render(<InstructorOverlay state={makeState()} {...handlers} />);
    const input = document.createElement("input");
    document.body.appendChild(input);
    input.focus();

    act(() => {
      input.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    });
    expect(handlers.onNext).not.toHaveBeenCalled();
    input.remove();
  });

  it("moves focus into the card on mount and on step change", async () => {
    const handlers = makeHandlers();
    const { rerender } = render(<InstructorOverlay state={makeState({ index: 0 })} {...handlers} />);
    const firstCard = screen.getByRole("heading", { name: "Meet the editor" }).parentElement;
    await waitFor(() => expect(firstCard).toHaveFocus());

    rerender(
      <InstructorOverlay
        state={makeState({ index: 1, step: makeStep({ id: "step-2", title: "Second step" }) })}
        {...handlers}
      />,
    );
    const secondCard = screen.getByRole("heading", { name: "Second step" }).parentElement;
    await waitFor(() => expect(secondCard).toHaveFocus());
  });

  it("traps Tab inside the card", async () => {
    const user = userEvent.setup();
    render(<InstructorOverlay state={makeState()} {...makeHandlers()} />);
    const skipTour = screen.getByRole("button", { name: "Skip tour" });
    const next = screen.getByRole("button", { name: "Next" });

    skipTour.focus();
    await user.tab();
    expect(next).toHaveFocus();

    await user.tab({ shift: true });
    expect(skipTour).toHaveFocus();
  });
});

describe("InstructorOverlay spotlight", () => {
  it("falls back to a centred card without crashing when the anchor is missing or invalid", () => {
    const handlers = makeHandlers();
    const { rerender } = render(
      <InstructorOverlay state={makeState({ step: makeStep({ anchor: "#not-on-the-page" }) })} {...handlers} />,
    );
    expect(screen.getByRole("dialog", { name: "Guided tour" })).toBeInTheDocument();
    expect(document.querySelector("[data-instructor-spotlight]")).toBeNull();

    rerender(
      <InstructorOverlay state={makeState({ step: makeStep({ id: "bad", anchor: "##not-a-selector" }) })} {...handlers} />,
    );
    expect(screen.getByRole("dialog", { name: "Guided tour" })).toBeInTheDocument();
    expect(document.querySelector("[data-instructor-spotlight]")).toBeNull();
  });

  it("falls back when the anchor is scrolled out of view", async () => {
    const target = document.createElement("div");
    target.setAttribute("data-test-anchor", "offscreen");
    target.getBoundingClientRect = () =>
      ({ top: -200, left: 20, width: 80, height: 40, bottom: -160, right: 100, x: 20, y: -200, toJSON: () => ({}) }) as DOMRect;
    document.body.appendChild(target);

    render(
      <InstructorOverlay
        state={makeState({ step: makeStep({ anchor: "[data-test-anchor='offscreen']" }) })}
        {...makeHandlers()}
      />,
    );
    await waitFor(() => expect(screen.getByRole("dialog", { name: "Guided tour" })).toBeInTheDocument());
    expect(document.querySelector("[data-instructor-spotlight]")).toBeNull();
    target.remove();
  });

  it("draws a spotlight over a visible anchor", async () => {
    const target = document.createElement("button");
    target.type = "button";
    target.textContent = "Run";
    target.getBoundingClientRect = () =>
      ({ top: 100, left: 40, width: 120, height: 44, bottom: 144, right: 160, x: 40, y: 100, toJSON: () => ({}) }) as DOMRect;
    document.body.appendChild(target);

    render(
      <InstructorOverlay state={makeState({ step: makeStep({ anchor: "button[type='button']" }) })} {...makeHandlers()} />,
    );
    await waitFor(() => expect(document.querySelector("[data-instructor-spotlight]")).not.toBeNull());
    target.remove();
  });
});
