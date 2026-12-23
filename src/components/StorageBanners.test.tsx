import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StorageBanners } from "./StorageBanners";

describe("StorageBanners origin warning", () => {
  it("shows the canonical address when the page is on another origin", () => {
    render(<StorageBanners href="http://localhost:5173/today" />);
    const banner = screen.getByTestId("origin-warning");
    expect(banner).toHaveTextContent("http://127.0.0.1:4173");
    expect(banner).toHaveTextContent("localhost:5173");
    expect(screen.getByRole("link", { name: "Open http://127.0.0.1:4173" })).toHaveAttribute(
      "href",
      "http://127.0.0.1:4173",
    );
  });

  it("stays hidden on http://127.0.0.1:4173", () => {
    render(<StorageBanners href="http://127.0.0.1:4173/settings" />);
    expect(screen.queryByTestId("origin-warning")).toBeNull();
  });
});
