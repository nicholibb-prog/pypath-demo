import { afterEach, describe, expect, it, vi } from "vitest";
import { applyTheme, useReducedMotion } from "./theme";

function mockScheme(matches: boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }));
}

describe("theme", () => {
  afterEach(() => {
    document.documentElement.classList.remove("dark", "reduce-motion");
    vi.unstubAllGlobals();
  });

  it("follows the system scheme only when theme is system", () => {
    mockScheme(true);
    applyTheme("system");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    applyTheme("light");
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    mockScheme(false);
    applyTheme("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    applyTheme("system");
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });

  it("toggles the reduce-motion class", () => {
    useReducedMotion(true);
    expect(document.documentElement.classList.contains("reduce-motion")).toBe(true);
    useReducedMotion(false);
    expect(document.documentElement.classList.contains("reduce-motion")).toBe(false);
  });
});
