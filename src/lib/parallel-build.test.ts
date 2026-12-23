import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

function policy(): {
  a: number;
  b: boolean;
  c: number;
  d: number;
  e: boolean;
} {
  const out = execFileSync(
    process.execPath,
    [
      "--input-type=module",
      "-e",
      `import { combineExitCodes, shouldDiscardDist } from "./scripts/parallel-build.mjs";
       console.log(JSON.stringify({
         a: combineExitCodes(2, 0),
         b: shouldDiscardDist(2),
         c: combineExitCodes(0, 0),
         d: combineExitCodes(0, 1),
         e: shouldDiscardDist(0),
       }));`,
    ],
    { cwd: process.cwd(), encoding: "utf8" },
  );
  return JSON.parse(out) as { a: number; b: boolean; c: number; d: number; e: boolean };
}

describe("parallel production build", () => {
  it("fails the build when typecheck fails even if Vite succeeded", () => {
    const result = policy();
    expect(result.a).toBe(2);
    expect(result.b).toBe(true);
  });

  it("keeps Vite's exit code when typecheck passed", () => {
    const result = policy();
    expect(result.c).toBe(0);
    expect(result.d).toBe(1);
    expect(result.e).toBe(false);
  });

  it("still runs tsc -b and vite build", () => {
    const src = readFileSync(path.join(process.cwd(), "scripts", "parallel-build.mjs"), "utf8");
    expect(src).toContain('"typescript", "lib", "tsc.js"');
    expect(src).toContain('"-b"');
    expect(src).toContain('"vite", "bin", "vite.js"');
    expect(src).toContain('"build"');
  });
});
