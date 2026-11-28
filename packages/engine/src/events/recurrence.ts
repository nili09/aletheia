/**
 * How often an event of this kind actually happens, measured rather than asserted.
 *
 * Vedhashala's cards carry a rarity line, and CLAUDE.md forbids fabricated rewards: the
 * line must come from the ephemeris. So for a found event we search outward from it for
 * other events with the same signature — the same graha entering the same sign, the same
 * pair meeting, the same tithi beginning — and report what we measured.
 *
 * The search widens by a factor of four until it has a neighbour on each side, or until it
 * reaches SEARCH_CAP_DAYS. A single findEvents window may not exceed its own limit, so the
 * cap is one call's worth either side; past it we say how far we looked instead of guessing.
 * The window is also clipped to 1800–2400, where the ephemeris is at full precision.
 */
import { FULL_PRECISION_JD_TT } from '../precision.ts';
import type { SwissEph } from '../swe/swisseph.ts';
import type { Graha, NodeKind } from '../grahas.ts';
import { instantFromJdTT, type Instant } from '../time.ts';
import { findEvents, type AstroEvent, type EventKind } from './events.ts';

/** Widest half-window searched, days: a little under 49 years, so one call stays legal. */
export const SEARCH_CAP_DAYS = 18_000;

/** First half-window, days. Most events recur well inside it. */
const FIRST_SPAN = 2;

/** Two events share a signature when a card would describe them with the same words. */
export function signatureOf(e: AstroEvent): string {
  switch (e.kind) {
    case 'sign-ingress':
    case 'nakshatra-ingress':
    case 'pada-ingress':
    case 'sankranti':
      return `${e.kind}:${e.graha}:${e.entered}`;
    case 'station':
      return `station:${e.graha}:${e.turns}`;
    case 'conjunction':
      return `conjunction:${e.grahas[0]}:${e.grahas[1]}`;
    case 'new-moon':
    case 'full-moon':
      return e.kind;
    case 'tithi':
      return `tithi:${e.tithi}`;
  }
}

/** The grahas whose motion decides an event, so the search can ask for no more than it needs. */
function grahasOf(e: AstroEvent): Graha[] {
  switch (e.kind) {
    case 'sign-ingress':
    case 'nakshatra-ingress':
    case 'pada-ingress':
    case 'sankranti':
    case 'station':
      return [e.graha];
    case 'conjunction':
      return [...e.grahas];
    default:
      return ['sun', 'moon'];
  }
}

export interface Recurrence {
  signature: string;
  /** The nearest earlier occurrence found, or null if none within the window searched. */
  previous: Instant | null;
  /** The nearest later occurrence found, or null if none within the window searched. */
  next: Instant | null;
  /**
   * Mean interval between consecutive occurrences across the window, days, or null when
   * fewer than two were found. Measured from the occurrences themselves.
   */
  meanDays: number | null;
  /** Occurrences the mean rests on, the event itself included. */
  samples: number;
  /** The window actually searched, JD TT, after clipping to full precision. */
  searched: { startTT: number; endTT: number };
  /** The search reached its cap (or the edge of full precision) without a neighbour. */
  cappedBefore: boolean;
  cappedAfter: boolean;
}

/**
 * Measure the recurrence of `event`. The caller has already prepared the ayanamsa on `swe`
 * (Engine.recurrence does), as findEvents expects.
 */
export function recurrenceOf(swe: SwissEph, node: NodeKind, event: AstroEvent): Recurrence {
  const signature = signatureOf(event);
  const kinds: EventKind[] = [event.kind];
  const grahas = grahasOf(event);
  const t = event.instant.jdTT;

  let span = FIRST_SPAN;
  let times: number[] = [];
  let startTT = t;
  let endTT = t;

  for (;;) {
    startTT = Math.max(t - span, FULL_PRECISION_JD_TT.first);
    endTT = Math.min(t + span, FULL_PRECISION_JD_TT.last);
    times = findEvents(swe, { startTT, endTT, kinds, grahas, node })
      .filter((e) => signatureOf(e) === signature)
      .map((e) => e.instant.jdTT);

    const hasBefore = times.some((x) => x < t) || startTT <= FULL_PRECISION_JD_TT.first;
    const hasAfter = times.some((x) => x > t) || endTT >= FULL_PRECISION_JD_TT.last;
    if ((hasBefore && hasAfter) || span >= SEARCH_CAP_DAYS) break;
    span = Math.min(span * 4, SEARCH_CAP_DAYS);
  }

  // The event itself may be absent from the list when its time sits exactly on the window
  // edge; fold it in so the intervals below are the real ones.
  if (!times.some((x) => Math.abs(x - t) < 1e-9)) times = [...times, t].sort((a, b) => a - b);

  const before = times.filter((x) => x < t);
  const after = times.filter((x) => x > t);
  const previous = before.length ? instantFromJdTT(swe, before[before.length - 1]!) : null;
  const next = after.length ? instantFromJdTT(swe, after[0]!) : null;
  const meanDays = times.length >= 2 ? (times[times.length - 1]! - times[0]!) / (times.length - 1) : null;

  return {
    signature,
    previous,
    next,
    meanDays,
    samples: times.length,
    searched: { startTT, endTT },
    cappedBefore: !previous,
    cappedAfter: !next,
  };
}
