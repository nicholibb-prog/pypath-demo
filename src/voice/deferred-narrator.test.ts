import { describe, expect, it, vi } from "vitest";
import { DeferredNarrator } from "./deferred-narrator";
import type { Narrator, NarratorEvent, NarratorListener } from "./types";

function fakeNarrator() {
  const listeners = new Set<NarratorListener>();
  const calls: string[] = [];
  const narrator: Narrator = {
    status: () => "ready",
    available: () => true,
    voices: () => [{ id: "en-1", label: "Samantha", lang: "en-US", local: true }],
    setEngine: (engine) => void calls.push(`engine ${engine}`),
    setAllowOnlineVoices: (allow) => void calls.push(`online ${allow}`),
    setVoice: (id) => void calls.push(`voice ${id}`),
    setRate: (rate) => void calls.push(`rate ${rate}`),
    speak: (text, id) => {
      calls.push(`speak ${text}`);
      for (const listener of listeners) listener({ type: "end", id });
    },
    cancel: () => void calls.push("cancel"),
    pause: () => undefined,
    resume: () => undefined,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    dispose: () => void calls.push("dispose"),
  };
  return { narrator, calls };
}

describe("DeferredNarrator", () => {
  it("loads nothing until sound is wanted", () => {
    const load = vi.fn();
    const deferred = new DeferredNarrator(load, true);
    deferred.setRate(1.5);
    deferred.setVoice("en-1");
    expect(deferred.status()).toBe("ready");
    expect(load).not.toHaveBeenCalled();
  });

  it("applies the remembered settings first, then speaks only the latest line", async () => {
    const { narrator, calls } = fakeNarrator();
    const load = vi.fn(async () => narrator);
    const deferred = new DeferredNarrator(load, true);
    const events: NarratorEvent[] = [];
    deferred.subscribe((event) => events.push(event));
    deferred.setAllowOnlineVoices(true);
    deferred.setVoice("en-1");
    deferred.setRate(1.5);
    deferred.speak("first", "a");
    deferred.speak("second", "b");
    await vi.waitFor(() => expect(events.at(-1)).toEqual({ type: "end", id: "b" }));
    expect(load).toHaveBeenCalledTimes(1);
    expect(calls).toEqual(["engine system", "online true", "voice en-1", "rate 1.5", "speak second"]);
    expect(deferred.voices()).toHaveLength(1);
  });

  it("does not speak a line that was cancelled while loading", async () => {
    const { narrator, calls } = fakeNarrator();
    const deferred = new DeferredNarrator(async () => narrator, true);
    deferred.speak("hello", "a");
    deferred.cancel();
    await vi.waitFor(() => expect(deferred.voices()).toHaveLength(1));
    expect(calls).not.toContain("speak hello");
  });

  it("reports a failed load, so the tour moves on, and can try again", async () => {
    const { narrator, calls } = fakeNarrator();
    const load = vi.fn<() => Promise<Narrator>>().mockRejectedValueOnce(new Error("offline")).mockResolvedValue(narrator);
    const deferred = new DeferredNarrator(load, true);
    const events: NarratorEvent[] = [];
    deferred.subscribe((event) => events.push(event));
    deferred.speak("hello", "a");
    await vi.waitFor(() => expect(events).toEqual([{ type: "error", id: "a", reason: "load-failed" }]));
    deferred.speak("again", "b");
    await vi.waitFor(() => expect(calls).toContain("speak again"));
  });
});
