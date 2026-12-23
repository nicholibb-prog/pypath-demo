import { beforeEach, describe, expect, it } from "vitest";
import type { LearnerProfile } from "../interfaces/learner";
import { createLearner } from "./model";
import { pathSnapshot, skipToDay } from "./path";
import { emptyConcept } from "./scheduler";
import { LearnerImportError } from "./import-schema";
import { resetIdbSession } from "./kv";
import { encodeStoredModel } from "./storage-record";
import {
  IndexedLearnerStore,
  LocalStorageByteStore,
  STORAGE_KEYS,
  describeStorageReport,
  type ByteRead,
  type ByteStore,
} from "./store";

const profile: LearnerProfile = {
  name: "Maya",
  dailyMinutes: 45,
  priorExperience: "none",
  interests: ["games"],
  goal: "automate chores",
  a11y: { fontScale: 1, reducedMotion: false, highContrast: false, screenReaderHints: false },
};

class MemoryStore implements ByteStore {
  readonly map = new Map<string, string>();
  failSets = false;

  async get(key: string): Promise<ByteRead> {
    return { ok: true, value: this.map.has(key) ? (this.map.get(key) ?? null) : null };
  }

  async set(key: string, value: string): Promise<boolean> {
    if (this.failSets) return false;
    this.map.set(key, value);
    return true;
  }

  async remove(key: string): Promise<void> {
    this.map.delete(key);
  }
}

function named(name: string, day = "2026-10-01T12:00:00.000Z") {
  const model = createLearner({ ...profile, name });
  model.history = [{ at: day, type: "onboarded", detail: name }];
  return model;
}

describe("describeStorageReport", () => {
  it("explains an unreadable save and a recovered fallback", () => {
    expect(
      describeStorageReport({ migrated: false, recoveredFromFallback: false, quarantined: true, unreadable: true }),
    ).toMatch(/could not be read/i);
    expect(
      describeStorageReport({ migrated: true, recoveredFromFallback: true, quarantined: true, unreadable: false }),
    ).toMatch(/other copy/i);
    expect(
      describeStorageReport({ migrated: false, recoveredFromFallback: false, quarantined: false, unreadable: false }),
    ).toBeNull();
  });
});

