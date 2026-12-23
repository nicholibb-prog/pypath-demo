import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DAY_SUMMARIES } from "../content/day-index";
import { loadContent } from "../content/pack";
import type { DayContent, Exercise, ExerciseKind } from "../interfaces/content";
import { ONBOARDING_DRAFT_KEY } from "../lib/onboarding-draft";
import { FALLBACK_COPY } from "../runner/fallback";

/** Learner-facing capabilities that must stay. Removing one fails this file. */
const EXERCISE_KINDS: ExerciseKind[] = [
  "predict",
  "mcq",
  "explain",
  "completion",
  "parsons",
  "fix-bug",
  "blank",
  "trace",
  "modify",
];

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

const NAV_LABELS = ["Today", "Roadmap", "Practice", "Projects", "Progress", "Reference", "Settings"];

function read(rel: string): string {
  return readFileSync(rel, "utf8");
}

function dayExercises(day: DayContent): Exercise[] {
  return [
    ...day.warmup,
    day.see.predict,
    ...day.see.investigate,
    ...day.try,
    day.makeItYours,
    ...day.recap.masteryCheck,
    ...(day.levelUp ?? []),
  ];
}

describe("feature preservation", () => {
  it("keeps all 30 day files and every day kind", () => {
    expect(DAY_SUMMARIES).toHaveLength(30);
    for (let id = 1; id <= 30; id += 1) {
      const file = `src/content/days/day-${String(id).padStart(2, "0")}.ts`;
      expect(read(file), file).toContain(`id: ${id}`);
    }
    expect(new Set(DAY_SUMMARIES.map((d) => d.kind))).toEqual(
      new Set(["lesson", "project", "checkpoint", "capstone"]),
    );
    expect(DAY_SUMMARIES.filter((d) => d.kind === "project").map((d) => d.id)).toEqual([6, 13, 20]);
    expect(DAY_SUMMARIES.filter((d) => d.kind === "capstone").map((d) => d.id)).toEqual([27, 28, 29]);
    expect(DAY_SUMMARIES.filter((d) => d.checkpoint).map((d) => d.checkpoint)).toEqual(["d7", "d14", "d21", "d30"]);
  });

  it("keeps every exercise kind inside the 30-day pack", async () => {
    const pack = await loadContent();
    expect(pack.days).toHaveLength(30);
    expect(pack.drills.length).toBeGreaterThanOrEqual(10);
    expect(pack.reference.length).toBeGreaterThan(0);
    expect(pack.misconceptions.length).toBeGreaterThanOrEqual(40);

    const found = new Set<ExerciseKind>();
    for (const day of pack.days) {
      for (const exercise of dayExercises(day)) found.add(exercise.kind);
    }
    const missing = EXERCISE_KINDS.filter((kind) => !found.has(kind));
    expect(missing, `exercise kinds missing from day bodies: ${missing.join(", ")}`).toEqual([]);
  });

  it("keeps routes, nav, storage, and the Pyodide-down promise", () => {
    const app = read("src/App.tsx");
    for (const route of ROUTES) expect(app, route).toContain(`path="${route}"`);
    expect(app).toContain("Restoring your studio…");

    const layout = read("src/components/Layout.tsx");
    for (const label of NAV_LABELS) expect(layout, label).toContain(`label: "${label}"`);
    expect(layout).toContain("Skip to content");
    expect(layout).toContain('aria-label="Primary"');
    expect(layout).toContain('aria-label="Primary mobile"');
    expect(layout).toContain("30 days. One tutor.");

    const store = read("src/learner/store.ts");
    const record = read("src/learner/storage-record.ts");
    expect(read("src/learner/kv.ts")).toContain('const DB_NAME = "pypath"');
    expect(store).toContain('const LS_PREFIX = "pypath."');
    expect(store).toContain('model: "learner.v1"');
    expect(store).toContain('savedAt: "learner.v1.savedAt"');
    expect(store).toContain('backup: "learner.backup"');
    expect(store).toContain('quarantine: "learner.quarantine"');
    expect(store).toContain("pypath: 1");
    expect(store).toContain("canonicalOrigin");
    expect(record).toContain(
      'export const QUOTA_MESSAGE = "Storage is full. Export your progress, then free some space."',
    );
    expect(ONBOARDING_DRAFT_KEY).toBe("pypath.onboarding.draft.v1");

    expect(FALLBACK_COPY).toContain("Run is unavailable in this browser");
    expect(FALLBACK_COPY).toContain("Prediction questions, Parsons puzzles, traces, and explanations still work");
    expect(read("src/runner/pyodide-adapter.ts")).toContain("This browser blocked the Python worker");
  });

  it("keeps the settings, lesson, and shell copy learners already have", () => {
    const settings = read("src/pages/Settings.tsx");
    for (const label of ["Export JSON", "Import JSON", "Reset all progress", "Turn on a browser reminder"]) {
      expect(settings, label).toContain(label);
    }
    expect(settings).toContain("quotaError");
    expect(settings).toContain("Replace progress on this device with this file?");
    expect(settings).toContain("Imported. The progress that was on this device is saved as a backup.");
    expect(settings).toContain("Reset all progress on this device? Export first if you might want it back.");

    const lesson = read("src/pages/Lesson.tsx");
    expect(lesson).toContain("Mark day complete");
    expect(lesson).toContain("Predict what the example does. Run stays locked until you choose.");
    expect(lesson).toContain("tutorLog:");

    expect(read("src/pages/Onboarding.tsx")).toContain("Welcome to PyPath");
    expect(read("src/pages/Onboarding.tsx")).toContain("Start Day 1 — talk to the computer");
    expect(read("src/pages/Today.tsx")).toContain("Start today's mission");
    expect(read("src/pages/Today.tsx")).toContain("Continue where you left off");
    expect(read("src/pages/Today.tsx")).toContain("Already finished earlier days?");
    expect(read("src/pages/Settings.tsx")).toContain("Continue from a later day");
    expect(read("src/learner/path.ts")).toContain("A day ahead of the frontier is ignored");
    expect(read("src/components/ErrorBoundary.tsx")).toContain("Something broke on this screen");
    expect(read("src/pages/Progress.tsx")).toContain('["d7", "d14", "d21", "d30"]');
    expect(read("src/lib/labels.ts")).toContain('warmup: "Review"');
    expect(read("src/lib/labels.ts")).toContain('make: "Make it yours"');
    expect(read("README.md")).toContain("http://127.0.0.1:4173");
    expect(read("README.md")).toContain("Export JSON");
    expect(read("playwright.config.ts")).toContain("http://127.0.0.1:4173");
  });
});
