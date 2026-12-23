import type { LearnerModel, LearnerProfile } from "../interfaces/learner";
import { LEARNER_MODEL_VERSION } from "../interfaces/learner";
import { CANONICAL_ORIGIN } from "../lib/origin";
import { LearnerImportError, MAX_IMPORT_SIZE, migrateLearnerRecord, parseLearnerImport } from "./import-schema";
import { createLearner } from "./model";
import { normalizeLearnerModel } from "./pace";
import { emptyConcept } from "./scheduler";

const profile: LearnerProfile = {
  name: "Maya",
  dailyMinutes: 45,
  priorExperience: "none",
  interests: ["games"],
  goal: "automate chores",
  a11y: { fontScale: 1.15, reducedMotion: false, highContrast: false, screenReaderHints: true },
};

function learnerWithProgress(): LearnerModel {
  const now = new Date().toISOString();
  const model = createLearner(profile, ["print.basic"]);
  return {
    ...model,
    concepts: { ...model.concepts, "vars.assign": emptyConcept("vars.assign") },
    current: {
      dayId: 4,
      onboardingComplete: true,
      lesson: {
        dayId: 4,
        step: "make",
        completedExerciseIds: ["d4-try"],
        drafts: { "4:d4-make": "name = input()\nprint(name)" },
        answers: { "d4-predict": "3" },
        tutorLog: [{ at: now, role: "tutor", text: "Nice." }],
        startedAt: now,
        lastActiveAt: now,
        minutesSpent: 12,
        warmupDone: true,
        predictedExampleIds: [],
      },
    },
    checkpoints: { d7: { takenAt: now, passed: true, attempts: 1, skillBands: {}, scores: {} } },
    wins: [{ at: now, text: "First program" }],
    editorDrafts: { practice: "print('hi')" },
    projectFiles: { "notes.txt": "hello" },
    settings: { ...model.settings, codeFontSize: Number.NaN, reminderHour: 19 },
  };
}

function expectRejected(json: string) {
  expect(() => parseLearnerImport(json)).toThrow(LearnerImportError);
}