describe("IndexedLearnerStore", () => {
  let primary: MemoryStore;
  let mirror: MemoryStore;
  let store: IndexedLearnerStore;

  beforeEach(() => {
    primary = new MemoryStore();
    mirror = new MemoryStore();
    store = new IndexedLearnerStore(primary, mirror);
  });

  it("exports an empty marker when nothing is saved", async () => {
    expect(JSON.parse(await store.export())).toEqual({ empty: true });
  });

  it("round-trips a day skip without dropping mastery", async () => {
    const concept = {
      ...emptyConcept("print.basic", new Date("2026-10-01T00:00:00.000Z")),
      mastery: "solid" as const,
    };
    const start = named("Maya");
    start.concepts = { "print.basic": concept };
    start.streak = { daysPracticed: 2, lastPracticeDate: "2026-10-01", calendar: ["2026-10-01"] };
    const skipped = skipToDay(start, 3, new Date("2026-10-05T00:00:00.000Z"));
    await store.save(skipped);
    const loaded = await store.load();
    expect(pathSnapshot(loaded!).focusDayId).toBe(3);
    expect(pathSnapshot(loaded!).completedDayIds).toEqual([1, 2]);
    expect(loaded?.concepts["print.basic"]?.mastery).toBe("solid");
    expect(loaded?.streak.daysPracticed).toBe(2);
    const exported = await store.export();
    const imported = await store.import(exported);
    expect(pathSnapshot(imported).focusDayId).toBe(3);
    expect(pathSnapshot(imported).completedDayIds).toEqual([1, 2]);
    expect(imported.concepts["print.basic"]?.mastery).toBe("solid");
    expect(imported.profile.name).toBe("Maya");
    expect(imported.streak.daysPracticed).toBe(2);
  });

  it("round-trips a save through both copies", async () => {
    const model = named("Maya");
    await store.save(model);
    const loaded = await store.load();
    expect(loaded?.profile.name).toBe("Maya");
    expect(loaded?.settings.paceMode).toBe("calm");
    expect(primary.map.get(STORAGE_KEYS.model)).toContain("Maya");
    expect(mirror.map.get(STORAGE_KEYS.model)).toContain("Maya");
    expect(primary.map.get(STORAGE_KEYS.savedAt)).toBeTruthy();
  });

  it("does not overwrite IndexedDB when that read fails", async () => {
    const model = named("Kept");
    mirror.map.set(STORAGE_KEYS.model, JSON.stringify(model));
    primary.get = async () => ({ ok: false });
    expect((await store.load())?.profile.name).toBe("Kept");
    expect(primary.map.has(STORAGE_KEYS.model)).toBe(false);
    expect(store.lastReport.recoveredFromFallback).toBe(false);
  });

  it("uses the localStorage mirror when IndexedDB has no copy", async () => {
    const model = named("Mirror");
    mirror.map.set(STORAGE_KEYS.model, JSON.stringify(model));
    const loaded = await store.load();
    expect(loaded?.profile.name).toBe("Mirror");
    expect(primary.map.get(STORAGE_KEYS.model)).toContain("Mirror");
  });

  it("restores a good localStorage copy when IndexedDB is corrupt", async () => {
    const model = named("Kept");
    primary.map.set(STORAGE_KEYS.model, "{not json");
    mirror.map.set(STORAGE_KEYS.model, JSON.stringify(model));
    const loaded = await store.load();
    expect(loaded?.profile.name).toBe("Kept");
    expect(store.lastReport.recoveredFromFallback).toBe(true);
    expect(store.lastReport.quarantined).toBe(true);
    const quarantine = await store.readQuarantine();
    expect(quarantine.some((entry) => entry.source === "indexeddb" && entry.raw.includes("{not json"))).toBe(true);
    expect(primary.map.get(STORAGE_KEYS.model)).toContain("Kept");
    await store.load();
    expect((await store.readQuarantine()).length).toBe(1);
  });

  it("keeps a quarantine copy when both stores are corrupt", async () => {
    primary.map.set(STORAGE_KEYS.model, "{");
    mirror.map.set(STORAGE_KEYS.model, "[]");
    expect(await store.load()).toBeNull();
    expect(store.lastReport.unreadable).toBe(true);
    expect(describeStorageReport(store.lastReport)).toMatch(/could not be read/i);
    const quarantine = await store.readQuarantine();
    expect(quarantine.map((entry) => entry.source).sort()).toEqual(["indexeddb", "localstorage"]);
    expect(primary.map.get(STORAGE_KEYS.model)).toBe("{");
  });

  it("prefers the newer savedAt when the copies diverge", async () => {
    const older = named("Older", "2026-09-01T00:00:00.000Z");
    const newer = named("Newer", "2026-10-01T00:00:00.000Z");
    primary.map.set(STORAGE_KEYS.model, JSON.stringify(older));
    primary.map.set(STORAGE_KEYS.savedAt, "2026-09-02T00:00:00.000Z");
    mirror.map.set(STORAGE_KEYS.model, JSON.stringify(newer));
    mirror.map.set(STORAGE_KEYS.savedAt, "2026-10-02T00:00:00.000Z");
    expect((await store.load())?.profile.name).toBe("Newer");
  });

  it("prefers IndexedDB when both copies are equally recent", async () => {
    const stamp = "2026-10-02T00:00:00.000Z";
    primary.map.set(STORAGE_KEYS.model, JSON.stringify(named("Primary")));
    mirror.map.set(STORAGE_KEYS.model, JSON.stringify(named("Mirror")));
    primary.map.set(STORAGE_KEYS.savedAt, stamp);
    mirror.map.set(STORAGE_KEYS.savedAt, stamp);
    expect((await store.load())?.profile.name).toBe("Primary");
  });

  it("uses the later history timestamp when neither copy has savedAt", async () => {
    primary.map.set(STORAGE_KEYS.model, JSON.stringify(named("OldHist", "2026-01-01T00:00:00.000Z")));
    mirror.map.set(STORAGE_KEYS.model, JSON.stringify(named("NewHist", "2026-08-01T00:00:00.000Z")));
    expect((await store.load())?.profile.name).toBe("NewHist");
  });

  it("migrates a version-less save and writes the current shape back", async () => {
    const model = named("Legacy");
    const { version: _version, ...legacy } = model;
    const settings = { ...legacy.settings } as Record<string, unknown>;
    delete settings.paceMode;
    mirror.map.set(STORAGE_KEYS.model, JSON.stringify({ ...legacy, settings }));
    const loaded = await store.load();
    expect(loaded?.version).toBe(1);
    expect(loaded?.settings.paceMode).toBe("calm");
    expect(store.lastReport.migrated).toBe(true);
    await store.load();
    expect(store.lastReport.migrated).toBe(false);
    const stored = JSON.parse(mirror.map.get(STORAGE_KEYS.model) ?? "{}") as {
      kind?: string;
      checksum?: string;
      model?: { version?: number };
    };
    expect(stored.kind).toBe("pypath-storage");
    expect(stored.checksum).toMatch(/^[0-9a-f]{8}$/);
    expect(stored.model?.version).toBe(1);
  });

  it("rejects a corrupt import without replacing the saved learner", async () => {
    await store.save(named("Safe"));
    await expect(store.import("{not json")).rejects.toBeInstanceOf(LearnerImportError);
    await expect(store.import(JSON.stringify({ empty: true }))).rejects.toBeInstanceOf(LearnerImportError);
    expect((await store.load())?.profile.name).toBe("Safe");
    expect(await store.hasBackup()).toBe(false);
  });

  it("backs up the current learner before an import and can restore it", async () => {
    await store.save(named("Before"));
    const imported = await store.import(JSON.stringify(named("After")));
    expect(imported.profile.name).toBe("After");
    expect((await store.load())?.profile.name).toBe("After");
    expect(await store.hasBackup()).toBe(true);
    const restored = await store.restoreBackup();
    expect(restored?.profile.name).toBe("Before");
    expect((await store.load())?.profile.name).toBe("Before");
  });

  it("refuses to import when a backup cannot be written", async () => {
    await store.save(named("Stay"));
    primary.failSets = true;
    mirror.failSets = true;
    await expect(store.import(JSON.stringify(named("Replace")))).rejects.toThrow(/nothing was replaced/i);
    primary.failSets = false;
    mirror.failSets = false;
    expect((await store.load())?.profile.name).toBe("Stay");
  });

  it("round-trips export JSON through import", async () => {
    const model = named("Round");
    model.current = { ...model.current, dayId: 4, onboardingComplete: true };
    await store.save(model);
    const json = await store.export();
    const envelope = JSON.parse(json) as { pypath: number; canonicalOrigin: string; model: { profile: { name: string } } };
    expect(envelope.pypath).toBe(1);
    expect(envelope.canonicalOrigin).toBe("http://127.0.0.1:4173");
    expect(envelope.model.profile.name).toBe("Round");
    const again = await store.import(json);
    expect(again.profile.name).toBe("Round");
    expect(again.current.dayId).toBe(4);
    expect(again.settings.paceMode).toBe("calm");
  });

  it("still imports a raw model from an older export file", async () => {
    const legacy = named("RawFile");
    const { paceMode: _pace, ...settings } = legacy.settings;
    const { version: _version, ...rest } = legacy;
    const imported = await store.import(JSON.stringify({ ...rest, settings }));
    expect(imported.profile.name).toBe("RawFile");
    expect(imported.version).toBe(1);
    expect(imported.settings.paceMode).toBe("calm");
  });

  it("backs up before clear and restores after reset", async () => {
    await store.save(named("ResetMe"));
    await store.clear();
    expect(await store.load()).toBeNull();
    expect(await store.hasBackup()).toBe(true);
    expect(primary.map.has(STORAGE_KEYS.model)).toBe(false);
    expect((await store.restoreBackup())?.profile.name).toBe("ResetMe");
  });

  it("throws the quota message when both stores refuse the write", async () => {
    primary.failSets = true;
    mirror.failSets = true;
    await expect(store.save(named("Full"))).rejects.toThrow(/Storage is full/);
  });

  it("saves when only the localStorage mirror accepts the write", async () => {
    primary.failSets = true;
    await store.save(named("MirrorOnly"));
    expect(mirror.map.get(STORAGE_KEYS.model)).toContain("MirrorOnly");
    expect(primary.map.has(STORAGE_KEYS.model)).toBe(false);
    primary.failSets = false;
    expect((await store.load())?.profile.name).toBe("MirrorOnly");
  });

  it("keeps the pre-import backup when that import is saved again", async () => {
    await store.save(named("Kept"));
    const imported = await store.import(JSON.stringify(named("Imported")));
    await store.save(imported);
    expect((await store.load())?.profile.name).toBe("Imported");
    expect((await store.restoreBackup())?.profile.name).toBe("Kept");
  });

  it("quarantines a checksum mismatch and keeps the intact mirror", async () => {
    const raw = encodeStoredModel(named("Good"), "2026-02-02T00:00:00.000Z");
    primary.map.set(STORAGE_KEYS.model, raw.replace("Good", "GooX"));
    primary.map.set(STORAGE_KEYS.savedAt, "2026-02-02T00:00:00.000Z");
    mirror.map.set(STORAGE_KEYS.model, encodeStoredModel(named("Mirror"), "2026-03-03T00:00:00.000Z"));
    mirror.map.set(STORAGE_KEYS.savedAt, "2026-03-03T00:00:00.000Z");
    expect((await store.load())?.profile.name).toBe("Mirror");
    expect(store.lastReport.quarantined).toBe(true);
    expect(store.lastReport.recoveredFromFallback).toBe(true);
    const quarantine = await store.readQuarantine();
    expect(quarantine.some((entry) => entry.source === "indexeddb")).toBe(true);
  });

  it("stamps a new save after a future snapshot when the clock steps backward", async () => {
    const future = "2026-08-01T00:00:00.000Z";
    primary.map.set(STORAGE_KEYS.model, JSON.stringify(named("Old")));
    primary.map.set(STORAGE_KEYS.savedAt, future);
    primary.failSets = true;
    const stepped = new IndexedLearnerStore(primary, mirror, () => "2020-01-01T00:00:00.000Z");
    await stepped.save(named("New"));
    const mirrorAt = Date.parse(mirror.map.get(STORAGE_KEYS.savedAt) ?? "");
    expect(mirrorAt).toBeGreaterThan(Date.parse(future));
    primary.failSets = false;
    expect((await stepped.load())?.profile.name).toBe("New");
  });
});

