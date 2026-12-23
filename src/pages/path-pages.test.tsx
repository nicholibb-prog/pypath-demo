import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import { createLearner } from "../learner/model";
import { activateDay, completeDay, withLessonResume } from "../learner/path";
import { setModel } from "../store/app-store";
import { ProgressPage } from "./Progress";
import { ProjectsPage } from "./Projects";
import { RoadmapPage } from "./Roadmap";
import { TodayPage } from "./Today";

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

describe("path pages", () => {
  it("locks roadmap days ahead of the frontier", async () => {
    await setModel(createLearner(profile));
    render(
      <MemoryRouter>
        <RoadmapPage />
      </MemoryRouter>,
    );
    expect(screen.getByRole("link", { name: /Open day 1:/i })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Open day 3:/i })).toBeNull();
    const day3 = screen.getByRole("heading", { name: "Numbers that compute" }).closest("li");
    expect(day3).toHaveTextContent("Locked");
    expect(day3).toHaveTextContent(/Finish Day 1 on Today/i);
    expect(day3).toHaveTextContent(/cannot be marked complete|before this counts/i);
  });

  it("resumes the frontier lesson after another day was opened", async () => {
    let model = createLearner(profile);
    model = { ...model, current: { ...model.current, dayId: 5 } };
    model = activateDay(model, 5);
    model = withLessonResume(model, 5, { tryIndex: 2 });
    model = {
      ...model,
      current: {
        ...model.current,
        lesson: model.current.lesson
          ? { ...model.current.lesson, step: "try", lastActiveAt: "2026-10-05T12:00:00.000Z" }
          : model.current.lesson,
      },
    };
    model = activateDay(model, 1);
    await setModel(model);

    render(
      <MemoryRouter>
        <TodayPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { name: /Day 5 of 30/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Continue where you left off/i })).toHaveAttribute("href", "/learn/5");
    expect(screen.getByText(/You left off on the Try step/i)).toBeInTheDocument();
  });

  it("marks day 30 complete and keeps later days openable", async () => {
    let model = createLearner(profile);
    model = { ...model, current: { ...model.current, dayId: 30 } };
    await setModel(model);

    const { unmount } = render(
      <MemoryRouter>
        <RoadmapPage />
      </MemoryRouter>,
    );
    expect(screen.getByRole("heading", { name: /Polish \+ checkpoint/i })).toBeInTheDocument();
    expect(screen.getAllByText("Current").length).toBeGreaterThan(0);
    expect(screen.getAllByRole("link", { name: /^Open day \d+:/ }).length).toBe(30);
    unmount();

    await setModel(completeDay(model, 30, new Date("2026-10-05T00:00:00.000Z")));
    render(
      <MemoryRouter>
        <TodayPage />
        <RoadmapPage />
        <ProgressPage />
        <ProjectsPage />
      </MemoryRouter>,
    );
    expect(screen.getAllByText("Complete").length).toBeGreaterThan(0);
    expect(screen.getByText(/0 practice days to Day 30/i)).toBeInTheDocument();
    expect(screen.getByText(/Change this under Daily minutes in Settings/i)).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /Open project/i }).length).toBeGreaterThan(0);
    expect(screen.getByRole("link", { name: /Review day 30/i })).toBeInTheDocument();
  });
});