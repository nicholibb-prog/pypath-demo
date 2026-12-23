import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { createLearner } from "../learner/model";
import { setModel, setRunnerProgress } from "../store/app-store";
import { Layout } from "./Layout";

const profile = {
  name: "Maya",
  dailyMinutes: 30 as const,
  priorExperience: "none" as const,
  interests: [] as string[],
  goal: "learn",
  a11y: {
    fontScale: 1 as const,
    reducedMotion: false,
    highContrast: false,
    screenReaderHints: false,
  },
};

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/learn/:dayId" element={<p>lesson body</p>} />
          <Route path="/today" element={<p>today body</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe("Layout runtime status", () => {
  beforeEach(async () => {
    window.matchMedia = (query: string): MediaQueryList =>
      ({
        matches: false,
        media: query,
        onchange: null,
        addEventListener() {},
        removeEventListener() {},
        addListener() {},
        removeListener() {},
        dispatchEvent() {
          return false;
        },
      }) as unknown as MediaQueryList;
    localStorage.clear();
    await setModel(createLearner(profile));
    setRunnerProgress(null);
  });

  it("shows the Python download message on a lesson", async () => {
    setRunnerProgress({ fraction: 0.15, message: "Downloading Python runtime…" });
    renderAt("/learn/1");
    expect(screen.getByRole("status")).toHaveTextContent("Downloading Python runtime…");
    expect(screen.getByText("lesson body")).toBeInTheDocument();
  });

  it("does not repeat the message on Today", () => {
    setRunnerProgress({ fraction: 0.15, message: "Downloading Python runtime…" });
    renderAt("/today");
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.getByText("today body")).toBeInTheDocument();
  });

  it("hides the message once Python is ready", () => {
    setRunnerProgress({ fraction: 1, message: "Python is ready." });
    renderAt("/learn/1");
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});
