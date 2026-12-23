import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import { createLearner } from "../learner/model";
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
