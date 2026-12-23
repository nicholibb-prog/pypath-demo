import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { ErrorBoundary } from "./ErrorBoundary";

function Boom(): ReactNode {
  throw new Error("lesson exploded");
}

describe("ErrorBoundary", () => {
  it("shows a recovery screen and keeps the error message visible", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <ErrorBoundary>
        <Boom />
      </ErrorBoundary>,
    );
    expect(screen.getByRole("heading", { name: /something broke on this screen/i })).toBeVisible();
    expect(screen.getByText(/progress is still saved on this device/i)).toBeVisible();
    expect(screen.getByText("lesson exploded")).toBeVisible();
    expect(screen.getByRole("button", { name: /^reload$/i })).toBeVisible();
    spy.mockRestore();
  });
});
