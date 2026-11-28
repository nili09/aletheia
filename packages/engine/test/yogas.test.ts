/**
 * The Chance Atlas definitions (src/jyotish/yogas.ts) and its sampling (src/jyotish/atlas.ts).
 *
 * Each predicate is checked on charts built by hand, where the answer can be read off the
 * signs without running anything. The sampling is checked for the property the lab depends
 * on: chart i of a run depends only on the seed and i, never on how the run was batched.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import {
  ATLAS_YOGAS,
  drawsFor,
  emptyCounts,
  evaluateYogas,
  mergeCounts,
  sampleFor,
  yogaById,
  type Engine,
  type Graha,
  type Place,
  type YogaChart,
} from '../src/index.ts';
import { loadEngine } from './helpers.ts';

/** A chart from signs alone: each graha placed at 15° of the sign given. */
function chart(lagna: number, signs: Partial<Record<Graha, number>>): YogaChart {
  const longitudes = {} as Record<Graha, number>;
  const all: Graha[] = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'rahu', 'ketu'];
  for (const g of all) longitudes[g] = (signs[g] ?? 0) * 30 + 15;
  return { lagna, longitudes };
}

const holds = (id: string, c: YogaChart) => yogaById(id)!.holds(c);

describe('Maṅgala doṣa', () => {
  it('holds from the lagna in exactly the six houses named, and nowhere else', () => {
    for (let house = 1; house <= 12; house++) {
      // Lagna Meṣa (0); Mars placed in the sign that is `house` from it.
      const c = chart(0, { mars: house - 1 });
      expect(holds('manglik-lagna', c), `house ${house}`).toBe([1, 2, 4, 7, 8, 12].includes(house));
    }
  });

  it('the three-reference reading also fires from the Moon or Venus', () => {
    // Mars in the 3rd from the lagna: clean by the first reading.
    const c = chart(0, { mars: 2, moon: 1, venus: 5 });
    expect(holds('manglik-lagna', c)).toBe(false);
    // From the Moon in Vṛṣabha (1), Mars in Mithuna (2) is the 2nd.
    expect(holds('manglik-three', c)).toBe(true);
  });

  it('the cancellations remove it, and only for the reasons stated', () => {
    // Mars in the 8th from the lagna, in Vṛścika — its own sign.
    const own = chart(0, { mars: 7 });
    expect(holds('manglik-lagna', own)).toBe(true);
    expect(holds('manglik-lagna-cancelled', own)).toBe(false);

    // Mars in the 4th, in Karka — its debilitation, no cancellation.
    const plain = chart(0, { mars: 3 });
    expect(holds('manglik-lagna-cancelled', plain)).toBe(true);

    // Same placement, but Jupiter joins it.
    expect(holds('manglik-lagna-cancelled', chart(0, { mars: 3, jupiter: 3 }))).toBe(false);
  });
});

describe('Gajakesarī', () => {
  it('holds when Jupiter is in a kendra from the Moon, counted from the Moon and not the lagna', () => {
    for (let house = 1; house <= 12; house++) {
      const c = chart(5, { moon: 1, jupiter: (1 + house - 1) % 12 });
      expect(holds('gajakesari', c), `house ${house}`).toBe([1, 4, 7, 10].includes(house));
    }
  });
});

describe('Kemadruma', () => {
  it('holds only when the 2nd and 12th from the Moon are both empty of the five', () => {
    const moonAlone = chart(0, { moon: 4, sun: 4, rahu: 5, ketu: 11 });
    // The Sun, Rahu and Ketu are excluded, so flanking signs are still "empty".
    expect(holds('kemadruma', moonAlone)).toBe(true);

    expect(holds('kemadruma', chart(0, { moon: 4, venus: 5 }))).toBe(false); // 2nd occupied
    expect(holds('kemadruma', chart(0, { moon: 4, saturn: 3 }))).toBe(false); // 12th occupied
  });
});

