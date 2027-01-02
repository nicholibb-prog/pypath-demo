import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { LearnerProfile } from "../interfaces/learner";
import { createLearner } from "../learner/model";
import { freshLesson } from "../learner/path";
import { setModel } from "../store/app-store";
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

const SAVED = "Saved tutor line that refresh should show.";

function modelWithTutorLine() {
  const lesson = freshLesson(1, new Date("2026-10-05T12:00:00.000Z"));
  lesson.step = "learn";
  lesson.tutorLog = [{ at: lesson.lastActiveAt, role: "tutor", text: SAVED, kind: "explain" }];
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

describe("lesson tutor rehydrate", () => {
  beforeEach(async () => {
    localStorage.clear();
    await setModel(null);
  });

  it("shows a saved tutorLog line in the tutor panel", async () => {
    await setModel(modelWithTutorLine());
    renderLesson();
    expect(await screen.findByRole("log")).toHaveTextContent(SAVED);
  });

  it("fills the panel when the saved model arrives after the lesson mounts", async () => {
    renderLesson();
    expect(screen.getByText(/Loading day 1/i)).toBeInTheDocument();
    await act(async () => {
      await setModel(modelWithTutorLine());
    });
    expect(await screen.findByRole("log")).toHaveTextContent(SAVED);
  });
});

describe("hints belong to one exercise", () => {
  it("offers Show me again on the next warmup, and remembers it was used on this one", async () => {
    localStorage.clear();
    const model = createLearner(profile);
    model.current.lesson = freshLesson(1, new Date("2026-10-05T12:00:00.000Z"));
    await setModel(model);
    const first = renderLesson();
    fireEvent.click(await screen.findByRole("button", { name: "Show me" }));
    expect(screen.getByRole("button", { name: "Show me" })).toBeDisabled();

    first.unmount();
    const again = renderLesson();
    expect(await screen.findByRole("button", { name: "Hint 3/3" })).toBeDisabled();
    again.unmount();

    renderLesson();
    fireEvent.click(await screen.findByLabelText("It shows Hi on the screen."));
    fireEvent.click(screen.getByTestId("submit-exercise"));
    fireEvent.click(screen.getByRole("button", { name: "Next warmup" }));
    expect(screen.getByRole("button", { name: "Hint 0/3" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Show me" })).toBeEnabled();
  });
});
