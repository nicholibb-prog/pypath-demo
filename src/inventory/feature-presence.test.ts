import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { DAY_SUMMARIES } from "../content/day-index";
import { loadContent } from "../content/pack";
import { FALLBACK_COPY } from "../runner/fallback";
import { PROJECT_TIMEOUT_MS, PYODIDE_VERSION } from "../runner/constants";
import { PRODUCTION_HEADERS } from "../../security-headers";

const root = process.cwd();

function read(rel: string): string {
  return readFileSync(resolve(root, rel), "utf8");
}

const EXERCISE_KINDS = [
  "predict",
  "mcq",
  "explain",
  "completion",
  "parsons",
  "fix-bug",
  "blank",
  "trace",
  "modify",
] as const;

const ROUTES = [
  "/onboarding",
  "/today",
  "/learn/:dayId",
  "/roadmap",
  "/practice",
  "/projects",
  "/progress",
  "/reference",
  "/settings",
];

describe("feature presence", () => {
  it("keeps the learner routes", () => {
    const app = read("src/App.tsx");
    for (const route of ROUTES) {
      expect(app, route).toContain(`path="${route}"`);
    }
  });

  it("keeps primary navigation destinations", () => {
    const layout = read("src/components/Layout.tsx");
    for (const path of ["/today", "/roadmap", "/practice", "/projects", "/progress", "/reference", "/settings"]) {
      expect(layout).toContain(`to: "${path}"`);
    }
    expect(layout).toContain("Skip to content");
  });

  it("keeps every exercise kind in the schema and in the 30-day pack", async () => {
    const schema = read("src/content/schema.ts");
    for (const kind of EXERCISE_KINDS) {
      expect(schema).toContain(`"${kind}"`);
    }
    const pack = await loadContent();
    expect(pack.days).toHaveLength(30);
    expect(pack.misconceptions.length).toBeGreaterThanOrEqual(40);
    expect(pack.reference.length).toBeGreaterThanOrEqual(20);
    expect(pack.drills.length).toBeGreaterThanOrEqual(10);
    const seen = new Set<string>();
    const visit = (kind: string) => seen.add(kind);
    for (const day of pack.days) {
      for (const ex of [
        ...day.warmup,
        day.see.predict,
        ...day.see.investigate,
        ...day.try,
        day.makeItYours,
        ...day.recap.masteryCheck,
        ...(day.levelUp ?? []),
      ]) {
        visit(ex.kind);
      }
    }
    for (const drill of pack.drills) visit(drill.kind);
    for (const kind of EXERCISE_KINDS) {
      expect(seen.has(kind), kind).toBe(true);
    }
  });

  it("keeps the day-kind map: 3 projects, 3 capstones, 4 checkpoints", () => {
    expect(DAY_SUMMARIES.filter((d) => d.kind === "project").map((d) => d.id)).toEqual([6, 13, 20]);
    expect(DAY_SUMMARIES.filter((d) => d.kind === "capstone").map((d) => d.id)).toEqual([27, 28, 29]);
    expect(DAY_SUMMARIES.filter((d) => d.checkpoint).map((d) => d.id)).toEqual([7, 14, 21, 30]);
    expect(DAY_SUMMARIES.filter((d) => d.kind === "lesson")).toHaveLength(20);
  });

  it("keeps the Day 14 transfer the renewals still call missing", async () => {
    const day = (await loadContent()).days.find((d) => d.id === 14);
    const flagged = [day?.makeItYours, ...(day?.try ?? []), ...(day?.levelUp ?? [])].filter((ex) => ex?.isTransfer);
    expect(flagged.length).toBeGreaterThan(0);
  });

  it("keeps settings, export, and the canonical origin", () => {
    const settings = read("src/pages/Settings.tsx");
    for (const label of [
      "Export JSON",
      "Import JSON",
      "Reset all progress",
      "Learning pace",
      "Calm",
      "Push",
      "Turn on a browser reminder",
      "Stronger contrast",
      "Extra screen-reader hints",
      "Continue from a later day",
    ]) {
      expect(settings).toContain(label);
    }
    const skip = read("src/components/SkipAhead.tsx");
    expect(skip).toContain("Mark earlier days complete");
    expect(skip).toContain("Set this to 3 if you already finished Days 1 and 2.");
    expect(read("src/pages/Today.tsx")).toContain("Already finished earlier days?");
    const pkg = JSON.parse(read("package.json")) as { scripts: Record<string, string> };
    expect(pkg.scripts.start).toContain("127.0.0.1");
    expect(pkg.scripts.start).toContain("4173");
    expect(pkg.scripts.test).toContain("vitest");
    expect(pkg.scripts.lint).toContain("eslint");
    expect(pkg.scripts.e2e).toContain("playwright");
    expect(read("start-pypath.cmd")).toContain("http://127.0.0.1:4173");
    expect(read("README.md")).toContain("http://127.0.0.1:4173");
    expect(read("README.md")).toContain("Export JSON");
  });

  it("keeps IndexedDB and localStorage keys", () => {
    const store = read("src/learner/store.ts");
    expect(read("src/learner/kv.ts")).toContain('const DB_NAME = "pypath"');
    expect(store).toContain('model: "learner.v1"');
    expect(store).toContain('const LS_PREFIX = "pypath."');
    expect(read("src/lib/clear-onboarding-draft.ts")).toContain("pypath.onboarding.draft.v1");
  });

  it("keeps the runner fallback sentence and the project timeout constant", () => {
    expect(FALLBACK_COPY).toMatch(/Prediction questions, Parsons puzzles, traces, and explanations still work/);
    expect(PYODIDE_VERSION).toBe("0.27.7");
    expect(PROJECT_TIMEOUT_MS).toBe(10_000);
    const headers = PRODUCTION_HEADERS["Content-Security-Policy"] ?? "";
    expect(headers).toContain("script-src 'self' 'wasm-unsafe-eval'");
    expect(headers).not.toContain("cdn.jsdelivr.net");
    expect(PRODUCTION_HEADERS["Strict-Transport-Security"]).toMatch(/max-age=/);
    expect(PRODUCTION_HEADERS["Cross-Origin-Opener-Policy"]).toBe("same-origin");
    expect(PRODUCTION_HEADERS["Cross-Origin-Embedder-Policy"]).toBe("credentialless");
  });
});
