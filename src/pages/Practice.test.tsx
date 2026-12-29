import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createLearner } from "../learner/model";
import { emptyConcept } from "../learner/scheduler";
import { prefersDark } from "../lib/theme";
import { loadTutor } from "../tutor/lazy";
import { setModel } from "../store/app-store";
import { PracticePage } from "./Practice";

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

beforeEach(() => {
  localStorage.clear();
});

describe("Practice lab labels", () => {
  it("shows a learner name for the drill instead of a catalog id", async () => {
    await setModel(createLearner(profile));
    render(
      <MemoryRouter>
        <PracticePage />
      </MemoryRouter>,
    );
    expect(screen.getByText(/and \/ or · \d+ min/)).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/\b(?:and\.or\.chain|input\.str|assign\.eq)\b/);
  });
});

describe("Practice lab drills", () => {
  beforeAll(async () => void (await loadTutor()));

  async function openWithWeakSpots(...conceptIds: string[]) {
    const learner = createLearner(profile);
    learner.concepts = Object.fromEntries(
      conceptIds.map((id) => [id, { ...emptyConcept(id), nextReviewAt: "2020-01-01T00:00:00.000Z" }]),
    );
    await setModel(learner);
    render(
      <MemoryRouter>
        <PracticePage />
      </MemoryRouter>,
    );
  }

  it("starts the weak-spot list at its first drill, whatever was open before", async () => {
    await openWithWeakSpots("loop.for");
    for (let n = 0; n < 6; n += 1) {
      const next = screen.getAllByRole("button", { name: "Next drill" });
      fireEvent.click(next[next.length - 1]!);
    }
    expect(screen.getByText(/Drill 7 of 12/)).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText("Weak spots only"));
    expect(screen.getByText(/Drill 1 of 1/)).toBeInTheDocument();
    expect(screen.queryByText(/Nothing is weak or due/)).toBeNull();
  });

  it("keeps the list still when a drill is passed, and shows the tutor's words", async () => {
    await openWithWeakSpots("assign.eq", "index.one");
    fireEvent.click(screen.getByLabelText("Weak spots only"));
    expect(screen.getByText(/Drill 1 of 2/)).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText("Stores 3 into n"));
    fireEvent.click(screen.getByTestId("submit-exercise"));
    expect(screen.getByText("Tutor:")).toBeVisible();
    fireEvent.click(screen.getByLabelText("Compares values"));
    fireEvent.click(screen.getByTestId("submit-exercise"));
    expect(screen.getByText(/Drill 1 of 2/)).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("button", { name: "Next drill" })[0]!);
    expect(screen.getByLabelText("xs[0]")).toBeInTheDocument();
    expect(screen.queryByText("Tutor:")).toBeNull();
  });

  it("lets a Light choice win on a dark device", () => {
    const real = window.matchMedia;
    window.matchMedia = ((query: string) => ({ ...real(query), matches: true })) as typeof window.matchMedia;
    try {
      expect(prefersDark("light")).toBe(false);
      expect(prefersDark("system")).toBe(true);
    } finally {
      window.matchMedia = real;
    }
  });
});
