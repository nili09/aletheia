/**
 * The one IndexedDB database the app uses, and the one place its version and stores are
 * declared.
 *
 * Three things live here: saved charts (src/birth/store.ts), lab trials (src/lab/trial.ts)
 * and the sharing queue (src/share/queue.ts). They must all open at the same version and
 * create the same stores. Opening without a version creates the database empty, and
 * opening at an older version than it has fails outright — either way the stores vanish
 * and writes go nowhere, silently.
 */

export const DB_NAME = 'aletheia';

/** Version 1 was charts alone; 2 adds trials and the outbox. */
export const DB_VERSION = 2;

export const STORES = {
  charts: { keyPath: 'id' },
  trials: { keyPath: 'id' },
  outbox: { keyPath: 'id', autoIncrement: true },
} as const;

export type StoreName = keyof typeof STORES;

export function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      for (const [name, options] of Object.entries(STORES)) {
        if (!db.objectStoreNames.contains(name)) db.createObjectStore(name, options);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

/** Run one transaction against one store, closing the database afterwards either way. */
export async function withStore<T>(
  store: StoreName,
  mode: IDBTransactionMode,
  run: (s: IDBObjectStore) => IDBRequest<T> | void,
): Promise<T | undefined> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const t = db.transaction(store, mode);
    const req = run(t.objectStore(store));
    t.oncomplete = () => {
      db.close();
      resolve(req ? req.result : undefined);
    };
    t.onerror = t.onabort = () => {
      db.close();
      reject(t.error);
    };
  });
}
