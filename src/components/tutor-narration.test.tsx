import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TutorMessage } from "../interfaces/tutor";
import type { VoiceStatus } from "../voice/types";
import { TutorPanel } from "./TutorPanel";
import { resetSpokenLog } from "../voice/spoken-log";

const mocked = vi.hoisted(() => ({ voice: null as unknown }));

vi.mock("../voice", () => ({ useNarrator: () => mocked.voice }));

const speak = vi.fn();

function install({ enabled = true, status = "ready" as VoiceStatus } = {}): void {
  mocked.voice = {
    narrator: { speak },
    prefs: { enabled, voiceId: null, rate: 1 },
    setPrefs: vi.fn(),
    voices: [],
    status,
  };
}

function message(overrides: Partial<TutorMessage> = {}): TutorMessage {
  return {
    id: "m1",
    at: "2026-10-05T12:00:00.000Z",
    kind: "clue",
    text: "Look at the name on the left.",
    ...overrides,
  };
}

function panel(messages: TutorMessage[]) {
  return (
    <TutorPanel
      messages={messages}
      onStuck={() => {}}
      onSimpler={() => {}}
      onExample={() => {}}
      onReview={() => {}}
      onExplainBack={() => {}}
    />
  );
}

beforeEach(() => {
  speak.mockClear();
  // The "already spoken" record is module-level by design, so it must be
  // cleared between cases rather than leaking the previous message into them.
  resetSpokenLog();
  install();
});

describe("TutorPanel narration", () => {
  it("speaks a new message once, including nextStep as a sentence", () => {
    render(panel([message({ nextStep: "Change = to ==." })]));

    expect(speak).toHaveBeenCalledTimes(1);
    expect(speak.mock.calls[0]?.[0]).toBe("Look at the name on the left. Change = to ==.");
    expect(speak.mock.calls[0]?.[1]).toMatch(/m1/);
  });

  it("does not speak again when re-rendered with the same messages in a new array", () => {
    const messages = [message()];
    const { rerender } = render(panel(messages));

    expect(speak).toHaveBeenCalledTimes(1);
    rerender(panel([...messages]));
    rerender(panel([message()]));
    expect(speak).toHaveBeenCalledTimes(1);
  });

  it("speaks only the newly appended message", () => {
    const first = message();
    const { rerender } = render(panel([first]));
    expect(speak).toHaveBeenCalledTimes(1);

    const second = message({ id: "m2", text: "Now try the loop.", nextStep: "Run it once." });
    rerender(panel([first, second]));
    expect(speak).toHaveBeenCalledTimes(2);
    expect(speak.mock.calls[1]?.[0]).toBe("Now try the loop. Run it once.");
  });

  it("speaks a repeated id when the message itself is new", () => {
    const first = message({ id: "s", at: "2026-10-05T12:00:00.000Z" });
    const { rerender } = render(panel([first]));
    expect(speak).toHaveBeenCalledTimes(1);

    // Lesson reuses ids such as "s" for each press of "Explain more simply".
    const second = message({ id: "s", at: "2026-10-05T12:00:05.000Z", text: "Simpler again." });
    rerender(panel([first, second]));
    expect(speak).toHaveBeenCalledTimes(2);
    expect(speak.mock.calls[1]?.[0]).toBe("Simpler again.");
  });

  it("never speaks when narration is disabled", () => {
    install({ enabled: false });
    render(panel([message()]));
    expect(speak).not.toHaveBeenCalled();
  });

  it("never speaks when the browser reports unsupported", () => {
    install({ enabled: true, status: "unsupported" });
    render(panel([message()]));
    expect(speak).not.toHaveBeenCalled();
  });

  it("strips fenced code and caps the spoken length", () => {
    const long = `${"word ".repeat(120)}\`\`\`python\nprint("hi")\n\`\`\``;
    render(panel([message({ text: long })]));

    const spoken = speak.mock.calls[0]?.[0] as string;
    expect(spoken.length).toBeLessThanOrEqual(400);
    expect(spoken).not.toContain("```");
    expect(spoken).not.toContain('print("hi")');
  });

  it("still renders every on-screen message when narration is off", () => {
    install({ enabled: false });
    render(panel([message({ line: 3, revealCode: "if n == 0:" })]));
    expect(screen.getByText("Look at the name on the left.")).toBeInTheDocument();
    expect(screen.getByText("Look at line 3.")).toBeInTheDocument();
    expect(screen.getByText("if n == 0:")).toBeInTheDocument();
  });
});
