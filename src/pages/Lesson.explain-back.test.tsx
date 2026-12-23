import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { LearnerProfile } from "../interfaces/learner";
import { createLearner } from "../learner/model";
import { freshLesson } from "../learner/path";
import { getUiState, setModel } from "../store/app-store";
import { LessonPage } from "./Lesson";

vi.mock("../runner/pyodide-adapter", () => ({
  runnerAdapter: {
    status: () => ({ kind: "unavailable", isolation: "none", canRun: false, reason: "test" }),
    init: vi.fn(async () => ({ kind: "unavailable", isolation: "none", canRun: false })),
    run: vi.fn(),
    cancel: vi.fn(),
    retry: vi.fn(),
    onNeedInput: vi.fn(),
  },
}));

const profile: LearnerProfile = {
  name: "Maya",
  dailyMinutes: 30,
  priorExperience: "none",
  interests: [],
  goal: "learn",
  a11y: { fontScale: 1, reducedMotion: false, highContrast: false, screenReaderHints: false },
};

function modelAtRecap() {
  const lesson = freshLesson(1, new Date());
  lesson.step = "recap";
  const model = createLearner(profile);
  model.current.lesson = lesson;
  return model;
}

function renderLesson() {
  return render(
    <MemoryRouter initialEntries={["/learn/1"]}>
      <Routes>
        <Route path="/learn/:dayId" element={<LessonPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("graded explain-back", () => {
  beforeEach(async () => {
    localStorage.clear();
    await setModel(null);
  });

  it("records a complete explanation as evidence and a win", async () => {
    const user = userEvent.setup();
    await setModel(modelAtRecap());
    renderLesson();

    const box = await screen.findByLabelText(/Explain print to a friend/i);
    await user.type(box, "Print is an instruction that shows text on the screen, so put quotes around it.");
    await user.click(screen.getByRole("button", { name: "Check my explanation" }));

    expect(await screen.findByText(/complete explanation/i)).toBeInTheDocument();
    const model = getUiState().model!;
    const graded = model.history.filter((event) => event.type === "explain-back");
    expect(graded).toHaveLength(1);
    expect(graded[0]?.correct).toBe(true);
    expect(model.current.lesson?.answers["explain-back"]).toMatchObject({ passed: true });
    expect(model.wins.some((win) => win.text.includes("in your own words"))).toBe(true);
  });

  it("names the missing idea instead of just rejecting the answer", async () => {
    const user = userEvent.setup();
    await setModel(modelAtRecap());
    renderLesson();

    const box = await screen.findByLabelText(/Explain print to a friend/i);
    await user.type(box, "It is an instruction.");
    await user.click(screen.getByRole("button", { name: "Check my explanation" }));

    expect(await screen.findByText(/also needs/i)).toBeInTheDocument();
    const model = getUiState().model!;
    expect(model.history.some((event) => event.type === "explain-back" && event.correct === false)).toBe(true);
  });
});
