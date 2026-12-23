import type { LearnerModel } from "../interfaces/learner";
import { CANONICAL_ORIGIN } from "../lib/origin";
import { LearnerImportError, MAX_IMPORT_SIZE } from "./import-errors";
import { migrateLearnerRecord } from "./import-schema";
import { idbBackend, idbGetRaw } from "./kv";
import { normalizeLearnerModel } from "./pace";
import { decodeStoredModel, encodeStoredModel, parseImportPayload, quotaError } from "./storage-record";
import type { LearnerModelStore } from "./types";

export const STORAGE_KEYS = {
  model: "learner.v1",
  savedAt: "learner.v1.savedAt",
  backup: "learner.backup",
  quarantine: "learner.quarantine",
} as const;

const LS_PREFIX = "pypath.";
const MAX_QUARANTINE = 3;
const MAX_QUARANTINE_RAW = 100_000;

export type ByteRead = { ok: true; value: string | null } | { ok: false };

export interface ByteStore {
  /** `ok: false` means the read failed. `value: null` means the key is absent. */
  get(key: string): Promise<ByteRead>;
  set(key: string, value: string): Promise<boolean>;
  remove(key: string): Promise<void>;
}

export interface StorageReport {
  migrated: boolean;
  recoveredFromFallback: boolean;
  quarantined: boolean;
  unreadable: boolean;
}

export interface QuarantineEntry {
  at: string;
  source: string;
  raw: string;
}

export function emptyStorageReport(): StorageReport {
  return { migrated: false, recoveredFromFallback: false, quarantined: false, unreadable: false };
}

export function describeStorageReport(report: StorageReport): string | null {
  if (report.unreadable && !report.recoveredFromFallback) {
    return "Saved progress could not be read. A copy is still on this device, but PyPath could not open it. You can start again. The unreadable copy stays on this device until site data is cleared.";
  }
  const parts: string[] = [];
  if (report.recoveredFromFallback) {
    parts.push("One saved copy could not be read. Progress was restored from the other copy on this device.");
  }
  if (report.migrated) {
    parts.push("Older progress was updated to the current format.");
  }
  return parts.length ? parts.join(" ") : null;
}

function asStoredString(value: unknown): string | null {
  if (typeof value === "string") return value;
  if (value && typeof value === "object") {
    try {
      return JSON.stringify(value);
    } catch {
      return null;
    }
  }
  return null;
}

class IdbByteStore implements ByteStore {
  async get(key: string): Promise<ByteRead> {
    try {
      return { ok: true, value: asStoredString(await idbGetRaw(key)) };
    } catch {
      return { ok: false };
    }
  }

  async set(key: string, value: string): Promise<boolean> {
    try {
      await idbBackend.set(key, value);
      return true;
    } catch {
      return false;
    }
  }

  async remove(key: string): Promise<void> {
    try {
      await idbBackend.delete(key);
    } catch {
      /* The other copy may still exist. */
    }
  }
}

export class LocalStorageByteStore implements ByteStore {
  constructor(private readonly storage: Pick<Storage, "getItem" | "setItem" | "removeItem"> = localStorage) {}

  private name(key: string): string {
    return `${LS_PREFIX}${key}`;
  }

  async get(key: string): Promise<ByteRead> {
    try {
      return { ok: true, value: this.storage.getItem(this.name(key)) };
    } catch {
      return { ok: false };
    }
  }

  async set(key: string, value: string): Promise<boolean> {
    try {
      this.storage.setItem(this.name(key), value);
      return true;
    } catch {
      return false;
    }
  }

  async remove(key: string): Promise<void> {
    try {
      this.storage.removeItem(this.name(key));
    } catch {
      /* ignore */
    }
  }
}

interface Slot {
  source: "indexeddb" | "localstorage";
  store: ByteStore;
  raw: string | null;
  savedAt: string | null;
  model: LearnerModel | null;
  migrated: boolean;
  /** True when the read itself failed, so the key must not be overwritten. */
  unavailable: boolean;
}

function recency(slot: Slot): number {
  if (slot.savedAt) {
    const stamped = Date.parse(slot.savedAt);
    if (!Number.isNaN(stamped)) return stamped;
  }
  let max = 0;
  for (const event of slot.model?.history ?? []) {
    const at = Date.parse(event.at);
    if (!Number.isNaN(at)) max = Math.max(max, at);
  }
  return max;
}

function choose(primary: Slot, mirror: Slot): Slot | null {
  if (primary.model && mirror.model) {
    if (recency(mirror) > recency(primary)) return mirror;
    return primary;
  }
  if (primary.model) return primary;
  if (mirror.model) return mirror;
  return null;
}

