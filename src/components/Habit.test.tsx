import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { createLearner } from "../learner/model";
import { localDay } from "../learner/habit";
import { Flame } from "./Flame";
import { Celebration, HabitCard } from "./Habit";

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

describe("habit UI", () => {
  it("gives each flame its own gradient id", () => {
    const { container } = render(
      <>
        <Flame lit />
        <Flame lit />
      </>,
    );
    const ids = [...container.querySelectorAll("linearGradient")].map((el) => el.id);
    expect(ids).toHaveLength(2);
    expect(new Set(ids).size).toBe(2);
    expect(ids.every((id) => id.startsWith("flame-") && !id.includes(":"))).toBe(true);
  });

  it("shows a lit streak and the daily goal when today is on the calendar", () => {
    const today = localDay();
    const model = createLearner(profile);
    model.streak = { daysPracticed: 1, lastPracticeDate: today, calendar: [today] };
    model.history.push({ at: new Date().toISOString(), type: "submit", correct: true });
    render(<HabitCard model={model} />);
    const habit = screen.getByLabelText("Your daily habit");
    expect(habit.textContent).toMatch(/1\s+day in a row/);
    expect(habit.textContent).toMatch(/Lit for today/);
    expect(habit.textContent).toMatch(/Daily goal 10\/30 XP/);
    expect(screen.getByLabelText("Last 7 days").querySelectorAll("li")).toHaveLength(7);
  });

  it("names tomorrow on the celebration card", () => {
    const model = createLearner(profile);
    model.history.push({ at: new Date().toISOString(), type: "day-complete", dayId: 1 });
    render(<Celebration model={model} tomorrow={{ id: 2, title: "Names that point", subtitle: "Variables" }} />);
    expect(screen.getByText("Day done")).toBeInTheDocument();
    expect(screen.getByText(/Day 2: Names that point/)).toBeInTheDocument();
    expect(screen.getByText(/\+50 XP today/)).toBeInTheDocument();
  });
});
