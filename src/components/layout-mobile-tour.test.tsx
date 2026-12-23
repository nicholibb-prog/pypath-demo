import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { createLearner } from "../learner/model";
import { setModel } from "../store/app-store";
import { Layout } from "./Layout";

/**
 * The tour and the narration toggle live in the `md:`-only sidebar, so without
 * entries in the mobile tabbar the whole feature is unreachable on a phone.
 */

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/today" element={<p>today body</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(async () => {
  window.matchMedia = (query: string): MediaQueryList =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList;

  await setModel(
    createLearner(
      {
        name: "Maya",
        dailyMinutes: 30,
        priorExperience: "none",
        interests: [],
        goal: "learn",
        a11y: {
          fontScale: 1,
          reducedMotion: false,
          highContrast: false,
          screenReaderHints: false,
        },
      } as never,
      [],
    ),
  );
});

describe("mobile tour entry points", () => {
  it("offers the tour and the narration toggle in the phone tabbar", () => {
    renderAt("/today");
    const mobile = screen.getByRole("navigation", { name: /Primary mobile/i });

    expect(within(mobile).getByRole("button", { name: /^Tour$/ })).toBeInTheDocument();
    const toggle = within(mobile).getByRole("button", { name: /^Sound (on|off)$/ });
    expect(toggle).toHaveAttribute("aria-pressed");
  });

  it("keeps every destination link on the phone tabbar", () => {
    renderAt("/today");
    const mobile = screen.getByRole("navigation", { name: /Primary mobile/i });
    for (const label of ["Today", "Roadmap", "Practice", "Projects", "Progress", "Reference", "Settings"]) {
      expect(within(mobile).getByRole("link", { name: new RegExp(`^${label}$`) })).toBeInTheDocument();
    }
  });

  it("puts the controls first, so the scrolling tabbar cannot hide them", () => {
    renderAt("/today");
    const mobile = screen.getByRole("navigation", { name: /Primary mobile/i });
    const labels = [...mobile.children].map((el) => (el.textContent ?? "").trim());
    expect(labels[0]).toBe("Tour");
    expect(labels[1]).toMatch(/^Sound (on|off)$/);
  });
});
