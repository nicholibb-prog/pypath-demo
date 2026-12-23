export interface KvBackend {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
  delete(key: string): Promise<void>;
  /** Optional atomic multi-put. IndexedDB uses one transaction. */
  setMany?(pairs: ReadonlyArray<readonly [string, string]>): Promise<void>;
}

const DB_NAME = "pypath";
const STORE = "kv";
const DB_VERSION = 1;

let opening: Promise<IDBDatabase> | null = null;

function hasIdb(): boolean {
  return typeof indexedDB !== "undefined" && indexedDB !== null;
}

/** Drop the cached connection. Tests swap in a fresh IndexedDB factory. */
export function resetIdbSession(): void {
  opening = null;
}

function openDb(): Promise<IDBDatabase> {
  if (!hasIdb()) return Promise.reject(new Error("IndexedDB is unavailable"));
  if (opening) return opening;
  const factory = indexedDB;
  const attempt = new Promise<IDBDatabase>((resolve, reject) => {
    const req = factory.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
    };
    req.onsuccess = () => {
      const db = req.result;
      db.onversionchange = () => {
        db.close();
        if (opening === attempt) opening = null;
      };
      db.onclose = () => {
        if (opening === attempt) opening = null;
      };
      resolve(db);
    };
    req.onerror = () => {
      if (opening === attempt) opening = null;
      reject(req.error ?? new Error("IndexedDB open failed"));
    };
  });
  opening = attempt;
  attempt.catch(() => {
    if (opening === attempt) opening = null;
  });
  return attempt;
}

function requestToPromise<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("IndexedDB request failed"));
  });
}

async function withTx<T>(
  mode: IDBTransactionMode,
  fn: (store: IDBObjectStore) => T | Promise<T>,
  waitComplete = false,
): Promise<T> {
  const db = await openDb();
  let tx: IDBTransaction;
  try {
    tx = db.transaction(STORE, mode);
  } catch (err) {
    opening = null;
    throw err;
  }
  const store = tx.objectStore(STORE);
  const completed = waitComplete
    ? new Promise<void>((resolve, reject) => {
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error ?? new Error("IndexedDB transaction failed"));
        tx.onabort = () => reject(tx.error ?? new Error("IndexedDB transaction aborted"));
      })
    : null;
  const result = await fn(store);
  if (completed) await completed;
  return result;
}

/** Read a raw IndexedDB value. Throws when the database cannot be read. */
export async function idbGetRaw(key: string): Promise<unknown> {
  return withTx("readonly", (store) => requestToPromise(store.get(key)));
}

export const idbBackend: KvBackend = {
  async get(key) {
    if (!hasIdb()) return null;
    try {
      const value = await idbGetRaw(key);
      return typeof value === "string" ? value : null;
    } catch {
      return null;
    }
  },
  async set(key, value) {
    await withTx(
      "readwrite",
      (store) => {
        store.put(value, key);
      },
      true,
    );
  },
  async setMany(pairs) {
    await withTx(
      "readwrite",
      (store) => {
        for (const [key, value] of pairs) store.put(value, key);
      },
      true,
    );
  },
  async delete(key) {
    if (!hasIdb()) return;
    await withTx(
      "readwrite",
      (store) => {
        store.delete(key);
      },
      true,
    );
  },
};
