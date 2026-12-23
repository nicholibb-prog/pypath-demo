import { describe, expect, it } from "vitest";
import { createSaveSequencer } from "./save-queue";

describe("createSaveSequencer", () => {
  it("runs saves one at a time in call order", async () => {
    const events: string[] = [];
    const enqueue = createSaveSequencer(async (name: string) => {
      events.push(`start:${name}`);
      await new Promise((resolve) => setTimeout(resolve, name === "a" ? 20 : 1));
      events.push(`end:${name}`);
    });
    await Promise.all([enqueue("a"), enqueue("b")]);
    expect(events).toEqual(["start:a", "end:a", "start:b", "end:b"]);
  });

  it("keeps later saves running after an earlier save fails", async () => {
    const seen: string[] = [];
    const enqueue = createSaveSequencer(async (name: string) => {
      if (name === "a") throw new Error("disk");
      seen.push(name);
    });
    await expect(enqueue("a")).rejects.toThrow("disk");
    await enqueue("b");
    expect(seen).toEqual(["b"]);
  });
});
