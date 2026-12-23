import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { REFERENCE } from "../content/reference";
import { ReferencePage } from "./Reference";

describe("ReferencePage", () => {
  it("lists every card and filters by the search box", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <ReferencePage />
      </MemoryRouter>,
    );
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(REFERENCE.length);
    expect(screen.getByRole("heading", { name: "print()" })).toBeInTheDocument();
    await user.type(screen.getByRole("searchbox", { name: "Search" }), "json.loads");
    expect(screen.getByRole("heading", { name: "json" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "print()" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Taught on day 25/ })).toHaveAttribute("href", "/learn/25");
  });
});
