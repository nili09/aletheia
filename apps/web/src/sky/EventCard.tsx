/**
 * One event, full screen: what happened, exactly when, how often it happens, and the two
 * doors. Every number on it can be tapped for where it came from.
 */
import { useState } from 'react';
import type { AstroEvent, EventCheck, Recurrence } from '@aletheia/engine';
import { clock, describeEvents, shortDate } from '../truth/format.ts';
import { doorsFor } from './doors.ts';
import { FigureView } from './Figures.tsx';
import { rarityLine, rarityTrace } from './rarity.ts';

export interface FeedEvent {
  /** Events sharing an instant: one boundary crossing reads as one card. */
  group: Array<AstroEvent & { check?: EventCheck }>;
  unixMs: number;
  /** Filled in when the card becomes current; until then the rarity line waits. */
  recurrence?: Recurrence | undefined;
}

export type Door = 'mantra' | 'yantra' | null;

export interface EventCardProps {
  event: FeedEvent;
  door: Door;
  /** Civil time of a Julian day, for the rarity line; the worker supplies the conversion. */
  unixMsOf: (jdTT: number) => number;
  /** Marks the card as touching a saved chart, when My Sky is on. */
  touches?: string | null | undefined;
}

export function EventCard({ event, door, unixMsOf, touches }: EventCardProps) {
  const first = event.group[0]!;
  const doors = doorsFor(first);
  const [trace, setTrace] = useState<string | null>(null);

  return (
    <article className="card" aria-label={describeEvents(event.group)}>
      <header className="card-head">
        <p className="card-when">
          <time dateTime={new Date(event.unixMs).toISOString()}>{clock(event.unixMs)}</time>
          <span className="muted"> · {shortDate(event.unixMs)}</span>
        </p>
        <h2 className="card-title">{describeEvents(event.group)}</h2>
        <p className="card-deva" lang="sa">
          {devanagariFor(event.group)}
        </p>
        {touches && <p className="card-touches">Touches {touches}</p>}
      </header>

      {door === null && (
        <section className="card-body">
          <button type="button" className="card-rarity" onClick={() => setTrace(trace === 'rarity' ? null : 'rarity')} aria-expanded={trace === 'rarity'}>
            {event.recurrence ? rarityLine(event.recurrence, event.unixMs, unixMsOf) : 'measuring how often this happens…'}
          </button>
          {trace === 'rarity' && event.recurrence && (
            <dl className="trace">
              {rarityTrace(event.recurrence).map((t) => (
                <div className="item" key={t.term}>
                  <dt>{t.term}</dt>
                  <dd>{t.value}</dd>
                </div>
              ))}
            </dl>
          )}
          {first.check && (
            <p className="muted card-check">
              crossing re-checked at ±0.5 s: {first.check.ok ? 'confirmed' : 'not confirmed'}
            </p>
          )}
          <p className="card-doors muted">swipe ← Mantra · Yantra →</p>
        </section>
      )}

      {door === 'mantra' && <MantraDoor doors={doors} />}
      {door === 'yantra' && <YantraDoor doors={doors} />}
    </article>
  );
}

function MantraDoor({ doors }: { doors: ReturnType<typeof doorsFor> }) {
  return (
    <section className="card-body door door-mantra" aria-label="Mantra">
      <h3 className="door-title">Mantra · {doors.title}</h3>
      {doors.silence && <p className="door-silence">{doors.silence}</p>}
      {doors.citations.map((c) => (
        <blockquote key={c.reference} className="verse">
          <p className="verse-text" lang="sa">
            {c.text}
          </p>
          {c.iast && <p className="verse-iast">{c.iast}</p>}
          {c.translation ? <p className="verse-translation">{c.translation}</p> : <p className="muted">Not yet translated.</p>}
          <footer className="verse-source muted">
            {c.reference} · {c.work}
          </footer>
        </blockquote>
      ))}
      {doors.decided && <p className="door-note">Decided: {doors.decided}</p>}
      {doors.open && <p className="door-note door-open">Open: {doors.open}</p>}
    </section>
  );
}

function YantraDoor({ doors }: { doors: ReturnType<typeof doorsFor> }) {
  return (
    <section className="card-body door door-yantra" aria-label="Yantra">
      <h3 className="door-title">Yantra · {doors.title}</h3>
      <FigureView figure={doors.figure} />
      <p className="door-yantra-text">{doors.yantra}</p>
      {doors.provisional && <p className="door-note door-open">This reading is provisional (docs/CANON.md).</p>}
    </section>
  );
}

/** The event in Devanāgarī, from the names the engine already holds in that script. */
function devanagariFor(group: readonly AstroEvent[]): string {
  const parts: string[] = [];
  for (const e of group) {
    switch (e.kind) {
      case 'new-moon':
        parts.push('अमावास्या');
        break;
      case 'full-moon':
        parts.push('पूर्णिमा');
        break;
      case 'sankranti':
        parts.push('संक्रान्ति');
        break;
      case 'station':
        parts.push(e.turns === 'retrograde' ? 'वक्री' : 'मार्गी');
        break;
      case 'conjunction':
        parts.push('युति');
        break;
      case 'sign-ingress':
        parts.push('राशि प्रवेश');
        break;
      case 'nakshatra-ingress':
      case 'pada-ingress':
        parts.push('नक्षत्र प्रवेश');
        break;
      case 'tithi':
        parts.push('तिथि');
        break;
    }
  }
  return [...new Set(parts)].join(' · ');
}
