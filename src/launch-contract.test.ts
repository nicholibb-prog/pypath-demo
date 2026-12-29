import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const pkg = JSON.parse(readFileSync("package.json", "utf8")) as {
  engines: { node: string };
  scripts: Record<string, string>;
};

const origin = "http://127.0.0.1:4173";

function linesOf(path: string) {
  return readFileSync(path, "utf8").replace(/\r\n/g, "\n").split("\n");
}

function lineNumber(lines: string[], exact: string) {
  const at = lines.findIndex((line) => line === exact);
  expect(at, exact).toBeGreaterThanOrEqual(0);
  return at;
}

function indexInOrder(text: string, parts: string[]) {
  let from = 0;
  for (const part of parts) {
    const at = text.indexOf(part, from);
    expect(at, part).toBeGreaterThanOrEqual(0);
    from = at + part.length;
  }
}

describe("local launch contract", () => {
  it("binds npm start, dev, and preview to 127.0.0.1:4173", () => {
    for (const name of ["start", "dev"] as const) {
      expect(pkg.scripts[name]).toBe("vite --host 127.0.0.1 --port 4173 --strictPort");
    }
    expect(pkg.scripts.preview).toBe("vite preview --host 127.0.0.1 --port 4173 --strictPort");
    expect(pkg.scripts["clean-install"]).toBe("npm ci && npm run build && npm run preview");
    // Vitest 5 is the strictest tool here. .nvmrc is what CI installs.
    expect(pkg.engines.node).toBe("^22.12.0 || ^24.0.0 || >=26.0.0");
    expect(readFileSync(".nvmrc", "utf8").trim()).toBe("22");
  });

  it("installs with a plain npm ci, with no hidden setting in CI", () => {
    // Without it the install script of an optional voice package stops on Linux x64. Nothing else may go in this file.
    const settings = linesOf(".npmrc").filter((line) => line && !line.startsWith("#"));
    expect(settings).toEqual(["onnxruntime-node-install-cuda=skip"]);
    expect(readFileSync(".github/workflows/ci.yml", "utf8")).not.toMatch(/ONNXRUNTIME/i);
  });

  it("builds for the same browsers as before, not for newer ones only", () => {
    expect(readFileSync("vite.config.ts", "utf8")).not.toMatch(/^\s*(?:css)?target:/im);
  });

  it("keeps Netlify and Vercel deploy fallbacks", () => {
    const netlify = readFileSync("netlify.toml", "utf8");
    const vercel = readFileSync("vercel.json", "utf8");
    expect(netlify).toContain("[[redirects]]");
    expect(netlify).toContain('to = "/index.html"');
    expect(netlify).toContain("status = 200");
    expect(vercel).toContain('"rewrites"');
    expect(vercel).toContain('"/index.html"');
  });

  it("names build:pages as the only build for GitHub Pages", () => {
    for (const file of ["README.md", "docs/INSTALL.md"]) {
      const text = readFileSync(file, "utf8");
      expect(text, file).toContain("npm run build:pages");
      expect(text, file).not.toMatch(/VITE_BASE=\S+ npm run build(?!:pages)/);
    }
  });

  it("starts the dev server from start-pypath.cmd at the canonical URL", () => {
    const lines = linesOf("start-pypath.cmd");
    const text = lines.join("\n");
    expect(text).toContain(origin);
    const dryGoto = lineNumber(lines, 'if /I "%~1"=="--dry-run" goto :dryrun');
    const callStart = lineNumber(lines, "call npm start");
    const dryLabel = lineNumber(lines, ":dryrun");
    expect(dryGoto).toBeLessThan(callStart);
    expect(dryLabel).toBeGreaterThan(callStart);
    const dryExit = lines.findIndex((line, index) => index > dryLabel && line === "exit /b 0");
    expect(dryExit).toBeGreaterThan(dryLabel);
    const dryBlock = lines.slice(dryLabel, dryExit).join("\n");
    expect(dryBlock).toContain("npm start");
    expect(dryBlock).not.toContain("call npm");
    expect(text).toContain("rebuild-pypath.cmd");
  });

  it("runs npm ci, build, then preview from the clean-install scripts", () => {
    const lines = linesOf("scripts/clean-install.cmd");
    const text = lines.join("\n");
    const sh = readFileSync("scripts/clean-install.sh", "utf8");
    const rebuild = readFileSync("rebuild-pypath.cmd", "utf8");

    const ci = lineNumber(lines, "call npm ci");
    const build = lineNumber(lines, "call npm run build");
    const preview = lineNumber(lines, "call npm run preview");
    expect(ci).toBeLessThan(build);
    expect(build).toBeLessThan(preview);
    expect(text).toContain(origin);
    const dryLabel = lineNumber(lines, ":dryrun");
    const dryExit = lines.findIndex((line, index) => index > dryLabel && line === "exit /b 0");
    const dryBlock = lines.slice(dryLabel, dryExit).join("\n");
    indexInOrder(dryBlock, ["npm ci", "npm run build", "npm run preview"]);
    expect(dryBlock).not.toContain("call npm");

    const shDryEnd = sh.indexOf("exit 0");
    expect(shDryEnd).toBeGreaterThan(sh.indexOf("--dry-run"));
    indexInOrder(sh.slice(0, shDryEnd), ["npm ci", "npm run build", "npm run preview"]);
    indexInOrder(sh.slice(shDryEnd), ["npm ci", "npm run build", "npm run preview"]);
    expect(sh).toContain(origin);

    expect(rebuild.replace(/\r\n/g, "\n")).toContain("scripts\\clean-install.cmd");
    expect(rebuild).toContain("%*");
  });

  it("documents the same commands the scripts run", () => {
    const doc = readFileSync("docs/INSTALL.md", "utf8");
    expect(doc).toContain(origin);
    expect(doc).toContain("npm start");
    indexInOrder(doc, ["npm ci", "npm run build", "npm run preview"]);
    for (const file of ["start-pypath.cmd", "rebuild-pypath.cmd", "scripts/clean-install.sh", "netlify.toml", "vercel.json"]) {
      expect(doc).toContain(file);
      expect(existsSync(file), file).toBe(true);
    }
    expect(doc).not.toMatch(/api[_-]?key|secret|password|token/i);
  });

  it("only sends people to install notes that exist, and names nobody's computer", () => {
    for (const script of ["start-pypath.cmd", "rebuild-pypath.cmd", "scripts/clean-install.cmd", "scripts/clean-install.sh"]) {
      const text = readFileSync(script, "utf8");
      for (const [, name] of text.matchAll(/docs[\\/]([^\r\n"]*?\.md)/g)) {
        expect(existsSync(`docs/${name}`), `${script} points to docs/${name}`).toBe(true);
      }
      expect(text, script).not.toMatch(/Expected PC|hostname/i);
    }
  });
});
