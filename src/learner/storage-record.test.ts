import { describe, expect, it } from "vitest";
import type { LearnerModel, LearnerProfile } from "../interfaces/learner";
import { LearnerImportError, MAX_IMPORT_SIZE } from "./import-schema";
import { createLearner } from "./model";
import {
  decodeStoredModel,
  encodeStoredModel,
  fnv1a32,
  parseImportPayload,
  pickSnapshot,
  type DecodedSnapshot,
} from "./storage-record";

const profile: LearnerProfile = {
  name: "Maya",
  dailyMinutes: 45,
  priorExperience: "none",
  interests: ["games"],
  goal: "automate chores",
  a11y: { fontScale: 1, reducedMotion: false, highContrast: false, screenReaderHints: false },
};

function named(name: string): LearnerModel {
  return createLearner({ ...profile, name });
}

describe("storage envelopes", () => {
  it("round-trips a model and keeps a stable checksum", () => {
    const model = named("Maya");
    const raw = encodeStoredModel(model, "2026-01-02T03:04:05.000Z");
    const decoded = decodeStoredModel(raw, "idb");
    expect(decoded.status).toBe("valid");
    expect(decoded.savedAt).toBe("2026-01-02T03:04:05.000Z");
    expect(decoded.model?.profile.name).toBe("Maya");
    expect(decoded.model?.settings.paceMode).toBe("calm");
    const again = decodeStoredModel(raw, "local");
    expect(again.model).toEqual(decoded.model);
  });

  it("accepts legacy raw learner JSON and fills paceMode", () => {
    const model = named("Legacy");
    const { paceMode: _omit, ...settings } = model.settings;
    const legacy = JSON.stringify({ ...model, settings });
    const decoded = decodeStoredModel(legacy, "idb");
    expect(decoded.status).toBe("valid");
    expect(decoded.savedAt).toBeNull();
    expect(decoded.model?.settings.paceMode).toBe("calm");
    expect(decoded.model?.profile.name).toBe("Legacy");
  });

  it("rejects a checksum mismatch and truncated JSON", () => {
    const raw = encodeStoredModel(named("Maya"), "2026-01-02T00:00:00.000Z");
    const tampered = raw.replace("Maya", "Mayb");
    expect(decodeStoredModel(tampered, "idb")).toMatchObject({ status: "corrupt", reason: "checksum" });
    expect(decodeStoredModel("{", "local")).toMatchObject({ status: "corrupt", reason: "invalid-json" });
    expect(decodeStoredModel("   ", "local").status).toBe("empty");
    expect(decodeStoredModel(null, "idb").status).toBe("empty");
  });

  it("rejects oversized snapshots before treating them as progress", () => {
    expect(decodeStoredModel("x".repeat(MAX_IMPORT_SIZE + 1), "idb")).toMatchObject({
      status: "corrupt",
      reason: "oversize",
    });
  });

  it("imports the export envelope as well as a checksummed storage record", () => {
    const model = named("Envelope");
    const file = JSON.stringify({
      pypath: 1,
      exportedAt: "2026-01-01T00:00:00.000Z",
      canonicalOrigin: "http://127.0.0.1:4173",
      model,
    });
    expect(parseImportPayload(file).profile.name).toBe("Envelope");
    expect(parseImportPayload(encodeStoredModel(named("Checked"), "2026-04-04T00:00:00.000Z")).profile.name).toBe(
      "Checked",
    );
  });

  it("strips a BOM on import and refuses a damaged envelope", () => {
    const model = named("Maya");
    const raw = encodeStoredModel(model, "2026-04-01T00:00:00.000Z");
    expect(parseImportPayload(`\uFEFF${raw}`).profile.name).toBe("Maya");
    expect(parseImportPayload(JSON.stringify(model)).profile.name).toBe("Maya");
    expect(() => parseImportPayload(raw.replace("Maya", "Mayb"))).toThrow(LearnerImportError);
    expect(() => parseImportPayload(raw.replace("Maya", "Mayb"))).toThrow(/checksum mismatch/);
    expect(() => parseImportPayload("{not json")).toThrow(/not valid JSON/);
    expect(() => parseImportPayload(JSON.stringify({ empty: true }))).toThrow(LearnerImportError);
  });

  it("accepts a newer envelope version when the model still matches the schema", () => {
    const model = named("Future");
    const modelJson = JSON.stringify(model);
    const envelope = {
      kind: "pypath-storage",
      envelopeVersion: 2,
      savedAt: "2026-05-01T00:00:00.000Z",
      checksum: "not-the-v1-algorithm",
      model: JSON.parse(modelJson),
    };
    const decoded = decodeStoredModel(JSON.stringify(envelope), "idb");
    expect(decoded.status).toBe("valid");
    expect(decoded.model?.profile.name).toBe("Future");
  });

  it("rejects a prototype-pollution payload and does not pollute Object.prototype", () => {
    const json = JSON.stringify(named("Maya")).replace(/^\{/, '{"__proto__":{"polluted":true},');
    expect(() => parseImportPayload(json)).toThrow(LearnerImportError);
    expect(({} as { polluted?: boolean }).polluted).toBeUndefined();
  });

  it("checksum is stable for the same text", () => {
    expect(fnv1a32("pypath")).toBe(fnv1a32("pypath"));
    expect(fnv1a32("pypath")).not.toBe(fnv1a32("pypath!"));
  });
});

describe("pickSnapshot", () => {
  function snap(partial: Partial<DecodedSnapshot> & Pick<DecodedSnapshot, "source" | "status">): DecodedSnapshot {
    return { raw: partial.raw ?? "{}", savedAt: null, ...partial };
  }

  it("prefers a timestamped localStorage mirror over a legacy IndexedDB row", () => {
    const legacy = named("Stale");
    const fresh = named("Fresh");
    const { chosen, quarantined } = pickSnapshot([
      snap({ source: "idb", status: "valid", model: legacy, savedAt: null }),
      snap({
        source: "local",
        status: "valid",
        model: fresh,
        savedAt: "2026-02-01T00:00:00.000Z",
      }),
    ]);
    expect(chosen?.model?.profile.name).toBe("Fresh");
    expect(quarantined).toEqual([]);
  });

  it("prefers the newer timestamp, then IndexedDB on a tie", () => {
    const older = named("Older");
    const newer = named("Newer");
    const idbTie = named("Idb");
    const localTie = named("Local");
    expect(
      pickSnapshot([
        snap({ source: "idb", status: "valid", model: older, savedAt: "2026-01-01T00:00:00.000Z" }),
        snap({ source: "local", status: "valid", model: newer, savedAt: "2026-03-01T00:00:00.000Z" }),
      ]).chosen?.model?.profile.name,
    ).toBe("Newer");
    expect(
      pickSnapshot([
        snap({ source: "local", status: "valid", model: localTie, savedAt: "2026-03-01T00:00:00.000Z" }),
        snap({ source: "idb", status: "valid", model: idbTie, savedAt: "2026-03-01T00:00:00.000Z" }),
      ]).chosen?.model?.profile.name,
    ).toBe("Idb");
  });

  it("skips corrupt primaries and uses the backup", () => {
    const saved = named("Backup");
    const { chosen, quarantined } = pickSnapshot([
      snap({ source: "idb", status: "corrupt", reason: "invalid-json", raw: "{" }),
      snap({ source: "local", status: "corrupt", reason: "checksum", raw: "{}" }),
      snap({ source: "idb-backup", status: "valid", model: saved, savedAt: "2026-01-01T00:00:00.000Z" }),
    ]);
    expect(chosen?.model?.profile.name).toBe("Backup");
    expect(quarantined.map((item) => item.source)).toEqual(["idb", "local"]);
  });

  it("returns null when every copy is corrupt or empty", () => {
    const { chosen } = pickSnapshot([
      snap({ source: "idb", status: "corrupt", reason: "schema" }),
      snap({ source: "local", status: "empty", raw: null }),
    ]);
    expect(chosen).toBeNull();
  });
});
