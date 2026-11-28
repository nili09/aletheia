/**
 * Measured recurrence (src/events/recurrence.ts), which supplies Vedhashala's rarity line.
 *
 * The point of these tests is that the numbers are measured, not asserted: each is checked
 * against a period known independently of the event finder — the sidereal month, the
 * synodic month, the sidereal year, the Jupiter–Saturn synodic period — and against the
 * finder's own neighbouring events.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { signatureOf, SEARCH_CAP_DAYS, type AstroEvent, type Engine, type EventKind, type Graha } from '../src/index.ts';
import { loadEngine } from './helpers.ts';

let engine: Engine;
beforeAll(async () => {
  engine = await loadEngine();
});

const AT = { unixMs: Date.UTC(2026, 9, 2, 15, 37, 42) };

/** The first event of a kind at or after AT, so every test works on a real one. */
function first(kind: EventKind, grahas?: Graha[]): AstroEvent {
  const [e] = engine.nextEvents(AT, 1, { kinds: [kind], ...(grahas && { grahas }), maxDays: 30_000 });
  expect(e, `no ${kind} found`).toBeDefined();
  return e!;
}

describe('signatures', () => {
  it('separates events a card would word differently, and joins ones it would not', () => {
    const moonIntoLeo = { kind: 'sign-ingress', graha: 'moon', entered: 4 } as AstroEvent;
    const moonIntoVirgo = { kind: 'sign-ingress', graha: 'moon', entered: 5 } as AstroEvent;
    const sunIntoLeo = { kind: 'sign-ingress', graha: 'sun', entered: 4 } as AstroEvent;
    expect(signatureOf(moonIntoLeo)).toBe(signatureOf({ ...moonIntoLeo } as AstroEvent));
    expect(signatureOf(moonIntoLeo)).not.toBe(signatureOf(moonIntoVirgo));
    expect(signatureOf(moonIntoLeo)).not.toBe(signatureOf(sunIntoLeo));
  });
});

describe('measured periods', () => {
  it('the Moon re-enters the same sign after a sidereal month (27.32 d)', () => {
    const e = first('sign-ingress', ['moon']);
    const r = engine.recurrence(e);
    expect(r.previous).not.toBeNull();
    expect(r.next).not.toBeNull();
    expect(r.meanDays!).toBeGreaterThan(27.2);
    expect(r.meanDays!).toBeLessThan(27.5);
    // The neighbours really are one period away on each side.
    expect(r.next!.jdTT - e.instant.jdTT).toBeCloseTo(r.meanDays!, 0);
    expect(e.instant.jdTT - r.previous!.jdTT).toBeCloseTo(r.meanDays!, 0);
  });

  it('new moons recur after a synodic month (29.53 d)', () => {
    const r = engine.recurrence(first('new-moon'));
    expect(r.meanDays!).toBeGreaterThan(29.2);
    expect(r.meanDays!).toBeLessThan(29.9);
    expect(r.samples).toBeGreaterThanOrEqual(3);
  });

  it('a saṅkrānti recurs after a sidereal year (365.26 d)', () => {
    const r = engine.recurrence(first('sankranti'));
    expect(r.meanDays!).toBeGreaterThan(365.0);
    expect(r.meanDays!).toBeLessThan(365.5);
  });

  it('Jupiter meets Saturn about every 19.9 years, found only once the window widens', () => {
    const e = first('conjunction', ['jupiter', 'saturn']);
    const r = engine.recurrence(e);
    expect(r.previous).not.toBeNull();
    expect(r.next).not.toBeNull();
    expect(r.meanDays! / 365.25).toBeGreaterThan(19);
    expect(r.meanDays! / 365.25).toBeLessThan(21);
  });
});

describe('honesty of the window', () => {
  it('reports the window it searched, clipped to full precision, and never guesses past it', () => {
    const e = first('new-moon');
    const r = engine.recurrence(e);
    expect(r.searched.startTT).toBeLessThanOrEqual(e.instant.jdTT);
    expect(r.searched.endTT).toBeGreaterThanOrEqual(e.instant.jdTT);
    expect(r.searched.endTT - r.searched.startTT).toBeLessThanOrEqual(2 * SEARCH_CAP_DAYS + 1);
    expect(r.cappedBefore).toBe(r.previous === null);
    expect(r.cappedAfter).toBe(r.next === null);
  });

  it('every occurrence it counted really carries the event’s signature', () => {
    const e = first('station', ['mercury']);
    const r = engine.recurrence(e);
    expect(r.signature).toBe(signatureOf(e));
    for (const n of [r.previous, r.next]) {
      if (!n) continue;
      const near = engine.events({
        start: { jdTT: n.jdTT - 0.01 },
        end: { jdTT: n.jdTT + 0.01 },
        kinds: ['station'],
        grahas: ['mercury'],
      });
      expect(near.some((x) => signatureOf(x) === r.signature)).toBe(true);
    }
  });
});
