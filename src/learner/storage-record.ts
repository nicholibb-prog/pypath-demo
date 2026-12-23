import type { LearnerModel } from "../interfaces/learner";
import { LearnerImportError, MAX_IMPORT_SIZE, migrateLearnerRecord, parseLearnerImport } from "./import-schema";
import { normalizeLearnerModel } from "./pace";

export const STORAGE_ENVELOPE_KIND = "pypath-storage" as const;
export const STORAGE_ENVELOPE_VERSION = 1;

export type SnapshotSource = "idb" | "local" | "idb-backup" | "local-backup";

export interface StorageEnvelope {
  kind: typeof STORAGE_ENVELOPE_KIND;
  envelopeVersion: number;
  savedAt: string;
  checksum: string;
  model: unknown;
}

/**
 * FNV-1a 32-bit over UTF-16 code units. Detects truncated or flipped snapshots.
 * This is not a secret and does not protect against someone editing their own file.
 */
export function fnv1a32(text: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

export function encodeStoredModel(model: LearnerModel, savedAt: string): string {
  const normalized = normalizeLearnerModel(model);
  const modelJson = JSON.stringify(normalized);
  const envelope: StorageEnvelope = {
    kind: STORAGE_ENVELOPE_KIND,
    envelopeVersion: STORAGE_ENVELOPE_VERSION,
    savedAt,
    checksum: fnv1a32(modelJson),
    model: JSON.parse(modelJson) as unknown,
  };
  return JSON.stringify(envelope);
}

export type DecodeStatus = "valid" | "corrupt" | "empty";

export interface DecodedSnapshot {
  source: SnapshotSource;
  status: DecodeStatus;
  raw: string | null;
  model?: LearnerModel;
  /** Null for legacy raw learner JSON written before envelopes existed. */
  savedAt?: string | null;
  migrated?: boolean;
  reason?: string;
}

function stripBom(raw: string): string {
  return raw.charCodeAt(0) === 0xfeff ? raw.slice(1) : raw;
}

function isStorageEnvelope(value: unknown): value is StorageEnvelope {
  if (!value || typeof value !== "object") return false;
  return (value as { kind?: unknown }).kind === STORAGE_ENVELOPE_KIND;
}

function decodedModel(
  modelRaw: unknown,
  source: SnapshotSource,
  raw: string,
  savedAt: string | null,
): DecodedSnapshot {
  try {
    const result = migrateLearnerRecord(modelRaw);
    return {
      source,
      status: "valid",
      raw,
      model: result.model,
      savedAt,
      migrated: result.migrated,
    };
  } catch {
    return { source, status: "corrupt", raw, reason: "schema" };
  }
}

function decodeEnvelope(envelope: StorageEnvelope, source: SnapshotSource, raw: string): DecodedSnapshot {
  const version = envelope.envelopeVersion;
  if (typeof version !== "number" || version < 1) {
    return { source, status: "corrupt", raw, reason: "envelope-version" };
  }
  if (version === STORAGE_ENVELOPE_VERSION) {
    if (typeof envelope.checksum !== "string" || typeof envelope.savedAt !== "string") {
      return { source, status: "corrupt", raw, reason: "envelope" };
    }
    let modelJson: string;
    try {
      modelJson = JSON.stringify(envelope.model);
    } catch {
      return { source, status: "corrupt", raw, reason: "envelope" };
    }
    if (fnv1a32(modelJson) !== envelope.checksum) {
      return { source, status: "corrupt", raw, reason: "checksum" };
    }
  }
  const savedAt = typeof envelope.savedAt === "string" ? envelope.savedAt : null;
  return decodedModel(envelope.model, source, raw, savedAt);
}

export function decodeStoredModel(raw: string | null, source: SnapshotSource): DecodedSnapshot {
  if (raw == null || raw.trim() === "") {
    return { source, status: "empty", raw, savedAt: null };
  }
  if (raw.length > MAX_IMPORT_SIZE) {
    return { source, status: "corrupt", raw, reason: "oversize" };
  }
  const text = stripBom(raw);
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { source, status: "corrupt", raw, reason: "invalid-json" };
  }
  if (isStorageEnvelope(parsed)) return decodeEnvelope(parsed, source, raw);
  return decodedModel(parsed, source, raw, null);
}

const SOURCE_RANK: Record<SnapshotSource, number> = {
  idb: 4,
  local: 3,
  "idb-backup": 2,
  "local-backup": 1,
};

/**
 * Prefer the newest intact snapshot. A timestamped localStorage write beats a
 * legacy IndexedDB value: a failed IDB put used to leave the stale database
 * row in front of the newer mirror forever. Equal timestamps break ties toward
 * IndexedDB, then its backup.
 */
export function pickSnapshot(snapshots: readonly DecodedSnapshot[]): {
  chosen: DecodedSnapshot | null;
  quarantined: DecodedSnapshot[];
} {
  const quarantined = snapshots.filter((snap) => snap.status === "corrupt");
  const valid = snapshots.filter((snap) => snap.status === "valid" && snap.model);
  if (valid.length === 0) return { chosen: null, quarantined };
  const ranked = [...valid].sort((a, b) => {
    const aAt = a.savedAt ?? "";
    const bAt = b.savedAt ?? "";
    if (aAt !== bAt) return aAt < bAt ? 1 : -1;
    return SOURCE_RANK[b.source] - SOURCE_RANK[a.source];
  });
  return { chosen: ranked[0] ?? null, quarantined };
}

/**
 * Accept a checksummed on-device record, the export envelope (`pypath`,
 * `exportedAt`, `canonicalOrigin`, `model`), or legacy raw learner JSON.
 */
export function parseImportPayload(json: string): LearnerModel {
  if (json.length > MAX_IMPORT_SIZE) {
    throw new LearnerImportError("That file is too large to be a PyPath export.");
  }
  const text = stripBom(json);
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new LearnerImportError("That file is not valid JSON.");
  }
  if (!isStorageEnvelope(parsed)) return parseLearnerImport(text);
  const decoded = decodeEnvelope(parsed, "local", text);
  if (decoded.status === "valid" && decoded.model) return decoded.model;
  if (decoded.reason === "checksum") {
    throw new LearnerImportError("That file is damaged (checksum mismatch).");
  }
  throw new LearnerImportError("That file does not look like a PyPath export.");
}

export const QUOTA_MESSAGE = "Storage is full. Export your progress, then free some space.";

export function quotaError(): Error & { quota: true } {
  const error = new Error(QUOTA_MESSAGE) as Error & { quota: true };
  error.quota = true;
  return error;
}
