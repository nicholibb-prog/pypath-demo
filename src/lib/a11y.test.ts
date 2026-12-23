import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { applyA11y, contrastRatio } from "./a11y";

function cssVars(css: string, selector: string): Record<string, string> {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const body = css.match(new RegExp(`${escaped}\\s*\\{([^}]*)\\}`))?.[1] ?? "";
  const out: Record<string, string> = {};
  for (const match of body.matchAll(/(--[\w-]+)\s*:\s*(#[0-9a-fA-F]{6})/g)) {
    out[match[1]!] = match[2]!;
  }
  return out;
}

describe("applyA11y", () => {
  it("puts text size, contrast, motion, and screen-reader hints on the document", () => {
    applyA11y(
      { fontScale: 1.3, reducedMotion: true, highContrast: true, screenReaderHints: true },
      false,
    );
    const root = document.documentElement;
    expect(root.style.getPropertyValue("--font-scale")).toBe("1.3");
    expect(root.classList.contains("reduce-motion")).toBe(true);
    expect(root.classList.contains("high-contrast")).toBe(true);
    expect(root.classList.contains("sr-hints")).toBe(true);
  });

  it("keeps text and code-gutter tokens at WCAG AA", () => {
    const css = readFileSync(resolve("src/index.css"), "utf8");
    const light = cssVars(css, ":root");
    const dark = cssVars(css, ".dark");
    const contrast = cssVars(css, ".high-contrast");
    const pairs: Array<[string, string, string]> = [
      [light["--link"]!, light["--bg"]!, "link on light background"],
      [light["--link"]!, light["--bg-elev"]!, "link on light card"],
      [dark["--link"]!, dark["--bg"]!, "link on dark background"],
      [dark["--link"]!, dark["--bg-elev"]!, "link on dark card"],
      [light["--ok"]!, light["--bg-elev"]!, "success text on light card"],
      [dark["--ok"]!, dark["--bg-elev"]!, "success text on dark card"],
      [light["--amber"]!, light["--bg-elev"]!, "warning text on light card"],
      [dark["--amber"]!, dark["--bg-elev"]!, "warning text on dark card"],
      [light["--muted"]!, light["--bg"]!, "muted text on light background"],
      [dark["--muted"]!, dark["--bg"]!, "muted text on dark background"],
      [light["--code-gutter"]!, light["--code-bg"]!, "code line numbers"],
      [contrast["--link"]!, "#ffffff", "high contrast link"],
      [light["--focus"]!, light["--bg"]!, "focus ring on light"],
      [dark["--focus"]!, dark["--bg"]!, "focus ring on dark"],
    ];
    for (const [fg, bg, label] of pairs) {
      expect(contrastRatio(fg, bg), label).toBeGreaterThanOrEqual(4.5);
    }
    expect(contrastRatio(light["--muted"]!, light["--code-bg"]!)).toBeLessThan(4.5);
    expect(css).toContain("font-size: calc(16px * var(--font-scale, 1))");
    expect(css).toContain(".bg-ink-950 .muted");
  });

  it("honors prefers-reduced-motion even when the checkbox is off", () => {
    applyA11y(
      { fontScale: 1, reducedMotion: false, highContrast: false, screenReaderHints: false },
      true,
    );
    const root = document.documentElement;
    expect(root.classList.contains("reduce-motion")).toBe(true);
    expect(root.classList.contains("high-contrast")).toBe(false);
    expect(root.classList.contains("sr-hints")).toBe(false);
  });
});
