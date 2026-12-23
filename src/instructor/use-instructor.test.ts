import { createElement } from "react";
import type { ReactNode } from "react";
import { act, renderHook } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Narrator, NarratorEvent, NarratorListener, VoiceOption, VoiceStatus } from "../voice/types";

const mocked = vi.hoisted(() => ({
  voice: null as unknown,
}));

vi.mock("../voice", () => ({ useNarrator: () => mocked.voice }));

import { useInstructor } from "./useInstructor";

interface FakeNarrator {
  narrator: Narrator;
  emit: (event: NarratorEvent) => void;
  speak: ReturnType<typeof vi.fn>;
  cancel: ReturnType<typeof vi.fn>;
}

function createFakeNarrator(): FakeNarrator {
  const listeners = new Set<NarratorListener>();
  const speak = vi.fn();
  const cancel = vi.fn();
  const narrator: Narrator = {
    status: (): VoiceStatus => "ready",
    available: () => true,
    voices: (): VoiceOption[] => [],
    setVoice: () => {},
    setRate: () => {},
    speak,
    cancel,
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
  return {
    narrator,
    emit: (event: NarratorEvent) => {
      for (const listener of [...listeners]) listener(event);
    },
    speak,
    cancel,
  };
}

function install(fake: FakeNarrator): void {
  mocked.voice = {
    narrator: fake.narrator,
    prefs: { enabled: true, voiceId: null, rate: 1 },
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

let fake: FakeNarrator;

beforeEach(() => {
  fake = createFakeNarrator();
  install(fake);
});

describe("useInstructor", () => {
  it("starts idle and inactive", () => {
    const { result } = renderAt("/today");
    expect(result.current.state.phase).toBe("idle");
    expect(result.current.state.index).toBe(-1);
    expect(result.current.state.total).toBe(0);
    expect(result.current.active).toBe(false);
  });

  it("picks the steps for the current route at start() and enters step 0", () => {
    const today = renderAt("/today");
    act(() => today.result.current.start());
    expect(today.result.current.state.index).toBe(0);
    expect(today.result.current.state.step?.id).toBe("welcome");
    // /today has nav, today-card, and speak anchors only.
    expect(today.result.current.state.total).toBe(5);
    expect(today.result.current.active).toBe(true);

    const learn = renderAt("/learn/3");
    act(() => learn.result.current.start());
    // /learn adds the tutor steps as well.
    expect(learn.result.current.state.total).toBe(6);
    expect(learn.result.current.state.step?.id).toBe("welcome");
  });

  it("moves forward with next() and back with back()", () => {
    const { result } = renderAt("/today");
    act(() => result.current.start());
    act(() => result.current.next());
    expect(result.current.state.index).toBe(1);
    expect(result.current.state.step?.id).toBe("thirty-day-path");

    act(() => result.current.back());
    expect(result.current.state.index).toBe(0);
    expect(result.current.state.step?.id).toBe("welcome");

    // Already at the first step: back() is a no-op, not a crash.
    act(() => result.current.back());
    expect(result.current.state.index).toBe(0);
  });

  it("deactivates after skipAll()", () => {
    const { result } = renderAt("/today");
    act(() => result.current.start());
    expect(result.current.active).toBe(true);
    act(() => result.current.skipAll());
    expect(result.current.state.phase).toBe("done");
    expect(result.current.active).toBe(false);
    expect(result.current.state.step).toBeNull();
  });

  it("unlocks a narration-gated step when the matching narrator end arrives", () => {
    const { result } = renderAt("/learn");
    act(() => result.current.start());
    act(() => result.current.next());
    act(() => result.current.next());

    expect(result.current.state.step?.id).toBe("real-mistakes");
    expect(result.current.state.phase).toBe("narrating");

    const spokenId = fake.speak.mock.calls.at(-1)?.[1] as string;
    expect(spokenId).toContain("real-mistakes");

    act(() => fake.emit({ type: "end", id: spokenId }));
    expect(result.current.state.phase).toBe("ready");
  });

  it("ignores a stale narration event id", () => {
    const { result } = renderAt("/learn");
    act(() => result.current.start());
    act(() => result.current.next());
    act(() => result.current.next());
    expect(result.current.state.phase).toBe("narrating");

    act(() => fake.emit({ type: "end", id: "999:not-the-live-step" }));
    expect(result.current.state.phase).toBe("narrating");

    // An id from an earlier utterance is stale too.
    act(() => fake.emit({ type: "end", id: "1:welcome" }));
    expect(result.current.state.phase).toBe("narrating");

    const spokenId = fake.speak.mock.calls.at(-1)?.[1] as string;
    act(() => fake.emit({ type: "end", id: spokenId }));
    expect(result.current.state.phase).toBe("ready");
  });
});
