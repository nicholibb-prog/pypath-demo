import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TraceView } from "./TraceView";

describe("TraceView", () => {
  it("shows empty states for a missing trace, missing code, and no variables", () => {
    const { rerender } = render(<TraceView frames={[]} code="x = 1" />);
    expect(screen.getByText(/No trace for this example/)).toBeInTheDocument();

    rerender(<TraceView frames={[{ line: 1, locals: {}, stdout: "" }]} code="" />);
    expect(screen.getByText(/no code to step through/)).toBeInTheDocument();
    expect(screen.getByText(/No variables at this step/)).toBeInTheDocument();
    expect(screen.getByText("(empty)")).toBeInTheDocument();
  });

  it("steps to the next frame and shows its variables", () => {
    render(
      <TraceView
        code={"x = 1\nx = 2"}
        frames={[
          { line: 1, locals: { x: "1" }, stdout: "" },
          { line: 2, locals: { x: "2" }, stdout: "2\n" },
        ]}
      />,
    );
    expect(screen.getByRole("cell", { name: "1" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Step" }));
    expect(screen.getByText("Step 2 / 2")).toBeInTheDocument();
    expect(screen.getByRole("cell", { name: "2" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Step" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByText("Step 1 / 2")).toBeInTheDocument();
  });

  it("shows aliases, the stack, and the frame note", () => {
    render(
      <TraceView
        code={"n = 0\nprint(n)"}
        frames={[
          { line: 1, locals: { n: "0" }, stdout: "", note: "Start" },
          {
            line: 2,
            locals: { n: "2" },
            aliases: [["b", "a"]],
            stack: ["<module>"],
            stdout: "2\n",
          },
        ]}
      />,
    );
    expect(screen.getByRole("button", { name: "Back" })).toBeDisabled();
    expect(screen.getByText("Start")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Step" }));
    const panel = screen.getByRole("heading", { name: "Variables" }).parentElement;
    expect(panel?.textContent).toMatch(/same as a/);
    expect(panel?.textContent).toMatch(/<module>/);
  });
});
