import { IDBFactory } from "fake-indexeddb";
import { beforeEach, describe, expect, it } from "vitest";
import { idbBackend, resetIdbSession } from "./kv";

beforeEach(() => {
  resetIdbSession();
  globalThis.indexedDB = new IDBFactory();
});

describe("idbBackend", () => {
  it("stores, reads, and deletes strings in the pypath database", async () => {
    expect(await idbBackend.get("learner.v1")).toBeNull();
    await idbBackend.set("learner.v1", "alpha");
    expect(await idbBackend.get("learner.v1")).toBe("alpha");
    await idbBackend.setMany?.([
      ["learner.v1", "beta"],
      ["learner.v1.backup", "alpha"],
    ]);
    expect(await idbBackend.get("learner.v1")).toBe("beta");
    expect(await idbBackend.get("learner.v1.backup")).toBe("alpha");
    await idbBackend.delete("learner.v1");
    expect(await idbBackend.get("learner.v1")).toBeNull();
    expect(await idbBackend.get("learner.v1.backup")).toBe("alpha");
  });

  it("ignores non-string records instead of crashing the load path", async () => {
    await idbBackend.set("learner.v1", "ok");
    await new Promise<void>((resolve, reject) => {
      const req = indexedDB.open("pypath", 1);
      req.onerror = () => reject(req.error ?? new Error("open"));
      req.onsuccess = () => {
        const db = req.result;
        const tx = db.transaction("kv", "readwrite");
        tx.onerror = () => reject(tx.error ?? new Error("tx"));
        tx.oncomplete = () => resolve();
        tx.objectStore("kv").put({ nope: true }, "learner.v1");
      };
    });
    resetIdbSession();
    expect(await idbBackend.get("learner.v1")).toBeNull();
  });

  it("closes on versionchange so another open can upgrade", async () => {
    await idbBackend.set("learner.v1", "v1");
    const upgraded = await new Promise<boolean>((resolve, reject) => {
      const req = indexedDB.open("pypath", 2);
      const timer = setTimeout(() => reject(new Error("IndexedDB upgrade blocked")), 1000);
      req.onerror = () => {
        clearTimeout(timer);
        reject(req.error ?? new Error("upgrade failed"));
      };
      req.onsuccess = () => {
        clearTimeout(timer);
        req.result.close();
        resolve(true);
      };
    });
    expect(upgraded).toBe(true);
  });
});