describe('the Pañca Mahāpuruṣa yogas', () => {
  it('each needs its own planet both dignified and in a kendra from the lagna', () => {
    // Saturn in Kumbha (10), its own sign, in the 11th from Meṣa lagna: no kendra.
    expect(holds('sasa', chart(0, { saturn: 10 }))).toBe(false);
    // Saturn in Tulā (6), its exaltation, which is the 7th from Meṣa: both conditions.
    expect(holds('sasa', chart(0, { saturn: 6 }))).toBe(true);
    // Jupiter in Karka (3), its exaltation, the 4th from Meṣa.
    expect(holds('hamsa', chart(0, { jupiter: 3 }))).toBe(true);
    // Jupiter in a kendra but undignified.
    expect(holds('hamsa', chart(0, { jupiter: 0 }))).toBe(false);
  });

  it('is five separate definitions, one per planet', () => {
    const ids = ATLAS_YOGAS.filter((y) => y.family === 'mahapurusha').map((y) => y.id);
    expect(ids).toEqual(['ruchaka', 'bhadra', 'hamsa', 'malavya', 'sasa']);
  });
});

describe('Budhāditya and Kāla Sarpa', () => {
  it('Budhāditya is the Sun and Mercury sharing a sign', () => {
    expect(holds('budhaditya', chart(0, { sun: 7, mercury: 7 }))).toBe(true);
    expect(holds('budhaditya', chart(0, { sun: 7, mercury: 8 }))).toBe(false);
  });

  it('Kāla Sarpa needs all seven on one side of the nodal axis', () => {
    // Rahu at 15° Meṣa, Ketu opposite; all seven between them going forward.
    const inside = chart(0, { rahu: 0, ketu: 6, sun: 1, moon: 2, mercury: 1, venus: 2, mars: 3, jupiter: 4, saturn: 4 });
    expect(holds('kaal-sarp', inside)).toBe(true);

    // Move Saturn across the axis.
    const broken = chart(0, { rahu: 0, ketu: 6, sun: 1, moon: 2, mercury: 1, venus: 2, mars: 3, jupiter: 4, saturn: 8 });
    expect(holds('kaal-sarp', broken)).toBe(false);
  });
});

describe('Nīcabhaṅga', () => {
  it('needs a debilitated planet and a rescuer in a kendra', () => {
    // Every graha is placed, because an unplaced one lands in Meṣa — where Saturn is
    // debilitated and anything there sits in a kendra from a Meṣa lagna.
    // Lagna Meṣa (0), Moon Vṛṣabha (1): kendras are signs 0,3,6,9 and 1,4,7,10.
    // Only the Sun is debilitated (Tulā, 6); its rescuers are Venus (lord of Tulā) and
    // Mars (lord of Meṣa, the Sun's exaltation). Both are parked outside every kendra.
    const base = { sun: 6, moon: 1, mercury: 2, jupiter: 8, saturn: 8 };
    expect(holds('neecha-bhanga', chart(0, { ...base, venus: 2, mars: 5 }))).toBe(false);

    // Move Venus into the lagna itself, a kendra, and the cancellation holds.
    expect(holds('neecha-bhanga', chart(0, { ...base, venus: 0, mars: 5 }))).toBe(true);
  });

  it('is false when nothing is debilitated', () => {
    expect(holds('neecha-bhanga', chart(0, { sun: 0, moon: 1, mars: 0, mercury: 5, jupiter: 3, venus: 11, saturn: 6 }))).toBe(false);
  });
});

describe('every definition', () => {
  it('states its reading, its geometry and where it is and is not sourced', () => {
    expect(ATLAS_YOGAS.length).toBeGreaterThanOrEqual(13);
    for (const y of ATLAS_YOGAS) {
      expect(y.definition.length, y.id).toBeGreaterThan(20);
      expect(y.geometry.length, y.id).toBeGreaterThan(40);
      expect(y.note.length, y.id).toBeGreaterThan(20);
      // None of these is in the four texts we hold, and none pretends to be.
      expect(y.status, y.id).toBe('unsourced');
    }
    expect(new Set(ATLAS_YOGAS.map((y) => y.id)).size).toBe(ATLAS_YOGAS.length);
  });

  it('evaluateYogas returns one answer per definition, in order', () => {
    const held = evaluateYogas(chart(0, { mars: 0 }));
    expect(held).toHaveLength(ATLAS_YOGAS.length);
    expect(held[ATLAS_YOGAS.findIndex((y) => y.id === 'manglik-lagna')]).toBe(true);
  });
});

