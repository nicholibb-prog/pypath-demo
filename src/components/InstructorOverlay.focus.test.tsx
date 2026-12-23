import { render, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { InstructorState, InstructorStep } from "../instructor/types";
import { InstructorOverlay } from "./InstructorOverlay";

/**
 * Regression test for the review's finding B3.
 *
 * The overlay stays mounted in the shell and renders null when idle, so a
 * mount-only focus-restore effect only ran on a full unmount. Focus fell to
 * <body> whenever the tour finished or was skipped — a keyboard and
 * screen-reader regression.
 */

const STEP: InstructorStep = {
  id: "step-1",
  title: "Meet the editor",
  body: "This is where Python goes.",
  narration: "This is where Python goes.",
};

function state(overrides: Partial<InstructorState> = {}): InstructorState {
  return {
    phase: "ready",
    index: 0,
    total: 1,
    step: STEP,
    seen: [],
    captionsOnly: false,
    ...overrides,
  };
}

const handlers = {
  onNext: vi.fn(),
  onBack: vi.fn(),
  onSkipStep: vi.fn(),
  onSkipAll: vi.fn(),
};

describe("InstructorOverlay focus restore", () => {
  it("returns focus to the opener when the tour finishes", async () => {
    const opener = document.createElement("button");
    opener.textContent = "Show me around";
    document.body.appendChild(opener);
    opener.focus();

    const { rerender } = render(<InstructorOverlay state={state({ phase: "idle", index: -1, step: null })} {...handlers} />);
    rerender(<InstructorOverlay state={state()} {...handlers} />);
    // Focus moved into the card, away from the opener.
    expect(document.activeElement).not.toBe(opener);

    rerender(<InstructorOverlay state={state({ phase: "done", step: null })} {...handlers} />);
    await waitFor(() => expect(document.activeElement).toBe(opener));

    opener.remove();
  });

  it("returns focus to the opener when the tour is skipped", async () => {
    const opener = document.createElement("button");
    opener.textContent = "Show me around";
    document.body.appendChild(opener);
    opener.focus();

    const { rerender } = render(<InstructorOverlay state={state()} {...handlers} />);
    expect(document.activeElement).not.toBe(opener);

    rerender(<InstructorOverlay state={state({ phase: "done", step: null })} {...handlers} />);
    await waitFor(() => expect(document.activeElement).toBe(opener));

    opener.remove();
  });
});
