import { describe, expect, it } from 'vitest';
import type { AstroEvent } from '@aletheia/engine';
import { doorsFor } from './doors.ts';
import { DENSITIES, densityById, nextDensity } from './density.ts';
import { longitudeOf, touches } from './mySky.ts';
import { interval, rarityLine } from './rarity.ts';
import { isDevanagari } from './translit.ts';

const tithi = { kind: 'tithi', tithi: 5, boundary: 48, instant: { jdTT: 2_461_000 } } as AstroEvent;
const station = { kind: 'station', graha: 'mercury', turns: 'retrograde', longitude: 123.5, instant: { jdTT: 2_461_000 } } as AstroEvent;
const conjunction = { kind: 'conjunction', grahas: ['jupiter', 'saturn'], longitude: 300, instant: { jdTT: 2_461_000 } } as AstroEvent;
const ingress = { kind: 'sign-ingress', graha: 'moon', entered: 4, left: 3, boundary: 120, motion: 'direct', instant: { jdTT: 2_461_000 } } as AstroEvent;

describe('the Mantra door', () => {
  it('carries the verse, a transliteration and our own translation', () => {
    const d = doorsFor(tithi);
    expect(d.ruleId).toBe('tithi');
    expect(d.citations.length).toBeGreaterThan(0);
    const first = d.citations[0]!;
    expect(first.text.length).toBeGreaterThan(0);
    expect(first.work).toContain('Siddhānta');
    if (isDevanagari(first.text)) expect(first.iast).not.toBeNull();
  });

  it('stays empty, and says why, where no consulted text speaks to the event', () => {
    for (const e of [station, conjunction]) {
      const d = doorsFor(e);
      expect(d.ruleId).toBeNull();
      expect(d.citations).toHaveLength(0);
      expect(d.silence).toMatch(/no verse|none of the consulted texts/i);
      expect(d.yantra.length).toBeGreaterThan(40);
    }
  });

  it('marks a reading as provisional and shows what is open, when it is', () => {
    const d = doorsFor({ kind: 'sankranti', graha: 'sun', entered: 0, left: 11, boundary: 0, motion: 'direct', instant: { jdTT: 2_461_000 } } as AstroEvent);
    expect(d.ruleId).toBe('lunar-month');
    expect(d.provisional).toBe(true);
    expect(d.open).not.toBeNull();
  });

  it('never invents a translation it does not have', () => {
    for (const e of [tithi, ingress]) {
      for (const c of doorsFor(e).citations) {
        if (c.translation !== null) expect(c.translation.length).toBeGreaterThan(0);
      }
    }
  });
});

describe('the Yantra door', () => {
  it('picks the figure that shows the mechanism', () => {
    expect(doorsFor(tithi).figure).toBe('elongation');
    expect(doorsFor(station).figure).toBe('overtaking');
    expect(doorsFor(conjunction).figure).toBe('meeting');
    expect(doorsFor(ingress).figure).toBe('boundary');
  });
});

describe('the density dial', () => {
  it('narrows as it turns, and comes back round', () => {
    const counts = DENSITIES.map((d) => d.kinds.length);
    expect(counts[0]).toBeGreaterThan(counts.at(-1)!);
    expect(nextDensity(DENSITIES.at(-1)!)).toBe(DENSITIES[0]);
    expect(densityById('nonsense').id).toBe('daily');
  });

  it('drops the Moon first, since its padas come several an hour', () => {
    const notable = densityById('notable');
    expect(notable.grahas).toBeDefined();
    expect(notable.grahas).not.toContain('moon');
    expect(densityById('everything').grahas).toBeUndefined();
  });
});

describe('My Sky', () => {
  const chart = { label: 'Nilesh', points: [{ name: 'Candra', longitude: 121 }] };

  it('reports the longitude an event happens at, and none for a tithi', () => {
    expect(longitudeOf(ingress)).toBe(120);
    expect(longitudeOf(station)).toBe(123.5);
    expect(longitudeOf(tithi)).toBeNull();
  });

  it('touches a chart when the event shares a nakṣatra with one of its points', () => {
    // 120° and 121° are both in Maghā (120°–133°20′).
    expect(touches([ingress], chart)).toContain('Candra');
    expect(touches([ingress], null)).toBeNull();
    expect(touches([{ ...ingress, boundary: 30 } as AstroEvent], chart)).toBeNull();
  });

  it('never touches on a tithi, which has no single longitude', () => {
    expect(touches([tithi], chart)).toBeNull();
  });
});

describe('the rarity line', () => {
  const unixMsOf = (jdTT: number) => (jdTT - 2440587.5) * 86_400_000;
  const now = unixMsOf(2_461_000);

  it('reads an interval in a unit a person can hold', () => {
    expect(interval(0.002)).toContain('min');
    expect(interval(0.5)).toContain('hours');
    expect(interval(27.32)).toBe('27.3 days');
    expect(interval(7305)).toBe('20.0 years');
  });

  it('gives the cycle when there is one, and the neighbours either way', () => {
    const line = rarityLine(
      { signature: 'x', previous: { jdTT: 2_460_972.7 } as never, next: { jdTT: 2_461_027.3 } as never, meanDays: 27.32, samples: 5, searched: { startTT: 0, endTT: 1 }, cappedBefore: false, cappedAfter: false },
      now,
      unixMsOf,
    );
    expect(line).toContain('every 27.3 days');
    expect(line).toContain('last');
    expect(line).toContain('next in');
  });

  it('says how far it looked rather than filling a gap', () => {
    const line = rarityLine(
      { signature: 'x', previous: null, next: null, meanDays: null, samples: 1, searched: { startTT: 0, endTT: 1 }, cappedBefore: true, cappedAfter: true },
      now,
      unixMsOf,
    );
    expect(line).toContain('none in the');
    expect(line).not.toContain('NaN');
  });
});
