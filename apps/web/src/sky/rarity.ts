/**
 * The rarity line on an event card, worded from a measured Recurrence and nothing else.
 *
 * CLAUDE.md forbids fabricated rewards, so every number here was found by the event finder
 * around the event itself (packages/engine/src/events/recurrence.ts). Where the search hit
 * its cap we say how far we looked, rather than filling the gap.
 */
import { SEARCH_CAP_DAYS, type Recurrence } from '@aletheia/engine';

const YEAR = 365.25;

/** A measured interval in the largest unit that keeps it readable. Display rounding only. */
export function interval(days: number): string {
  if (days < 1 / 24) return `${Math.round(days * 24 * 60)} min`;
  if (days < 1) return `${(days * 24).toFixed(1)} hours`;
  if (days < 90) return `${days.toFixed(1)} days`;
  if (days < 2 * YEAR) return `${(days / 30.436875).toFixed(1)} months`;
  return `${(days / YEAR).toFixed(1)} years`;
}

/** "27.3 days" → the cycle; or the neighbours either side when there is no steady cycle. */
export function rarityLine(r: Recurrence, nowMs: number, unixMsOf: (jdTT: number) => number): string {
  const parts: string[] = [];

  if (r.meanDays !== null && r.samples >= 3) {
    parts.push(`every ${interval(r.meanDays)}`);
  } else if (r.meanDays !== null) {
    parts.push(`about ${interval(r.meanDays)} apart`);
  }

  if (r.previous) parts.push(`last ${interval((nowMs - unixMsOf(r.previous.jdTT)) / 86_400_000)} ago`);
  else if (r.cappedBefore) parts.push(`none in the ${interval(SEARCH_CAP_DAYS)} before`);

  if (r.next) parts.push(`next in ${interval((unixMsOf(r.next.jdTT) - nowMs) / 86_400_000)}`);
  else if (r.cappedAfter) parts.push(`none in the ${interval(SEARCH_CAP_DAYS)} after`);

  if (!parts.length) return 'recurrence not measured';
  return parts.join(' · ');
}

/** How the number was arrived at, for the provenance that every number on a card carries. */
export function rarityTrace(r: Recurrence): Array<{ term: string; value: string }> {
  return [
    { term: 'Signature', value: r.signature },
    { term: 'Occurrences found', value: String(r.samples) },
    { term: 'Window searched', value: `JD TT ${r.searched.startTT.toFixed(1)} – ${r.searched.endTT.toFixed(1)}` },
    { term: 'Method', value: 'event finder re-run around this event; intervals measured between occurrences, not assumed' },
    { term: 'Cap', value: `${interval(SEARCH_CAP_DAYS)} each side, clipped to 1800–2400` },
  ];
}
