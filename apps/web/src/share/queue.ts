/**
 * The outbox: rows waiting to reach the Sheet, in IndexedDB beside the charts and trials.
 *
 * Rules the rest of the app depends on:
 *  - Nothing is queued before consent, and nothing is flushed without it.
 *  - A flush never blocks the interface: it is fire-and-forget, posted as text/plain so the
 *    browser sends no CORS preflight, and its response is never read.
 *  - Because the response cannot be read, a flush cannot know whether the server accepted
 *    the rows — only whether the request left. Rows are therefore removed once the request
 *    resolves, and the queue is retried from the start on any failure.
 */
import { withStore } from '../db.ts';
import { BATCH_SIZE, MAX_QUEUED, MAX_ROWS_PER_REQUEST, shareConfig, type EventType } from './config.ts';

const DB = 'aletheia';
const STORE = 'outbox';

/** One row, already shaped for its tab in the Sheet. */
export type OutboxRow =
  | { tab: 'installs'; installId: string; name: string; device: string; appVersion: string; firstSeen: string }
  | {
      tab: 'charts';
      installId: string;
      label: string;
      birthDate: string;
      birthTime: string;
      clock: string;
      utc: string;
      place: string;
      latitude: number;
      longitude: number;
      quality: string;
    }
  | { tab: 'events'; installId: string; timestamp: string; type: EventType; details: string };

interface Queued {
  id?: number;
  row: OutboxRow;
}

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    // The version and the upgrade live in src/birth/store.ts; this opener only reads it.
    const req = indexedDB.open(DB);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T> | void): Promise<T | undefined> {
  const db = await open();
  return new Promise((resolve, reject) => {
    if (!db.objectStoreNames.contains(STORE)) {
      db.close();
      resolve(undefined);
      return;
    }
    const t = db.transaction(STORE, mode);
    const req = run(t.objectStore(STORE));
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

export async function queued(): Promise<Array<Required<Queued>>> {
  return ((await withStore('outbox', 'readonly', (s) => s.getAll())) ?? []) as Array<Required<Queued>>;
}

export async function queueCount(): Promise<number> {
  return ((await withStore('outbox', 'readonly', (s) => s.count())) ?? 0) as number;
}

/** Add rows to the outbox, dropping the oldest if it has grown past its cap. */
export async function enqueue(rows: readonly OutboxRow[]): Promise<void> {
  if (!rows.length) return;
  await withStore('outbox', 'readwrite', (s) => {
    for (const row of rows) s.add({ row } satisfies Queued);
  });
  const over = (await queueCount()) - MAX_QUEUED;
  if (over > 0) {
    const oldest = (await queued()).slice(0, over).map((q) => q.id);
    await withStore('outbox', 'readwrite', (s) => {
      for (const id of oldest) s.delete(id);
    });
  }
}

export async function clearQueue(): Promise<void> {
  await withStore('outbox', 'readwrite', (s) => {
    s.clear();
  });
}

/**
 * The body of a flush. Separated from sending so the shape the Apps Script expects can be
 * checked without a browser: it parses `rows`, requires a `tab` on each, and matches the
 * token exactly.
 */
export function buildPayload(token: string, rows: readonly OutboxRow[]): string {
  return JSON.stringify({ token, rows });
}

export interface FlushResult {
  sent: number;
  /** Rows still waiting afterwards. */
  remaining: number;
  /** Why nothing was sent, when nothing was. */
  skipped?: 'not-configured' | 'offline' | 'empty';
  error?: string;
}

/**
 * Send what is waiting. Safe to call at any time: it does nothing when there is nothing to
 * send, when the device is offline, or when no endpoint was built in.
 */
export async function flush(fetchImpl: typeof fetch = fetch): Promise<FlushResult> {
  const config = shareConfig();
  if (!config.configured) return { sent: 0, remaining: await queueCount(), skipped: 'not-configured' };
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return { sent: 0, remaining: await queueCount(), skipped: 'offline' };
  }

  const waiting = await queued();
  if (!waiting.length) return { sent: 0, remaining: 0, skipped: 'empty' };

  const batch = waiting.slice(0, MAX_ROWS_PER_REQUEST);
  try {
    await fetchImpl(config.url, {
      method: 'POST',
      // text/plain avoids the CORS preflight that application/json would trigger; the Apps
      // Script parses the body as JSON regardless.
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: buildPayload(config.token, batch.map((q) => q.row)),
      // No keepalive: it caps a body at 64 KB, which a full batch can exceed, and it would
      // fail silently past that. A flush is best-effort either way — rows that do not leave
      // stay queued for the next one.
      mode: 'no-cors',
    });
  } catch (e) {
    return { sent: 0, remaining: waiting.length, error: e instanceof Error ? e.message : String(e) };
  }

  await withStore('outbox', 'readwrite', (s) => {
    for (const q of batch) s.delete(q.id);
  });
  return { sent: batch.length, remaining: waiting.length - batch.length };
}

/** Whether there is enough waiting to be worth a flush now rather than later. */
export async function shouldFlush(): Promise<boolean> {
  return (await queueCount()) >= BATCH_SIZE;
}