function parseQuarantine(raw: string | null): QuarantineEntry[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    const entries: QuarantineEntry[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== "object") continue;
      const rec = item as Record<string, unknown>;
      if (typeof rec.at === "string" && typeof rec.source === "string" && typeof rec.raw === "string") {
        entries.push({ at: rec.at, source: rec.source, raw: rec.raw });
      }
    }
    return entries;
  } catch {
    return [];
  }
}

function backupPayload(raw: string): unknown {
  const parsed = JSON.parse(raw) as unknown;
  if (parsed && typeof parsed === "object" && !Array.isArray(parsed) && "model" in parsed) {
    return (parsed as { model: unknown }).model;
  }
  return parsed;
}

export class IndexedLearnerStore implements LearnerModelStore {
  lastReport: StorageReport = emptyStorageReport();
  private lastMs = 0;

  constructor(
    private readonly primary: ByteStore = new IdbByteStore(),
    private readonly mirror: ByteStore = new LocalStorageByteStore(),
    private readonly now: () => string = () => new Date().toISOString(),
  ) {}

  /**
   * Strictly after the newest intact snapshot. A clock step backward, or two
   * saves in one millisecond, must not leave the new write tied with an older copy.
   */
  private stamp(floors: Array<string | null | undefined>): string {
    const parsed = Date.parse(this.now());
    const base = Number.isFinite(parsed) ? parsed : Date.now();
    let floor = Number.NEGATIVE_INFINITY;
    for (const iso of floors) {
      if (!iso) continue;
      const at = Date.parse(iso);
      if (Number.isFinite(at)) floor = Math.max(floor, at);
    }
    const start = floor > Number.NEGATIVE_INFINITY ? Math.max(base, floor + 1) : base;
    this.lastMs = Math.max(this.lastMs + 1, start);
    return new Date(this.lastMs).toISOString();
  }

  async load(): Promise<LearnerModel | null> {
    const primary = await this.readSlot(this.primary, "indexeddb");
    const mirror = await this.readSlot(this.mirror, "localstorage");
    const report = emptyStorageReport();

    for (const slot of [primary, mirror]) {
      if (slot.raw && !slot.model) {
        await this.quarantine(slot.source, slot.raw);
        report.quarantined = true;
      }
    }

    const chosen = choose(primary, mirror);
    if (!chosen?.model) {
      report.unreadable = Boolean(primary.raw || mirror.raw);
      this.lastReport = report;
      return null;
    }

    if (chosen.migrated) report.migrated = true;
    const other = chosen === primary ? mirror : primary;
    if (other.raw && !other.model) report.recoveredFromFallback = true;

    const savedAt = chosen.savedAt && !Number.isNaN(Date.parse(chosen.savedAt)) ? chosen.savedAt : new Date().toISOString();
    if (chosen.migrated && !chosen.unavailable) await this.persist(chosen.store, chosen.model, savedAt);
    if (!other.model && !other.unavailable) await this.persist(other.store, chosen.model, savedAt);

    this.lastReport = report;
    return chosen.model;
  }

  async save(model: LearnerModel): Promise<void> {
    const normalized = normalizeLearnerModel(model);
    const primary = await this.readSlot(this.primary, "indexeddb");
    const mirror = await this.readSlot(this.mirror, "localstorage");
    const savedAt = this.stamp([primary.savedAt, mirror.savedAt]);
    const primaryOk = await this.persist(this.primary, normalized, savedAt);
    const mirrorOk = await this.persist(this.mirror, normalized, savedAt);
    if (!primaryOk && !mirrorOk) throw quotaError();
  }

  async export(): Promise<string> {
    const model = await this.load();
    if (!model) return JSON.stringify({ empty: true }, null, 2);
    return JSON.stringify(
      {
        pypath: 1,
        exportedAt: new Date().toISOString(),
        canonicalOrigin: CANONICAL_ORIGIN,
        model,
      },
      null,
      2,
    );
  }

  async import(json: string): Promise<LearnerModel> {
    const model = parseImportPayload(json);
    const existing = await this.load();
    if (existing) {
      const backedUp = await this.writeBackup(existing);
      if (!backedUp) {
        throw new LearnerImportError(
          "Could not back up the progress already on this device, so nothing was replaced.",
        );
      }
    }
    await this.save(model);
    return model;
  }

