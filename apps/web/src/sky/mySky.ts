/**
 * My Sky: which events touch a chart you have saved.
 *
 * The rule, stated plainly because the app shows it: an event touches a chart when the
 * longitude at which it happens falls in the same nakṣatra as one of that chart's own
 * grahas or its lagna. Nothing is forecast from this — the card says what is true of the
 * sky and whose chart it meets, and stops there.
 *
 * Tithi events have no single longitude (they are an angle between two grahas), so they
 * never touch a chart.
 */
import { NAKSHATRAS, nakshatraPada, type AstroEvent } from '@aletheia/engine';
import { GRAHA_NAMES } from '../truth/format.ts';

export interface NatalPoint {
  name: string;
  longitude: number;
}

export interface NatalChart {
  label: string;
  points: NatalPoint[];
}

/** The sidereal longitude an event happens at, where it has one. */
export function longitudeOf(e: AstroEvent): number | null {
  switch (e.kind) {
    case 'sign-ingress':
    case 'nakshatra-ingress':
    case 'pada-ingress':
    case 'sankranti':
      return e.boundary;
    case 'station':
    case 'conjunction':
      return e.longitude;
    default:
      return null;
  }
}

/** "Candra’s nakṣatra, Rohiṇī" when the event meets this chart; null when it does not. */
export function touches(group: readonly AstroEvent[], chart: NatalChart | null): string | null {
  if (!chart) return null;
  for (const e of group) {
    const longitude = longitudeOf(e);
    if (longitude === null) continue;
    const here = nakshatraPada(longitude).nakshatra;
    for (const point of chart.points) {
      if (nakshatraPada(point.longitude).nakshatra === here) {
        return `${chart.label}: ${point.name} in ${NAKSHATRAS[here]}`;
      }
    }
  }
  return null;
}

/** A saved chart's own points: the nine grahas and the lagna, named for display. */
export function natalPoints(positions: ReadonlyArray<{ graha: string; sidereal: { longitude: number } }>, ascendant: number): NatalPoint[] {
  return [
    ...positions.map((p) => ({ name: GRAHA_NAMES[p.graha as keyof typeof GRAHA_NAMES].sa, longitude: p.sidereal.longitude })),
    { name: 'Lagna', longitude: ascendant },
  ];
}
