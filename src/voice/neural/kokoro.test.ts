import { describe, expect, it } from "vitest";
import { DEFAULT_KOKORO_VOICE, KOKORO_VOICES, onnxRuntimePath } from "./kokoro";

describe("onnxRuntimePath", () => {
  it("points at the same-origin /ort/ copy", () => {
    expect(onnxRuntimePath("/")).toBe("/ort/");
    expect(onnxRuntimePath()).toBe("/ort/");
  });

  it("keeps a sub-path deploy working", () => {
    expect(onnxRuntimePath("/pypath/")).toBe("/pypath/ort/");
    expect(onnxRuntimePath("/pypath")).toBe("/pypath/ort/");
  });
});

describe("Kokoro voices", () => {
  it("offers a default voice that is in the list", () => {
    expect(KOKORO_VOICES.map((voice) => voice.id)).toContain(DEFAULT_KOKORO_VOICE);
  });

  it("labels every voice for the settings list", () => {
    for (const voice of KOKORO_VOICES) expect(voice.label.length).toBeGreaterThan(0);
  });
});