describe('sampling', () => {
  const places: Place[] = [
    { latitude: 23.1765, longitude: 75.7885, altitude: 0 },
    { latitude: 19.076, longitude: 72.8777, altitude: 0 },
    { latitude: 28.6139, longitude: 77.209, altitude: 0 },
  ];

  it('chart i depends on the seed and i alone, not on batching', () => {
    for (const i of [0, 1, 7, 99, 100_000]) {
      expect(sampleFor(7, i, places)).toEqual(sampleFor(7, i, places));
      expect(sampleFor(8, i, places)).not.toEqual(sampleFor(7, i, places));
    }
  });

  it('draws two independent uniforms per chart, inside the window', () => {
    for (let i = 0; i < 500; i++) {
      const [a, b] = drawsFor(3, i);
      expect(a).toBeGreaterThanOrEqual(0);
      expect(a).toBeLessThan(1);
      expect(b).toBeGreaterThanOrEqual(0);
      expect(b).toBeLessThan(1);
      const s = sampleFor(3, i, places);
      expect(s.unixMs).toBeGreaterThanOrEqual(Date.UTC(1900, 0, 1));
      expect(s.unixMs).toBeLessThan(Date.UTC(2025, 0, 1));
    }
  });

  it('spreads instants across the window and places across the index', () => {
    const years = new Set<number>();
    const used = new Set<number>();
    for (let i = 0; i < 3_000; i++) {
      const s = sampleFor(11, i, places);
      years.add(new Date(s.unixMs).getUTCFullYear());
      used.add(s.placeIndex);
    }
    expect(years.size).toBeGreaterThan(100); // of the 125 years available
    expect(used.size).toBe(places.length);
  });

  it('merges batches, and refuses to merge runs that are not the same run', () => {
    const a = { seed: 1, n: 10, counts: [1, 2], range: emptyCounts(1, 2).range };
    const b = { seed: 1, n: 5, counts: [0, 3], range: a.range };
    expect(mergeCounts(a, b)).toMatchObject({ n: 15, counts: [1, 5] });
    expect(() => mergeCounts(a, { ...b, seed: 2 })).toThrow(/different seeds/);
    expect(() => mergeCounts(a, { ...b, counts: [1] })).toThrow(/different definitions/);
  });
});

describe('a batch against the engine', () => {
  let engine: Engine;
  beforeAll(async () => {
    engine = await loadEngine();
  });

  const places: Place[] = [
    { latitude: 23.1765, longitude: 75.7885, altitude: 0 },
    { latitude: 19.076, longitude: 72.8777, altitude: 0 },
  ];

  it('gives the same counts however the run is cut into batches', () => {
    const whole = engine.atlasBatch({ seed: 42, from: 0, count: 120, places });
    const first = engine.atlasBatch({ seed: 42, from: 0, count: 50, places });
    const second = engine.atlasBatch({ seed: 42, from: 50, count: 70, places });
    expect(mergeCounts(first, second).counts).toEqual(whole.counts);
    expect(whole.n).toBe(120);
  });

  it('counts never exceed the charts tested, and the common yogas do occur', () => {
    const r = engine.atlasBatch({ seed: 5, from: 0, count: 200, places });
    for (const c of r.counts) {
      expect(c).toBeGreaterThanOrEqual(0);
      expect(c).toBeLessThanOrEqual(r.n);
    }
    const gajakesari = r.counts[ATLAS_YOGAS.findIndex((y) => y.id === 'gajakesari')]!;
    expect(gajakesari).toBeGreaterThan(0);
  });

  it('refuses a batch it cannot sample', () => {
    expect(() => engine.atlasBatch({ seed: 1, from: -1, count: 10, places })).toThrow(/non-negative/);
    expect(() => engine.atlasBatch({ seed: 1, from: 0, count: 0, places })).toThrow(/positive/);
    expect(() => engine.atlasBatch({ seed: 1, from: 0, count: 10, places: [] })).toThrow(/no places/);
  });
});
