import { createElement } from "react";
import type { ReactNode } from "react";
import { act, renderHook } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Narrator, NarratorEvent, NarratorListener, VoiceOption, VoiceStatus } from "../voice/types";

/**
 * Regression tests for the review's finding B1: the tour spoke the welcome
 * step out loud on a fresh install while the shell button read "Sound off".
 * Narration off now means captions-only, in both directions.
 */

const mocked = vi.hoisted(() => ({ voice: null as unknown }));

vi.mock("../voice", () => ({ useNarrator: () => mocked.voice }));

import { useInstructor } from "./useInstructor";

function createFakeNarrator() {
  const listeners = new Set<NarratorListener>();
  const speak = vi.fn();
  const narrator: Narrator = {
    status: (): VoiceStatus => "ready",
    available: () => true,
    voices: (): VoiceOption[] => [],
    setVoice: () => {},
    setRate: () => {},
    speak,
    cancel: vi.fn(),
    pause: () => {},
    resume: () => {},
    subscribe: (listener: NarratorListener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    dispose: () => {
      listeners.clear();
    },
  };
  const emit = (event: NarratorEvent) => {
    for (const listener of [...listeners]) listener(event);
  };
  return { narrator, speak, emit };
}

function install(enabled: boolean, narrator: Narrator) {
  mocked.voice = {
    narrator,
    prefs: { enabled, voiceId: null, rate: 1 },
    setPrefs: vi.fn(),
    voices: [],
    status: "ready" as VoiceStatus,
  };
}

function renderAt(path: string) {
  const wrapper = ({ children }: { children: ReactNode }) =>
    createElement(MemoryRouter, { initialEntries: [path] }, children);
  return renderHook(() => useInstructor(), { wrapper });
}

let fake: ReturnType<typeof createFakeNarrator>;

beforeEach(() => {
  fake = createFakeNarrator();
});

describe("useInstructor narration preference", () => {
  it("never speaks the first step when narration is off", () => {
    install(false, fake.narrator);
    const { result } = renderAt("/today");
    act(() => result.current.start());

    expect(fake.speak).not.toHaveBeenCalled();
    expect(result.current.state.captionsOnly).toBe(true);
    // Still usable: the step is not gated on audio that will never arrive.
    expect(result.current.state.phase).toBe("ready");
  });

  it("speaks the first step when narration is on", () => {
    install(true, fake.narrator);
    const { result } = renderAt("/today");
    act(() => result.current.start());

    expect(fake.speak).toHaveBeenCalledTimes(1);
    expect(result.current.state.captionsOnly).toBe(false);
  });

  it("stays silent when narration is turned off mid-tour", () => {
    install(true, fake.narrator);
    const { result, rerender } = renderAt("/today");
    act(() => result.current.start());
    expect(fake.speak).toHaveBeenCalledTimes(1);

    install(false, fake.narrator);
    rerender();

    act(() => result.current.next());
    expect(fake.speak).toHaveBeenCalledTimes(1);
    expect(result.current.state.captionsOnly).toBe(true);
  });
});