  async clear(): Promise<void> {
    const existing = await this.load();
    if (existing) {
      const backedUp = await this.writeBackup(existing);
      if (!backedUp) {
        throw new Error("Could not back up progress, so it was not reset. Export JSON, then try again.");
      }
    }
    await this.primary.remove(STORAGE_KEYS.model);
    await this.primary.remove(STORAGE_KEYS.savedAt);
    await this.mirror.remove(STORAGE_KEYS.model);
    await this.mirror.remove(STORAGE_KEYS.savedAt);
  }

  async hasBackup(): Promise<boolean> {
    return (await this.findBackup()) !== null;
  }

  async restoreBackup(): Promise<LearnerModel | null> {
    const found = await this.findBackup();
    if (!found) return null;
    const current = await this.load();
    if (current) {
      const backedUp = await this.writeBackup(current);
      if (!backedUp) {
        throw new LearnerImportError(
          "Could not back up the progress already on this device, so nothing was replaced.",
        );
      }
    }
    await this.save(found.model);
    return found.model;
  }

  async readQuarantine(): Promise<QuarantineEntry[]> {
    const primary = await this.readOptional(this.primary, STORAGE_KEYS.quarantine);
    const parsed = parseQuarantine(primary);
    if (parsed.length) return parsed;
    return parseQuarantine(await this.readOptional(this.mirror, STORAGE_KEYS.quarantine));
  }

  private async readOptional(store: ByteStore, key: string): Promise<string | null> {
    const result = await store.get(key);
    if (!result.ok) return null;
    return result.value;
  }

  private async readSlot(store: ByteStore, source: Slot["source"]): Promise<Slot> {
    const modelRead = await store.get(STORAGE_KEYS.model);
    const savedRead = await store.get(STORAGE_KEYS.savedAt);
    const keySavedAt = savedRead.ok ? savedRead.value : null;
    const base: Slot = {
      source,
      store,
      raw: null,
      savedAt: keySavedAt,
      model: null,
      migrated: false,
      unavailable: !modelRead.ok,
    };
    if (!modelRead.ok || !modelRead.value) return base;
    const raw = modelRead.value;
    const decoded = decodeStoredModel(raw, source === "indexeddb" ? "idb" : "local");
    const savedAt =
      keySavedAt && !Number.isNaN(Date.parse(keySavedAt)) ? keySavedAt : (decoded.savedAt ?? keySavedAt);
    if (decoded.status !== "valid" || !decoded.model) return { ...base, raw, savedAt };
    return {
      ...base,
      raw,
      savedAt,
      model: decoded.model,
      migrated: decoded.migrated === true,
      unavailable: false,
    };
  }

  private async persist(store: ByteStore, model: LearnerModel, savedAt: string): Promise<boolean> {
    const wrote = await store.set(STORAGE_KEYS.model, encodeStoredModel(model, savedAt));
    if (!wrote) return false;
    await store.set(STORAGE_KEYS.savedAt, savedAt);
    return true;
  }

  private async writeBackup(model: LearnerModel): Promise<boolean> {
    const raw = JSON.stringify({ savedAt: new Date().toISOString(), model });
    const primaryOk = await this.primary.set(STORAGE_KEYS.backup, raw);
    const mirrorOk = await this.mirror.set(STORAGE_KEYS.backup, raw);
    return primaryOk || mirrorOk;
  }

  private async findBackup(): Promise<{ model: LearnerModel } | null> {
    for (const store of [this.primary, this.mirror]) {
      const result = await store.get(STORAGE_KEYS.backup);
      if (!result.ok || !result.value || result.value.length > MAX_IMPORT_SIZE) continue;
      try {
        return { model: migrateLearnerRecord(backupPayload(result.value)).model };
      } catch {
        continue;
      }
    }
    return null;
  }

  private async quarantine(source: string, raw: string): Promise<void> {
    const clipped = raw.length > MAX_QUARANTINE_RAW ? `${raw.slice(0, MAX_QUARANTINE_RAW)}\n…[truncated]` : raw;
    const existing = await this.readQuarantine();
    if (existing.some((entry) => entry.source === source && entry.raw === clipped)) return;
    const next = [...existing, { at: new Date().toISOString(), source, raw: clipped }].slice(-MAX_QUARANTINE);
    const payload = JSON.stringify(next);
    const wrote = await this.primary.set(STORAGE_KEYS.quarantine, payload);
    if (!wrote) await this.mirror.set(STORAGE_KEYS.quarantine, payload);
    else await this.mirror.set(STORAGE_KEYS.quarantine, payload);
  }
}

export const learnerStore = new IndexedLearnerStore();
