import { describe, expect, it } from 'vitest';
import { arcPath, atLongitude, elongation, moonPhasePath, NAKSHATRA_BOUNDARIES, progress } from './sky.ts';
import { limbProgress, limbsAt } from './panchangLines.ts';

const near = (a: number, b: number) => Math.abs(a - b) < 1e-9;

describe('placing longitudes on the ring', () => {
  it('puts 0° sidereal at the top and runs clockwise', () => {
    const top = atLongitude(0, 100);
    expect(near(top.x, 0)).toBe(true);
    expect(near(top.y, -100)).toBe(true);

    const quarter = atLongitude(90, 100);
    expect(near(quarter.x, 100)).toBe(true);
    expect(near(quarter.y, 0)).toBe(true);
  });

  it('gives 27 boundaries, 13°20′ apart, starting at 0°', () => {
    expect(NAKSHATRA_BOUNDARIES).toHaveLength(27);
    expect(NAKSHATRA_BOUNDARIES[0]).toBe(0);
    expect(NAKSHATRA_BOUNDARIES[1]).toBeCloseTo(13 + 20 / 60, 12);
    expect(NAKSHATRA_BOUNDARIES.at(-1)).toBeCloseTo(360 - (13 + 20 / 60), 12);
  });
});

describe('elongation', () => {
  const at = (sun: number, moon: number) =>
    [
      { graha: 'sun', sidereal: { longitude: sun } },
      { graha: 'moon', sidereal: { longitude: moon } },
    ] as never;

  it('is the Moon’s lead on the Sun, wrapped into [0, 360)', () => {
    expect(elongation(at(10, 22))).toBeCloseTo(12, 12);
    expect(elongation(at(350, 10))).toBeCloseTo(20, 12);
    expect(elongation(at(10, 350))).toBeCloseTo(340, 12);
  });

  it('is null when a position is missing rather than guessed', () => {
    expect(elongation([] as never)).toBeNull();
  });
});

describe('the Moon’s phase', () => {
  it('draws a path for every phase, and changes with the angle', () => {
    const paths = [0, 45, 90, 135, 180, 225, 270, 315].map((e) => moonPhasePath(e, 10));
    expect(new Set(paths).size).toBe(paths.length);
    for (const p of paths) expect(p.startsWith('M 0 -10')).toBe(true);
  });

  it('is a straight terminator at the quarters, and widest at the syzygies', () => {
    // The semi-minor axis is r·|cos elongation|: zero at 90° and 270°, r at 0° and 180°.
    expect(moonPhasePath(90, 10)).toContain('A 0.0000 10');
    expect(moonPhasePath(270, 10)).toContain('A 0.0000 10');
    expect(moonPhasePath(180, 10)).toContain('A 10.0000 10');
  });
});

describe('progress and arcs', () => {
  it('clamps progress to its span', () => {
    expect(progress(0, 100, 50)).toBe(0.5);
    expect(progress(0, 100, -10)).toBe(0);
    expect(progress(0, 100, 400)).toBe(1);
    expect(progress(100, 100, 100)).toBe(0);
  });

  it('draws nothing at zero and a closed circle at one', () => {
    expect(arcPath(0, 10)).toBe('');
    expect(arcPath(1, 10)).toContain('A 10 10 0 1 1');
    expect(arcPath(0.25, 10)).toContain('M 0 -10');
  });
});

describe('the pañcāṅga strip', () => {
  const strip = {
    rows: [
      {
        id: 'karana' as const,
        label: 'Karaṇa',
        spans: [
          { name: 'Viṣṭi', startJdTT: 1, endJdTT: 2, startMs: 0, endMs: 1_000 },
          { name: 'Bava', startJdTT: 2, endJdTT: 3, startMs: 1_000, endMs: 3_000 },
        ],
      },
    ],
  };

  it('picks the span running at the moment asked, not the one before it', () => {
    expect(limbsAt(strip, 500)[0]!.name).toBe('Viṣṭi');
    expect(limbsAt(strip, 1_000)[0]!.name).toBe('Bava');
    expect(limbsAt(strip, 2_999)[0]!.name).toBe('Bava');
  });

  it('shows nothing rather than a span that has already ended', () => {
    expect(limbsAt(strip, 5_000)).toHaveLength(0);
  });

  it('measures progress through the span that is running', () => {
    expect(limbProgress(limbsAt(strip, 2_000)[0]!, 2_000)).toBeCloseTo(0.5, 12);
  });
});
