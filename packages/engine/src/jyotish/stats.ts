/**
 * The statistics Prayogashala reports. Honest intervals, stated assumptions, no p-value
 * without the effect size beside it.
 *
 * A prevalence measured over n random charts is a binomial proportion. The textbook
 * normal interval p ± 1.96·√(p(1−p)/n) misbehaves badly near 0 and 1 — it can run past the
 * ends — so the Wilson score interval is used instead, which cannot.
 */

/** 97.5th percentile of the standard normal: the two-sided 95% multiplier. */
export const Z_95 = 1.959963984540054;

export interface Interval {
  /** Successes over trials. */
  count: number;
  n: number;
  /** count / n. */
  estimate: number;
  low: number;
  high: number;
  /** The confidence level the interval is for, e.g. 0.95. */
  level: number;
  method: 'wilson';
}

/**
 * Wilson score interval for a binomial proportion. Stays inside [0, 1] for every count,
 * including 0 and n, where the normal interval collapses to a point.
 */
export function wilson(count: number, n: number, z = Z_95): Interval {
  if (!Number.isInteger(count) || !Number.isInteger(n)) throw new RangeError('wilson: count and n must be integers');
  if (n <= 0) throw new RangeError('wilson: n must be positive');
  if (count < 0 || count > n) throw new RangeError(`wilson: count ${count} outside 0..${n}`);

  const p = count / n;
  const z2 = z * z;
  const denominator = 1 + z2 / n;
  const centre = (p + z2 / (2 * n)) / denominator;
  const half = (z * Math.sqrt(p * (1 - p) / n + z2 / (4 * n * n))) / denominator;
  return {
    count,
    n,
    estimate: p,
    low: Math.max(0, centre - half),
    high: Math.min(1, centre + half),
    level: 2 * normalCdf(z) - 1,
    method: 'wilson',
  };
}

/**
 * Standard normal CDF, by the complementary error function (Abramowitz & Stegun 7.1.26,
 * |error| < 1.5e-7). Used only to label an interval with the level its z implies.
 */
function normalCdf(x: number): number {
  const t = 1 / (1 + 0.3275911 * Math.abs(x) / Math.SQRT2);
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-(x * x) / 2);
  return x >= 0 ? 0.5 * (1 + y) : 0.5 * (1 - y);
}

/**
 * The Šidák-corrected level for one of m comparisons, so a family of tests keeps its
 * overall error rate. Reported beside the uncorrected interval, never instead of it.
 */
export function sidakLevel(level: number, m: number): number {
  if (m < 1) throw new RangeError('sidakLevel: m must be at least 1');
  return Math.pow(level, 1 / m);
}

/** The z multiplier for a two-sided interval at a level, by bisection on normalCdf. */
export function zFor(level: number): number {
  if (!(level > 0 && level < 1)) throw new RangeError('zFor: level must be in (0, 1)');
  const target = (1 + level) / 2;
  let lo = 0;
  let hi = 10;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (normalCdf(mid) < target) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/**
 * How far a measured prevalence sits from one worked out by counting signs — in standard
 * errors of the measurement. A plain effect size, with no claim attached to it.
 */
export function departure(measured: Interval, expected: number): number {
  const se = Math.sqrt((measured.estimate * (1 - measured.estimate)) / measured.n);
  return se === 0 ? 0 : (measured.estimate - expected) / se;
}
