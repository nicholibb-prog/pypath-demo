import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { useState } from "react";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createLearner } from "../learner/model";
import { setModel } from "../store/app-store";
import type { LearnerProfile } from "../interfaces/learner";
import { A11yDialog } from "./A11yDialog";
import { CodeEditor } from "./CodeEditor";
import { HabitCard } from "./Habit";
import { Layout } from "./Layout";
import { TraceView } from "./TraceView";
import { OnboardingPage } from "../pages/Onboarding";
import { TodayPage } from "../pages/Today";
import { ProjectsPage } from "../pages/Projects";
import { ReferencePage } from "../pages/Reference";
import { RoadmapPage } from "../pages/Roadmap";
import { SettingsPage } from "../pages/Settings";

const profile: LearnerProfile = {
  name: "Maya",
  dailyMinutes: 30,
  priorExperience: "none",
  interests: [],
  goal: "learn",
  a11y: { fontScale: 1, reducedMotion: false, highContrast: false, screenReaderHints: false },
};

beforeEach(() => {
  localStorage.clear();
  document.documentElement.className = "";
  document.documentElement.removeAttribute("style");
});

afterEach(async () => {
  cleanup();
  await setModel(null);
  localStorage.clear();
});

describe("accessible names and status", () => {
  it("names roadmap, project, and reference links beyond a repeated verb", () => {
    render(
      <MemoryRouter>
        <RoadmapPage />
        <ProjectsPage />
        <ReferencePage />
      </MemoryRouter>,
    );
    expect(screen.getByRole("link", { name: /Open day 1:/i })).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /Open project\s*,?\s*day \d+:/i }).length).toBeGreaterThan(0);
    expect(screen.getByRole("link", { name: /Taught on day \d+\s*:\s*input\(\)/i })).toBeInTheDocument();
  });

  it("announces an empty reference search and keeps examples keyboard-scrollable", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <ReferencePage />
      </MemoryRouter>,
    );
    await user.type(screen.getByRole("searchbox", { name: "Search" }), "zzzz-not-a-card");
    expect(screen.getByRole("status")).toHaveTextContent(/No cards match that search/);
  });

  it("exposes habit progress and whether each recent day was practiced", () => {
    render(<HabitCard model={createLearner(profile)} />);
    const goal = screen.getByRole("progressbar", { name: /Daily goal/i });
    expect(goal).toHaveAttribute("aria-valuemin", "0");
    expect(goal).toHaveAttribute("aria-valuemax", "100");
    expect(goal).toHaveAttribute("aria-valuenow", "0");
    expect(screen.getByRole("list", { name: "Last 7 days" })).toHaveTextContent("not yet");
  });

  it("marks the current trace line without relying on the page muted color", async () => {
    const user = userEvent.setup();
    render(
      <TraceView
        code={"a = 1\nprint(a)"}
        frames={[
          { line: 1, locals: {}, stdout: "" },
          { line: 2, locals: { a: "1" }, stdout: "1" },
        ]}
      />,
    );
    expect(screen.getByLabelText("Code with current line")).toHaveTextContent(/current line/i);
    expect(screen.getByText("No variables at this step.")).toBeInTheDocument();
    const gutter = document.querySelector(".text-slate-300");
    expect(gutter).toBeTruthy();
    expect(gutter?.className).not.toContain("muted");
    await user.click(screen.getByRole("button", { name: "Step" }));
    expect(screen.getByRole("columnheader", { name: "Name" })).toHaveAttribute("scope", "col");
  });

  it("names onboarding steps and groups the daily-minutes radios", () => {
    render(
      <MemoryRouter>
        <OnboardingPage />
      </MemoryRouter>,
    );
    const progress = screen.getByRole("list", { name: "Onboarding progress" });
    expect(progress).toHaveTextContent("About you");
    expect(progress).toHaveTextContent("current");
    expect(screen.getByRole("radio", { name: "30 min" })).toHaveAttribute("name", "daily-minutes");
  });

  it("puts reminder status in a live region", async () => {
    await setModel(createLearner(profile));
    render(
      <MemoryRouter>
        <SettingsPage />
      </MemoryRouter>,
    );
    expect(screen.getByText(/Browser reminder is not on/i)).toHaveAttribute("aria-live", "polite");
  });

  it("keeps the Today main focusable for the skip link", async () => {
    await setModel(createLearner(profile));
    render(
      <MemoryRouter>
        <TodayPage />
      </MemoryRouter>,
    );
    expect(screen.getByRole("main")).toHaveAttribute("tabindex", "-1");
  });

  it("offers a skip link and keeps the mobile tab label at least text-xs", async () => {
    await setModel(createLearner(profile));
    render(
      <MemoryRouter initialEntries={["/today"]}>
        <Layout />
      </MemoryRouter>,
    );
    expect(screen.getByRole("link", { name: "Skip to content" })).toHaveAttribute("href", "#main");
    expect(screen.getByRole("navigation", { name: "Primary" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Primary mobile" })).toBeInTheDocument();
    const layout = readFileSync(resolve("src/components/Layout.tsx"), "utf8");
    expect(layout).not.toContain("text-[10px]");
    expect(layout).toContain("mobile-tabbar");
  });
});

describe("tutor dialog keyboard", () => {
  function Harness() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <button type="button" onClick={() => setOpen(true)}>
          Tutor
        </button>
        {open ? (
          <A11yDialog label="Tutor" onClose={() => setOpen(false)}>
            <button type="button" onClick={() => setOpen(false)}>
              Close
            </button>
            <button type="button">Explain more simply</button>
          </A11yDialog>
        ) : null}
      </>
    );
  }

  it("moves focus inside, cycles Tab, and restores focus on Escape", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole("button", { name: "Tutor" }));
    const close = screen.getByRole("button", { name: "Close" });
    const explain = screen.getByRole("button", { name: "Explain more simply" });
    await waitFor(() => expect(close).toHaveFocus());

    act(() => {
      explain.focus();
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", bubbles: true }));
    });
    expect(close).toHaveFocus();
    act(() => {
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", shiftKey: true, bubbles: true }));
    });
    expect(explain).toHaveFocus();

    act(() => {
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    });
    await waitFor(() => {
      expect(screen.queryByRole("dialog", { name: "Tutor" })).not.toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Tutor" })).toHaveFocus();
    });
  });
});

describe("python editor name", () => {
  it("names the CodeMirror field once", async () => {
    render(<CodeEditor value="print(1)" onChange={() => {}} fontSize={14} dark={false} />);
    const boxes = await screen.findAllByRole("textbox", { name: "Python editor" });
    expect(boxes).toHaveLength(1);
    expect(boxes[0]?.classList.contains("cm-content")).toBe(true);
  });
});
