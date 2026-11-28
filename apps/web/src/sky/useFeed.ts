/**
 * The feed's data: events either side of an anchor instant, found in the worker and kept
 * ready so a swipe never waits.
 *
 * Index 0 is Now. Positive indices travel forward from the anchor, negative ones back.
 * Events that share an instant are one card (groupByInstant), as on the Truth screen.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { DEFAULT_SETTINGS, type AstroEvent, type EventCheck, type Settings } from '@aletheia/engine';
import { groupByInstant } from '../truth/format.ts';
import { engine } from '../engine/client.ts';
import type { Density } from './density.ts';
import type { FeedEvent } from './EventCard.tsx';

/** Cards fetched ahead of and behind the cursor. */
const AHEAD = 12;
const BEHIND = 6;

/** How far back the backward window reaches, in days, per density. Kept modest on purpose. */
const BACK_DAYS: Record<string, number> = { everything: 2, daily: 20, notable: 400, rare: 4000 };

export interface Feed {
  /** Forward cards, nearest first. */
  forward: FeedEvent[];
  /** Backward cards, nearest first. */
  backward: FeedEvent[];
  loading: boolean;
  error: string | null;
  /** Civil time of a Julian day, from the conversions already fetched. */
  unixMsOf(jdTT: number): number;
  /** Ask the worker to measure how often a card's event happens. */
  measure(index: number, card: FeedEvent): void;
  recurrences: Map<string, FeedEvent['recurrence']>;
}

const settings: Settings = { ...DEFAULT_SETTINGS };

export function useFeed(anchorMs: number, density: Density, enabled: boolean): Feed {
  const [forward, setForward] = useState<FeedEvent[]>([]);
  const [backward, setBackward] = useState<FeedEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recurrences, setRecurrences] = useState<Map<string, FeedEvent['recurrence']>>(new Map());
  const times = useRef(new Map<number, number>());
  const measuring = useRef(new Set<string>());

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    setLoading(true);
    setError(null);

    const kinds = [...density.kinds];
    const grahas = density.grahas ? [...density.grahas] : undefined;

    (async () => {
      try {
        const client = engine();

        const ahead = await client.call('nextEvents', {
          time: { unixMs: anchorMs },
          count: AHEAD,
          kinds,
          ...(grahas && { grahas }),
          settings,
        });
        if (cancelled) return;
        for (const e of ahead) times.current.set(e.instant.jdTT, e.unixMs);
        setForward(toCards(ahead));

        const backDays = BACK_DAYS[density.id] ?? 20;
        const past = await client.call('events', {
          start: { unixMs: anchorMs - backDays * 86_400_000 },
          end: { unixMs: anchorMs },
          kinds,
          ...(grahas && { grahas }),
          settings,
        });
        if (cancelled) return;
        const recent = groupByInstant(past).slice(-BEHIND).reverse();
        const stamps = await client.call('unixMs', { jdTT: recent.map((g) => g[0]!.instant.jdTT) });
        if (cancelled) return;
        recent.forEach((g, i) => times.current.set(g[0]!.instant.jdTT, stamps[i]!));
        setBackward(recent.map((group, i) => ({ group, unixMs: stamps[i]! })));
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : String(e));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [anchorMs, density, enabled]);

  const unixMsOf = useCallback((jdTT: number) => times.current.get(jdTT) ?? jdToUnixApprox(jdTT), []);

  const measure = useCallback((index: number, card: FeedEvent) => {
    const key = `${index}:${card.group[0]!.instant.jdTT}`;
    if (measuring.current.has(key)) return;
    measuring.current.add(key);
    engine()
      .call('recurrence', { event: card.group[0]!, settings })
      .then(async (r) => {
        const stamps = await engine().call('unixMs', {
          jdTT: [r.previous?.jdTT, r.next?.jdTT].filter((x): x is number => typeof x === 'number'),
        });
        let i = 0;
        if (r.previous) times.current.set(r.previous.jdTT, stamps[i++]!);
        if (r.next) times.current.set(r.next.jdTT, stamps[i]!);
        setRecurrences((m) => new Map(m).set(key, r));
      })
      .catch(() => measuring.current.delete(key));
  }, []);

  return { forward, backward, loading, error, unixMsOf, measure, recurrences };
}

function toCards(events: Array<AstroEvent & { check: EventCheck; unixMs: number }>): FeedEvent[] {
  return groupByInstant(events).map((group) => ({ group, unixMs: group[0]!.unixMs }));
}

/**
 * A last resort when a Julian day was never converted by the worker: good to under a
 * second (it ignores the UT1−UTC difference, which never exceeds 0.9 s). Marked here
 * rather than hidden, because every other time in the app is exact.
 */
function jdToUnixApprox(jdTT: number): number {
  return (jdTT - 2440587.5) * 86_400_000;
}
