/**
 * Where the data goes, and what is allowed to be sent.
 *
 * The endpoint and token are build-time values (docs/SETUP-SHEET.md). They end up inside
 * the JavaScript the app serves, so the token keeps stray traffic out rather than
 * authenticating anyone; the Apps Script's own checks are what protect the Sheet.
 */

export interface ShareConfig {
  url: string;
  token: string;
  configured: boolean;
}

export function shareConfig(): ShareConfig {
  const url = (import.meta.env.VITE_SHEET_URL ?? '').trim();
  const token = (import.meta.env.VITE_SHEET_TOKEN ?? '').trim();
  return { url, token, configured: url.length > 0 && token.length > 0 };
}

/**
 * The only event types that may be sent. An event outside this list is dropped before it
 * reaches the queue, so the list is the whole truth about what leaves a device and the
 * consent screen can name it exactly.
 */
export const EVENT_TYPES = [
  'session',
  'screen',
  'swipe',
  'door',
  'chart-created',
  'trial-run',
  'delete-request',
] as const;
export type EventType = (typeof EVENT_TYPES)[number];

/** What the consent screen lists, in the same order and the same words. */
export const WHAT_IS_SENT: ReadonlyArray<{ heading: string; detail: string }> = [
  {
    heading: 'Which charts you save',
    detail:
      'The label you give a chart, the birth date and time exactly as you typed them, which clock you chose, the place and its coordinates, and how certain the time is.',
  },
  {
    heading: 'How you use the app',
    detail:
      'Sessions, which screens you open, swipes through the feed, which doors you open, charts created, and lab trials run. Counts and timestamps, nothing more.',
  },
  {
    heading: 'This device',
    detail: 'A random install ID, the name you give below if you want to, the kind of device, and the app version.',
  },
];

export const WHAT_IS_NOT_SENT: readonly string[] = [
  'Your location. The only place that is ever sent is a birth place you typed in yourself.',
  'Anything you read, or any chart Aletheia calculates for you. The numbers stay on the device.',
  'Anything at all, until you say yes below. The app works completely without it.',
];

/** The size at which a batch is flushed rather than waiting. */
export const BATCH_SIZE = 25;
/** Hard cap matching the Apps Script's own limit, so a flush is never rejected for size. */
export const MAX_ROWS_PER_REQUEST = 200;
/** The queue is dropped oldest-first past this, so a device that is offline for months is not unbounded. */
export const MAX_QUEUED = 2_000;
