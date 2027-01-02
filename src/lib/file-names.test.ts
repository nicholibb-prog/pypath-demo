import { readdirSync } from "node:fs";
import { expect, it } from "vitest";

// Windows and macOS see Tour.tsx and tour.ts as one name, so an import can load the wrong file there.
it("no two source files differ only by capital letters", () => {
  const names = readdirSync("src", { recursive: true }).map((name) => String(name).replace(/\\/g, "/").replace(/\.tsx?$/, ""));
  const seen = new Map<string, string>();
  const clashes: string[] = [];
  for (const name of new Set(names)) {
    const other = seen.get(name.toLowerCase());
    if (other) clashes.push(`${other} and ${name}`);
    seen.set(name.toLowerCase(), name);
  }
  expect(clashes).toEqual([]);
});
