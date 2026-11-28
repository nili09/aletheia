/**
 * The Chance Atlas: how often famous jyotish conditions happen in charts drawn at random.
 *
 * The sampling is seeded and indexed, so chart number i of a run depends only on the seed
 * and on i — never on how the run was cut into batches. A run can therefore be stopped,
 * resumed, or repeated on another device and give exactly the same numbers, which is the
 * least a lab owes its results.
 *
 * Birth moments are uniform in time over the stated window; places are drawn uniformly from
 * the bundled index, so the lagna distribution is the one India's latitudes actually give.
 */
import type { Place } from '../houses.ts';

/** The window the Atlas samples, as the task sets it. */
export const ATLAS_FROM_UTC = Date.UTC(1900, 0, 1);
export const ATLAS_TO_UTC = Date.UTC(2025, 0, 1);

export interface AtlasRange {
  /** Inclusive start of the sampling window, Unix milliseconds. */
  fromMs: number;
  /** Exclusive end. */
  toMs: number;
}

export const DEFAULT_RANGE: AtlasRange = { fromMs: ATLAS_FROM_UTC, toMs: ATLAS_TO_UTC };

/**
 * splitmix32: a seeded generator whose output for index i is a pure function of (seed, i).
 * Two draws are taken per chart — one for the instant, one for the place — from a stream
 * keyed to that chart alone, so neighbouring charts never share state.
 */
function splitmix32(a: number): number {
  a |= 0;
  a = (a + 0x9e3779b9) | 0;
  let t = a ^ (a >>> 16);
  t = Math.imul(t, 0x21f0aaad);
  t = t ^ (t >>> 15);
  t = Math.imul(t, 0x735a2d97);
  return ((t = t ^ (t >>> 15)) >>> 0) / 4294967296;
}

/** Two independent uniforms in [0, 1) for chart i of the run with this seed. */
export function drawsFor(seed: number, i: number): [number, number] {
  return [splitmix32(Math.imul(seed ^ 0x51ed270b, 0x2545f491) + i * 2), splitmix32(Math.imul(seed ^ 0x1b873593, 0x27d4eb2f) + i * 2 + 1)];
}

export interface AtlasSample {
  /** The birth instant, Unix milliseconds. */
  unixMs: number;
  place: Place;
  /** Index of the place drawn, so a result can be traced back to it. */
  placeIndex: number;
}

/** Chart i of a run: a moment in the window and a place from the index. */
export function sampleFor(seed: number, i: number, places: readonly Place[], range: AtlasRange = DEFAULT_RANGE): AtlasSample {
  if (!places.length) throw new RangeError('atlas: no places to sample from');
  const [a, b] = drawsFor(seed, i);
  const placeIndex = Math.min(places.length - 1, Math.floor(b * places.length));
  return {
    unixMs: range.fromMs + a * (range.toMs - range.fromMs),
    place: places[placeIndex]!,
    placeIndex,
  };
}

export interface AtlasCounts {
  seed: number;
  /** Charts tested so far, i.e. indices 0 .. n−1 of the run. */
  n: number;
  /** One count per definition, in YOGAS order. */
  counts: number[];
  range: AtlasRange;
}

/** Add a batch's counts to a running total. Batches must not overlap. */
export function mergeCounts(a: AtlasCounts, b: AtlasCounts): AtlasCounts {
  if (a.seed !== b.seed) throw new RangeError('atlas: cannot merge runs with different seeds');
  if (a.counts.length !== b.counts.length) throw new RangeError('atlas: batches measured different definitions');
  return {
    seed: a.seed,
    n: a.n + b.n,
    counts: a.counts.map((x, i) => x + b.counts[i]!),
    range: a.range,
  };
}

export function emptyCounts(seed: number, definitions: number, range: AtlasRange = DEFAULT_RANGE): AtlasCounts {
  return { seed, n: 0, counts: Array.from({ length: definitions }, () => 0), range };
}