describe("parseLearnerImport", () => {
  it("accepts an app export round-trip", () => {
    const model = learnerWithProgress();
    const parsed = parseLearnerImport(JSON.stringify(model, null, 2));
    expect(parsed).toEqual(normalizeLearnerModel(JSON.parse(JSON.stringify(model))));
  });

  it("accepts a model saved before paceMode existed", () => {
    const model = createLearner(profile);
    const { paceMode: _omit, ...settings } = model.settings;
    const parsed = parseLearnerImport(JSON.stringify({ ...model, settings }));
    expect(parsed.settings).toEqual({ ...settings, paceMode: "calm" });
    expect(migrateLearnerRecord(JSON.parse(JSON.stringify({ ...model, settings }))).migrated).toBe(true);
  });

  it("keeps path slots and resume fields", () => {
    const model = learnerWithProgress();
    const active = {
      ...model.current.lesson!,
      tryIndex: 1,
      hintLevel: 2 as const,
      furthestStep: "make" as const,
      tutorLog: [{ at: model.current.lesson!.lastActiveAt, role: "tutor" as const, text: "Keep the colon.", kind: "clue" as const }],
    };
    const parked = {
      ...model.current.lesson!,
      dayId: 2,
      step: "see" as const,
      tryIndex: 0,
      hintLevel: 0 as const,
      furthestStep: "see" as const,
      drafts: { "2:d2-try": "print(2)" },
    };
    const withPath = {
      ...model,
      current: { ...model.current, lesson: active },
      path: {
        focusDayId: 4,
        completedDayIds: [1, 2, 3],
        lessons: {
          "2": parked,
          "4": active,
        },
      },
    };
    const parsed = parseLearnerImport(JSON.stringify(withPath));
    expect(parsed.path?.focusDayId).toBe(4);
    expect(parsed.path?.lessons["4"]?.tryIndex).toBe(1);
    expect(parsed.path?.lessons["4"]?.hintLevel).toBe(2);
    expect(parsed.path?.lessons["4"]?.furthestStep).toBe("make");
    expect(parsed.path?.lessons["4"]?.tutorLog[0]?.kind).toBe("clue");
    expect(parsed.path?.lessons["2"]?.drafts["2:d2-try"]).toBe("print(2)");
    expect(parsed.current.lesson?.step).toBe("make");
    expect(parsed.current.lesson?.tryIndex).toBe(1);
  });

  it("rejects unknown top-level keys", () => {
    const base = createLearner(profile);
    expectRejected(JSON.stringify({ ...base, futureField: [1] }));
    expectRejected(JSON.stringify({ ...base, admin: true }));
    expectRejected(JSON.stringify({ ...base, version: 2, extra: "nope" }));
  });

  it("rejects unknown keys on a concept and a lesson", () => {
    const base = learnerWithProgress();
    const conceptId = Object.keys(base.concepts)[0]!;
    const concepts = {
      ...base.concepts,
      [conceptId]: { ...base.concepts[conceptId], sneaky: true },
    };
    expectRejected(JSON.stringify({ ...base, concepts }));
    const lesson = { ...base.current.lesson!, extraStep: true };
    expectRejected(JSON.stringify({ ...base, current: { ...base.current, lesson } }));
  });

  it("rejects prototype-pollution payloads", () => {
    const base = createLearner(profile);
    const json = JSON.stringify(base);
    const payloads = [
      json.replace(/^\{/, '{"__proto__":{"polluted":true},'),
      json.replace(/^\{/, '{"constructor":{"prototype":{"polluted":true}},'),
      json.replace(/^\{/, '{"prototype":{"polluted":true},'),
      json.replace('"concepts":{}', '"concepts":{"__proto__":{"polluted":true}}'),
      json.replace('"wins":[]', '"wins":[{"__proto__":{"polluted":true},"at":"2026-01-01T00:00:00.000Z","text":"x"}]'),
    ];
    for (const payload of payloads) {
      expectRejected(payload);
      expect(({} as { polluted?: boolean }).polluted).toBeUndefined();
      expect((Object.prototype as { polluted?: boolean }).polluted).toBeUndefined();
    }
  });

  it("rejects invalid JSON and non-export files", () => {
    expectRejected("{not json");
    expectRejected(JSON.stringify({ empty: true }));
    expectRejected(JSON.stringify([1, 2, 3]));
    expectRejected("null");
  });

  it("rejects wrong-typed fields that would crash the app on every load", () => {
    const base = createLearner(profile);
    expectRejected(JSON.stringify({ ...base, history: "oops" }));
    expectRejected(JSON.stringify({ ...base, streak: { ...base.streak, calendar: null } }));
    expectRejected(JSON.stringify({ ...base, current: { ...base.current, dayId: "<img src=x>" } }));
    expectRejected(JSON.stringify({ ...base, profile: { ...base.profile, interests: {} } }));
    expectRejected(JSON.stringify({ ...base, settings: { ...base.settings, theme: "hacker" } }));
    expectRejected(JSON.stringify({ ...base, projectFiles: { "a.py": 42 } }));
  });

  it("does not pollute Object.prototype when a __proto__ key is rejected", () => {
    const json = JSON.stringify(createLearner(profile)).replace(/^\{/, '{"__proto__":{"polluted":true},');
    expectRejected(json);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });

  it("rejects oversized files before parsing", () => {
    expectRejected(" ".repeat(MAX_IMPORT_SIZE + 1));
  });
});

describe("migrateLearnerRecord", () => {
  it("stamps version 1 onto a save that never had a version", () => {
    const model = createLearner(profile);
    const { version: _version, ...legacy } = model;
    const result = migrateLearnerRecord(legacy);
    expect(result.fromVersion).toBe(0);
    expect(result.migrated).toBe(true);
    expect(result.model.version).toBe(LEARNER_MODEL_VERSION);
    expect(result.model.profile.name).toBe("Maya");
  });

  it("repairs an unknown paceMode instead of dropping the save", () => {
    const model = createLearner(profile);
    const result = migrateLearnerRecord({
      ...model,
      settings: { ...model.settings, paceMode: "fast" },
    });
    expect(result.migrated).toBe(true);
    expect(result.model.settings.paceMode).toBe("calm");
    expect(result.model.version).toBe(1);
  });

  it("keeps a newer version when the known shape still matches", () => {
    const model = createLearner(profile);
    const result = migrateLearnerRecord({ ...model, version: 2 });
    expect(result.migrated).toBe(false);
    expect(result.model.version).toBe(2);
  });

  it("rejects an unknown top-level key on a newer version", () => {
    const model = createLearner(profile);
    expect(() => migrateLearnerRecord({ ...model, version: 2, futureField: true })).toThrow(LearnerImportError);
  });

  it("round-trips an export envelope back to the learner model", () => {
    const model = learnerWithProgress();
    const envelope = {
      pypath: 1,
      exportedAt: "2026-10-05T00:00:00.000Z",
      canonicalOrigin: CANONICAL_ORIGIN,
      model,
    };
    const parsed = parseLearnerImport(JSON.stringify(envelope));
    expect(parsed).toEqual(normalizeLearnerModel(JSON.parse(JSON.stringify(model))));
    expect(CANONICAL_ORIGIN).toBe("http://127.0.0.1:4173");
  });

  it("rejects a corrupt envelope and a truncated learner", () => {
    expectRejected(JSON.stringify({ pypath: 1, exportedAt: "2026-10-05T00:00:00.000Z", model: { version: 1 } }));
    expectRejected(JSON.stringify({ pypath: 1, model: "nope" }));
    const model = createLearner(profile);
    const { profile: _profile, ...rest } = model;
    expectRejected(JSON.stringify(rest));
  });
});
