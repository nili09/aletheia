/**
 * The density dial: how much of the sky the feed lets through, from every event the finder
 * knows to only the rare ones.
 *
 * The dial filters; it never invents. Each level names event kinds and, where it narrows
 * further, the grahas whose events survive — the Moon crosses a pada every few hours, so
 * it is the first thing a quieter setting drops.
 */
import { EVENT_KINDS, type EventKind, type Graha } from '@aletheia/engine';

export interface Density {
  id: string;
  label: string;
  /** What a reader should expect at this setting, in plain words. */
  note: string;
  kinds: readonly EventKind[];
  /** When set, only these grahas' events are shown (tithi events are unaffected). */
  grahas?: readonly Graha[];
}

const SLOW: readonly Graha[] = ['sun', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'rahu', 'ketu'];
const SLOWEST: readonly Graha[] = ['mars', 'jupiter', 'saturn', 'rahu', 'ketu'];

export const DENSITIES: readonly Density[] = [
  {
    id: 'everything',
    label: 'Everything',
    note: 'Every crossing the finder knows, the Moon’s padas included: several an hour.',
    kinds: EVENT_KINDS,
  },
  {
    id: 'daily',
    label: 'Daily',
    note: 'Tithis, nakṣatras and signs, stations, conjunctions, new and full moons.',
    kinds: ['sign-ingress', 'nakshatra-ingress', 'sankranti', 'station', 'conjunction', 'tithi', 'new-moon', 'full-moon'],
  },
  {
    id: 'notable',
    label: 'Notable',
    note: 'The slower grahas changing sign, stations, conjunctions, saṅkrāntis, new and full moons.',
    kinds: ['sign-ingress', 'sankranti', 'station', 'conjunction', 'new-moon', 'full-moon'],
    grahas: SLOW,
  },
  {
    id: 'rare',
    label: 'Rare',
    note: 'Only the slow grahas meeting, turning or changing sign. Days or years apart.',
    kinds: ['sign-ingress', 'station', 'conjunction'],
    grahas: SLOWEST,
  },
];

export const DEFAULT_DENSITY = DENSITIES[1]!;

export function densityById(id: string): Density {
  return DENSITIES.find((d) => d.id === id) ?? DEFAULT_DENSITY;
}

/** The next density round the dial, so one control can cycle it. */
export function nextDensity(current: Density): Density {
  const i = DENSITIES.indexOf(current);
  return DENSITIES[(i + 1) % DENSITIES.length]!;
}
