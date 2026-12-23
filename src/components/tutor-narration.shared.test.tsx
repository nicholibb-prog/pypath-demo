import { render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TutorMessage } from "../interfaces/tutor";
import type { VoiceStatus } from "../voice/types";
import { TutorPanel } from "./TutorPanel";
import { resetSpokenLog } from "../voice/spoken-log";

/**
 * Regression test for the review's finding B4.
 *
 * Lesson mounts a second TutorPanel inside its mobile dialog, so at phone
 * widths two panels exist at once. A per-instance "already spoken" ref let both
 * speak the newest message, and a remount replayed it. The record is module
 * scope now, so one message is spoken once no matter how many panels mount.
 */

const mocked = vi.hoisted(() => ({ voice: null as unknown }));

vi.mock("../voice", () => ({ useNarrator: () => mocked.voice }));

const speak = vi.fn();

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
  resetSpokenLog();
  mocked.voice = {
    narrator: { speak },
    prefs: { enabled: true, voiceId: null, rate: 1 },
    setPrefs: vi.fn(),
    voices: [],
    status: "ready" as VoiceStatus,
  };
});

describe("TutorPanel shared narration record", () => {
  it("speaks a message once when two panels are mounted", () => {
    const messages = [message()];
    render(
      <div>
        {panel(messages)}
        {panel(messages)}
      </div>,
    );
    expect(speak).toHaveBeenCalledTimes(1);
  });

  it("does not replay the message on a remount", () => {
    const messages = [message()];
    const first = render(panel(messages));
    expect(speak).toHaveBeenCalledTimes(1);

    first.unmount();
    render(panel(messages));
    expect(speak).toHaveBeenCalledTimes(1);
  });

  it("still speaks a genuinely new message", () => {
    const first = render(panel([message()]));
    expect(speak).toHaveBeenCalledTimes(1);

    first.rerender(panel([message(), message({ id: "m2", at: "2026-10-05T12:00:05.000Z", text: "Try again." })]));
    expect(speak).toHaveBeenCalledTimes(2);
  });
});
