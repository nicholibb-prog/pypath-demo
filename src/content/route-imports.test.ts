import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { DRILLS } from "./drills";
import { loadContentShell } from "./pack";
import { REFERENCE } from "./reference";

function pageSource(name: string): string {
  return readFileSync(path.join(process.cwd(), "src", "pages", `${name}.tsx`), "utf8");
}

describe("route content imports", () => {
  it("keeps reference cards identical to the content shell", () => {
    expect(REFERENCE).toBe(loadContentShell().reference);
    expect(REFERENCE.length).toBeGreaterThan(10);
  });

  it("keeps drills identical to the content shell", () => {
    expect(DRILLS).toBe(loadContentShell().drills);
    expect(DRILLS.length).toBeGreaterThan(0);
  });

  it("loads the reference page from the reference module", () => {
    const src = pageSource("Reference");
    expect(src).toContain("../content/reference");
    expect(src).not.toContain("../content/pack");
  });

  it("loads practice drills without the content pack", () => {
    const src = pageSource("Practice");
    expect(src).toContain("../content/drills");
    expect(src).not.toContain("../content/pack");
  });
});
