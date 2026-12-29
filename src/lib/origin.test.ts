import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CANONICAL_ORIGIN, describeOriginMismatch } from "./origin";

describe("canonical origin", () => {
  it("stays on http://127.0.0.1:4173", () => {
    expect(CANONICAL_ORIGIN).toBe("http://127.0.0.1:4173");
    const vite = readFileSync("vite.config.ts", "utf8");
    const playwright = readFileSync("playwright.config.ts", "utf8");
    const pkg = readFileSync("package.json", "utf8");
    const starter = readFileSync("start-pypath.cmd", "utf8");
    for (const source of [vite, playwright, pkg, starter]) {
      expect(source).toContain("127.0.0.1");
      expect(source).toContain("4173");
    }
    expect(vite).toContain('host: "127.0.0.1"');
    expect(vite).toContain("port: 4173");
    expect(vite).toContain("strictPort: true");
  });
});

describe("describeOriginMismatch", () => {
  it("is quiet on the canonical origin, including a path", () => {
    expect(describeOriginMismatch("http://127.0.0.1:4173/")).toBeNull();
    expect(describeOriginMismatch("http://127.0.0.1:4173/settings")).toBeNull();
    expect(describeOriginMismatch("http://127.0.0.1:4173/learn/1?step=try")).toBeNull();
  });

  it("warns for localhost, the wrong port, and https", () => {
    for (const href of ["http://localhost:4173/", "http://127.0.0.1:5173/", "https://127.0.0.1:4173/", "http://[::1]:4173/"]) {
      const message = describeOriginMismatch(href);
      expect(message).toBeTruthy();
      expect(message).toContain("http://127.0.0.1:4173");
    }
  });

  it("is quiet on a hosted copy", () => {
    expect(describeOriginMismatch("https://nicholibb-prog.github.io/pypath-demo/today")).toBeNull();
  });

  it("warns when the address cannot be parsed", () => {
    expect(describeOriginMismatch("not a url")).toContain("http://127.0.0.1:4173");
  });
});
