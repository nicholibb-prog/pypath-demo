import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TutorPanel } from "./TutorPanel";

describe("TutorPanel", () => {
  it("invites a first try and fires each tutor action", async () => {
    const user = userEvent.setup();
    const onStuck = vi.fn();
    const onSimpler = vi.fn();
    const onExample = vi.fn();
    const onReview = vi.fn();
    const onExplainBack = vi.fn();
    render(
      <TutorPanel
        messages={[]}
        onStuck={onStuck}
        onSimpler={onSimpler}
        onExample={onExample}
        onReview={onReview}
        onExplainBack={onExplainBack}
      />,
    );
    expect(screen.getByText(/I'll ask before I tell/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "I'm stuck" }));
    await user.click(screen.getByRole("button", { name: "Explain more simply" }));
    await user.click(screen.getByRole("button", { name: "Show another example" }));
    await user.click(screen.getByRole("button", { name: "Review yesterday" }));
    await user.click(screen.getByRole("button", { name: "Explain it back" }));
    expect(onStuck).toHaveBeenCalledTimes(1);
    expect(onSimpler).toHaveBeenCalledTimes(1);
    expect(onExample).toHaveBeenCalledTimes(1);
    expect(onReview).toHaveBeenCalledTimes(1);
    expect(onExplainBack).toHaveBeenCalledTimes(1);
  });

  it("renders line, next step, and revealed code", () => {
    render(
      <TutorPanel
        messages={[
          {
            id: "m1",
            at: "2026-10-05T12:00:00.000Z",
            kind: "clue",
            text: "Look at the name `n` on the left.",
            line: 3,
            nextStep: "Change = to ==.",
            revealCode: "if n == 0:",
          },
        ]}
        onStuck={() => {}}
        onSimpler={() => {}}
        onExample={() => {}}
        onReview={() => {}}
        onExplainBack={() => {}}
      />,
    );
    expect(screen.getByText("clue")).toBeInTheDocument();
    expect(screen.getByText("Look at the name n on the left.")).toBeInTheDocument();
    expect(screen.getByText("Look at line 3.")).toBeInTheDocument();
    expect(screen.getByText("Change = to ==.")).toBeInTheDocument();
    expect(screen.getByText("if n == 0:")).toBeInTheDocument();
  });
});
