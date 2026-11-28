/**
 * Geometry for the live sky. Pure functions of what the engine returned: nothing here
 * computes astronomy, it only places on a circle what the ephemeris already gave.
 *
 * The ring: 0° sidereal (0° Meṣa) at the top, longitude increasing clockwise, so the
 * zodiac reads the way a dial does and the Moon walks visibly round it.
 */
import type { Graha, GrahaPosition } from '@aletheia/engine';

export const NAKSHATRA_COUNT = 27;
/** 13°20′, the nakṣatra's own span. */
export const NAKSHATRA_SPAN = 360 / NAKSHATRA_COUNT;

/** Point on a circle of radius r at a sidereal longitude, in the ring's own coordinates. */
export function atLongitude(longitude: number, r: number): { x: number; y: number } {
  const a = ((longitude - 90) * Math.PI) / 180;
  return { x: r * Math.cos(a), y: r * Math.sin(a) };
}

/** The 27 nakṣatra boundaries, as longitudes. */
export const NAKSHATRA_BOUNDARIES = Array.from({ length: NAKSHATRA_COUNT }, (_, i) => i * NAKSHATRA_SPAN);

/** The nodes are mathematical points, not bodies: DESIGN.md draws them hollow. */
export const HOLLOW: ReadonlySet<Graha> = new Set<Graha>(['rahu', 'ketu']);

/**
 * The Moon's elongation from the Sun, degrees in [0, 360): the angle the phase is drawn
 * from. Taken straight from the two apparent longitudes, so it is the ephemeris's own
 * number and not a separate model of the phase.
 */
export function elongation(positions: readonly GrahaPosition[]): number | null {
  const sun = positions.find((p) => p.graha === 'sun');
  const moon = positions.find((p) => p.graha === 'moon');
  if (!sun || !moon) return null;
  return (((moon.sidereal.longitude - sun.sidereal.longitude) % 360) + 360) % 360;
}

/**
 * The lit limb of the Moon as a path, for a disc of radius r centred on the origin.
 *
 * The terminator is the projection of a great circle, so it is a half-ellipse whose
 * semi-minor axis is r·cos(elongation); the sign of that cosine decides whether the
 * terminator bulges toward the lit side (crescent) or away from it (gibbous). The lit side
 * is the one facing the Sun, i.e. elongation < 180° lights the leading limb.
 */
export function moonPhasePath(elong: number, r: number): string {
  const k = Math.cos((elong * Math.PI) / 180);
  const waxing = elong < 180;
  const outer = waxing ? 1 : 0;
  const inner = k > 0 ? (waxing ? 1 : 0) : waxing ? 0 : 1;
  // Display rounding, as for every other number the app draws rather than states: at the
  // quarters cos is 6e-16 rather than 0, which would otherwise reach the DOM in full.
  const semiMinor = (Math.abs(k) * r).toFixed(4);
  return [`M 0 ${-r}`, `A ${r} ${r} 0 0 ${outer} 0 ${r}`, `A ${semiMinor} ${r} 0 0 ${inner} 0 ${-r}`, 'Z'].join(' ');
}

/** How far through a span an instant sits, 0..1, for the pañcāṅga progress arcs. */
export function progress(startMs: number, endMs: number, nowMs: number): number {
  if (!(endMs > startMs)) return 0;
  return Math.min(1, Math.max(0, (nowMs - startMs) / (endMs - startMs)));
}

/** An arc of a circle of radius r, from fraction 0 to fraction f of the way round. */
export function arcPath(f: number, r: number): string {
  const clamped = Math.min(1, Math.max(0, f));
  if (clamped <= 0) return '';
  if (clamped >= 1) return `M 0 ${-r} A ${r} ${r} 0 1 1 0 ${r} A ${r} ${r} 0 1 1 0 ${-r}`;
  const end = atLongitude(clamped * 360, r);
  return `M 0 ${-r} A ${r} ${r} 0 ${clamped > 0.5 ? 1 : 0} 1 ${end.x} ${end.y}`;
}