describe("IndexedLearnerStore browser adapters", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("writes the localStorage key the rest of the app already reads", async () => {
    const store = new IndexedLearnerStore(new MemoryStore(), new LocalStorageByteStore(localStorage));
    await store.save(named("Keyed"));
    expect(localStorage.getItem("pypath.learner.v1")).toContain("Keyed");
    expect(localStorage.getItem("pypath.learner.v1.savedAt")).toBeTruthy();
  });

  it("round-trips through a minimal IndexedDB plus localStorage", async () => {
    installFakeIndexedDB();
    const store = new IndexedLearnerStore();
    await store.save(named("Idb"));
    expect(localStorage.getItem("pypath.learner.v1")).toContain("Idb");
    localStorage.removeItem("pypath.learner.v1");
    localStorage.removeItem("pypath.learner.v1.savedAt");
    expect((await store.load())?.profile.name).toBe("Idb");
    expect(localStorage.getItem("pypath.learner.v1")).toContain("Idb");
  });
});

function installFakeIndexedDB() {
  resetIdbSession();
  const databases = new Map<string, Map<string, Map<string, unknown>>>();

  class FakeRequest {
    result: unknown = undefined;
    error: Error | null = null;
    onsuccess: ((event: unknown) => void) | null = null;
    onerror: ((event: unknown) => void) | null = null;
    onupgradeneeded: ((event: unknown) => void) | null = null;

    succeed(result: unknown) {
      this.result = result;
      queueMicrotask(() => this.onsuccess?.({ target: this }));
    }
  }

  const indexed = {
    open(name: string) {
      const req = new FakeRequest();
      let stores = databases.get(name);
      if (!stores) {
        stores = new Map();
        databases.set(name, stores);
      }
      const storeMap = stores;
      queueMicrotask(() => {
        const db = {
          objectStoreNames: { contains: (storeName: string) => storeMap.has(storeName) },
          createObjectStore(storeName: string) {
            storeMap.set(storeName, new Map());
          },
          transaction(storeName: string) {
            const map = storeMap.get(storeName) ?? new Map<string, unknown>();
            storeMap.set(storeName, map);
            const tx: {
              oncomplete: (() => void) | null;
              onerror: (() => void) | null;
              onabort: (() => void) | null;
              objectStore: () => {
                get: (key: string) => FakeRequest;
                put: (value: unknown, key: string) => FakeRequest;
                delete: (key: string) => FakeRequest;
              };
            } = {
              oncomplete: null,
              onerror: null,
              onabort: null,
              objectStore() {
                return {
                  get(key: string) {
                    const request = new FakeRequest();
                    request.succeed(map.get(key));
                    return request;
                  },
                  put(value: unknown, key: string) {
                    map.set(key, value);
                    return new FakeRequest();
                  },
                  delete(key: string) {
                    map.delete(key);
                    return new FakeRequest();
                  },
                };
              },
            };
            queueMicrotask(() => tx.oncomplete?.());
            return tx;
          },
          close() {},
        };
        req.result = db;
        if (!storeMap.has("kv")) req.onupgradeneeded?.({ target: req });
        req.onsuccess?.({ target: req });
      });
      return req;
    },
  };

  Object.defineProperty(globalThis, "indexedDB", { value: indexed, configurable: true });
}
