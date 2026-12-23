import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { LearnerProfile } from "../interfaces/learner";
import { createLearner } from "../learner/model";
import { completeDay, skipToDay } from "../learner/path";
import { emptyConcept } from "../learner/scheduler";
import { getUiState, setModel } from "../store/app-store";
import { RoadmapPage } from "./Roadmap";
import { SettingsPage } from "./Settings";
import { TodayPage } from "./Today";

const profile: LearnerProfile = {
  name: "Maya",
  dailyMinutes: 30,
  priorExperience: "none",
  interests: [],
  goal: "learn",
  a11y: { fontScale: 1, reducedMotion: false, highContrast: false, screenReaderHints: false },
};

beforeEach(async () => {
  localStorage.clear();
  vi.restoreAllMocks();
  await setModel(createLearner(profile));
});

describe("skip ahead", () => {
  it("marks days 1–2 complete from Today and leaves mastery in place", async () => {
    const concept = {
      ...emptyConcept("print.basic", new Date("2026-10-01T00:00:00.000Z")),
      mastery: "solid" as const,
    };
    const model = createLearner(profile);
    model.concepts = { "print.basic": concept };
    await setModel(model);
    vi.spyOn(window, "confirm").mockReturnValue(true);
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <TodayPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { name: /Day 1 of 30/i })).toBeInTheDocument();
    expect(screen.getByRole("spinbutton", { name: "Continue from day" })).toHaveValue(3);
    await user.click(screen.getByRole("button", { name: "Mark days 1–2 complete" }));

    expect(screen.getByRole("heading", { name: /Day 3 of 30/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Start today's mission/i })).toHaveAttribute("href", "/learn/3");
    expect(screen.getByText(/Days 1–2 are marked complete/)).toBeInTheDocument();
    expect(getUiState().model?.concepts["print.basic"]?.mastery).toBe("solid");
    expect(getUiState().model?.concepts).toBe(model.concepts);
    expect(window.confirm).toHaveBeenCalledWith(
      "Mark days 1–2 complete and continue from Day 3? Concept mastery, checkpoints, and saved work stay. You can still open earlier days to review.",
    );
  });

  it("does nothing when the learner cancels", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(false);
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <SettingsPage />
      </MemoryRouter>,
    );
    await user.click(screen.getByRole("button", { name: "Mark days 1–2 complete" }));
    expect(screen.getByText("Nothing was changed.")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Continue from a later day" })).toBeInTheDocument();
    expect(getUiState().model?.current.dayId).toBe(1);
  });

  it("can continue from a later day chosen in Settings", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <SettingsPage />
        <RoadmapPage />
      </MemoryRouter>,
    );
    const input = screen.getByRole("spinbutton", { name: "Continue from day" });
    await user.clear(input);
    await user.type(input, "4");
    await user.click(screen.getByRole("button", { name: "Mark days 1–3 complete" }));

    expect(screen.getAllByText(/Today continues from Day 4\./).length).toBeGreaterThan(0);
    const day1 = screen.getByRole("heading", { name: "The computer talks back" }).closest("li");
    const day3 = screen.getByRole("heading", { name: "Numbers that compute" }).closest("li");
    const day4 = screen.getByRole("heading", { name: "The keyboard types text" }).closest("li");
    const day5 = screen.getByRole("heading", { name: "Yes, no, and which path" }).closest("li");
    expect(day1).toHaveTextContent("Complete");
    expect(day3).toHaveTextContent("Complete");
    expect(day4).toHaveTextContent("Current");
    expect(within(day4!).getByRole("link", { name: /Open day 4:/i })).toBeInTheDocument();
    expect(day5).toHaveTextContent("Locked");
    expect(day5).toHaveTextContent(/Skip ahead on Today or Settings/i);
    expect(within(day5!).queryByRole("link", { name: /Open day 5:/i })).toBeNull();
    expect(getUiState().model?.profile.name).toBe("Maya");
  });

  it("hides the control once the path is finished", async () => {
    let model = createLearner(profile);
    model = skipToDay(model, 30, new Date("2026-10-05T00:00:00.000Z"));
    model = completeDay(model, 30, new Date("2026-10-06T00:00:00.000Z"));
    await setModel(model);
    render(
      <MemoryRouter>
        <TodayPage />
        <SettingsPage />
      </MemoryRouter>,
    );
    expect(screen.queryByRole("heading", { name: "Already finished earlier days?" })).toBeNull();
    expect(screen.getByText(/You finished the path. Earlier days stay open for review./)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Mark day/ })).toBeNull();
  });
});
