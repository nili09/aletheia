/**
 * The statistics behind Prayogashala's numbers (src/jyotish/stats.ts).
 *
 * The Wilson interval is checked against values worked out independently, against the
 * properties that made us choose it over the normal interval, and by simulation: an
 * interval that claims 95% coverage must cover about 95% of the time.
 */
import { describe, expect, it } from 'vitest';
import { departure, sidakLevel, wilson, Z_95, zFor } from '../src/index.ts';

describe('the Wilson interval', () => {
  it('matches values computed independently', () => {
    // Computed independently from the closed form (a separate implementation in Python),
    // not read off this one. The 50/100 pair also matches the published Wilson tables.
    const a = wilson(50, 100);
    expect(a.low).toBeCloseTo(0.4038, 4);
    expect(a.high).toBeCloseTo(0.5962, 4);

    const b = wilson(1, 100);
    expect(b.low).toBeCloseTo(0.001767, 5);
    expect(b.high).toBeCloseTo(0.054486, 5);
  });

  it('stays inside [0, 1] at the ends, where the normal interval does not', () => {
    const none = wilson(0, 1000);
    // Exactly zero in exact arithmetic; floating point leaves dust well under 1e-12.
    expect(none.low).toBeLessThan(1e-12);
    expect(none.low).toBeGreaterThanOrEqual(0);
    expect(none.high).toBeGreaterThan(0); // the normal interval would give zero width
    expect(none.high).toBeLessThan(0.005);

    const all = wilson(1000, 1000);
    expect(all.high).toBe(1);
    expect(all.low).toBeLessThan(1);
    expect(all.low).toBeGreaterThan(0.995);
  });

  it('narrows as the square root of n', () => {
    const small = wilson(500, 1_000);
    const large = wilson(50_000, 100_000);
    const ratio = (small.high - small.low) / (large.high - large.low);
    expect(ratio).toBeGreaterThan(9);
    expect(ratio).toBeLessThan(11); // √100 = 10
  });

  it('covers the true proportion about 95% of the time', () => {
    // A seeded binomial simulation: 2 000 runs of n = 200 at p = 0.3.
    const p = 0.3;
    const n = 200;
    let state = 12345;
    const next = () => {
      state = (Math.imul(state ^ (state >>> 15), 0x2c1b3c6d) + 1) | 0;
      return ((state >>> 0) % 1_000_000) / 1_000_000;
    };
    let covered = 0;
    const runs = 2_000;
    for (let r = 0; r < runs; r++) {
      let k = 0;
      for (let i = 0; i < n; i++) if (next() < p) k++;
      const ci = wilson(k, n);
      if (ci.low <= p && p <= ci.high) covered++;
    }
    expect(covered / runs).toBeGreaterThan(0.93);
    expect(covered / runs).toBeLessThan(0.98);
  });

  it('labels itself with the level its z implies, and refuses impossible inputs', () => {
    expect(wilson(5, 10).level).toBeCloseTo(0.95, 3);
    expect(() => wilson(11, 10)).toThrow(/outside/);
    expect(() => wilson(1, 0)).toThrow(/positive/);
    expect(() => wilson(1.5, 10)).toThrow(/integers/);
  });
});

describe('multiple comparisons', () => {
  it('tightens the level as the family grows, and leaves a single test alone', () => {
    expect(sidakLevel(0.95, 1)).toBeCloseTo(0.95, 12);
    expect(sidakLevel(0.95, 14)).toBeGreaterThan(0.996);
    expect(sidakLevel(0.95, 14)).toBeLessThan(0.9965);
  });

  it('zFor inverts the normal: 95% gives the familiar 1.96', () => {
    expect(zFor(0.95)).toBeCloseTo(Z_95, 3);
    expect(zFor(sidakLevel(0.95, 14))).toBeGreaterThan(Z_95);
  });
});

describe('departure from a counted expectation', () => {
  it('is zero when the measurement lands on it, and grows with n', () => {
    expect(departure(wilson(500, 1_000), 0.5)).toBeCloseTo(0, 9);
    const small = departure(wilson(520, 1_000), 0.5);
    const large = departure(wilson(52_000, 100_000), 0.5);
    expect(Math.abs(large)).toBeGreaterThan(Math.abs(small));
  });
});
