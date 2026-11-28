/**
 * The one way anything is recorded for sending. Everything else in the app calls these.
 *
 * Consent is checked here, at the single point where a row is created, so no screen has to
 * remember to. Before consent, nothing is queued at all — not held back, not queued and
 * dropped later: never written.
 */
import { EVENT_TYPES, type EventType } from './config.ts';
import { enqueue, flush, shouldFlush, type OutboxRow } from './queue.ts';

const CONSENT_KEY = 'aletheia.share.consent';
const INSTALL_KEY = 'aletheia.share.install';
const NAME_KEY = 'aletheia.share.name';
const FIRST_SEEN_KEY = 'aletheia.share.firstSeen';

export type ConsentState = 'unasked' | 'yes' | 'no';

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* a device that refuses storage simply shares nothing */
  }
}

export function consent(): ConsentState {
  const v = read(CONSENT_KEY);
  return v === 'yes' || v === 'no' ? v : 'unasked';
}

export function setConsent(state: 'yes' | 'no'): void {
  write(CONSENT_KEY, state);
}

/** A random identifier for this install. It is not derived from anything about the device. */
export function installId(): string {
  let id = read(INSTALL_KEY);
  if (!id) {
    id = crypto.randomUUID();
    write(INSTALL_KEY, id);
  }
  return id;
}

export function shareName(): string {
  return read(NAME_KEY) ?? '';
}

export function setShareName(name: string): void {
  write(NAME_KEY, name.trim().slice(0, 80));
}

function firstSeen(): string {
  let t = read(FIRST_SEEN_KEY);
  if (!t) {
    t = new Date().toISOString();
    write(FIRST_SEEN_KEY, t);
  }
  return t;
}

/** The app's version, as the build stamped it. */
export const APP_VERSION = __APP_VERSION__;

/** The kind of device, in the broadest terms the user agent gives. Never a fingerprint. */
export function deviceLabel(): string {
  const ua = typeof navigator === 'undefined' ? '' : navigator.userAgent;
  if (/iPad/.test(ua)) return 'iPad';
  if (/iPhone/.test(ua)) return 'iPhone';
  if (/Android/.test(ua)) return 'Android';
  if (/Macintosh/.test(ua)) return 'Mac';
  if (/Windows/.test(ua)) return 'Windows';
  if (/Linux/.test(ua)) return 'Linux';
  return 'other';
}

/** Queue the install row. Called once, when consent is first given. */
export async function recordInstall(): Promise<void> {
  if (consent() !== 'yes') return;
  await enqueue([
    {
      tab: 'installs',
      installId: installId(),
      name: shareName(),
      device: deviceLabel(),
      appVersion: APP_VERSION,
      firstSeen: firstSeen(),
    },
  ]);
}

export interface ChartRow {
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

export async function recordChart(chart: ChartRow): Promise<void> {
  if (consent() !== 'yes') return;
  await enqueue([{ tab: 'charts', installId: installId(), ...chart }]);
  await maybeFlush();
}

/**
 * Record something done. `details` is a short plain string — a screen name, a direction, a
 * count — never free text from the person and never anything calculated for them.
 */
export async function recordEvent(type: EventType, details = ''): Promise<void> {
  if (consent() !== 'yes') return;
  if (!EVENT_TYPES.includes(type)) return;
  await enqueue([
    { tab: 'events', installId: installId(), timestamp: new Date().toISOString(), type, details: String(details).slice(0, 200) },
  ]);
  await maybeFlush();
}

/**
 * Ask for the data to be deleted. The row says which install to remove; the removal itself
 * is Nilesh's to do in the Sheet, which the Settings screen says plainly.
 */
export async function requestDeletion(): Promise<void> {
  await enqueue([
    { tab: 'events', installId: installId(), timestamp: new Date().toISOString(), type: 'delete-request', details: deviceLabel() },
  ]);
  await flush();
  setConsent('no');
}

/** Fire-and-forget: never awaited by a screen, never allowed to reject into one. */
export function track(type: EventType, details = ''): void {
  void recordEvent(type, details).catch(() => undefined);
}

async function maybeFlush(): Promise<void> {
  if (await shouldFlush()) void flush().catch(() => undefined);
}

/**
 * Start sharing for this session: flush whatever is waiting, and flush again whenever the
 * device comes back online or the app is hidden.
 */
export function startSharing(): () => void {
  if (consent() !== 'yes') return () => undefined;
  track('session', deviceLabel());
  const go = () => void flush().catch(() => undefined);
  go();
  const onHide = () => {
    if (document.visibilityState === 'hidden') go();
  };
  addEventListener('online', go);
  document.addEventListener('visibilitychange', onHide);
  return () => {
    removeEventListener('online', go);
    document.removeEventListener('visibilitychange', onHide);
  };
}
