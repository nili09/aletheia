/**
 * The yogas and doṣas the Chance Atlas measures.
 *
 * Each is a predicate on one chart's sidereal longitudes and lagna — no dasha, no strength,
 * no varga — so a hundred thousand charts can be tested in a worker. Everything heavier
 * lives in kundali.ts.
 *
 * On sources. None of these is defined by a verse in the four texts Aletheia consults
 * (Bṛhat Pārāśara Horā Śāstra, Bṛhajjātaka, Phaladīpikā, the Sūrya Siddhānta) that has been
 * transcribed into verses.json. Several are in chapters of BPHS not yet transcribed; Maṅgala
 * doṣa is in none of the four at all. CLAUDE.md forbids quoting a translation we have not
 * made from a Sanskrit original we hold, so rather than cite a verse we cannot show, every
 * definition here is marked `unsourced` and states the reading it uses. The Atlas prints
 * that status beside every number.
 *
 * A prevalence is only ever a prevalence under the definition used. Where a doṣa is read
 * several ways, each reading is its own entry, so the Atlas can show how much the reading
 * decides the answer.
 */
import { GRAHAS, type Graha } from '../grahas.ts';
import { addSigns, houseFrom, signOf, SIGN_LORD, type Planet, type Sign } from './core.ts';
import { debilitationPoint, EXALTATION, MOOLATRIKONA, OWN_SIGNS } from './dignity.ts';

/** All a yoga test needs: where the nine grahas are, and where the lagna is. */
export interface YogaChart {
  lagna: Sign;
  longitudes: Readonly<Record<Graha, number>>;
}

export type YogaStatus = 'canon' | 'pending' | 'unsourced';

export interface YogaDefinition {
  id: string;
  title: string;
  /** The reading used here, in plain English. */
  definition: string;
  /** Why the number comes out roughly where it does: the geometry behind the prevalence. */
  geometry: string;
  status: YogaStatus;
  /** For `unsourced`: where the rule is and is not found. */
  note: string;
  /** Yogas measuring the same doṣa under different readings share a family. */
  family?: string;
  holds(c: YogaChart): boolean;
}

const KENDRAS = [1, 4, 7, 10] as const;

/** The sign a graha occupies. */
const sign = (c: YogaChart, g: Graha): Sign => signOf(c.longitudes[g]);

/** House 1..12 of a graha counted from a sign. */
const houseOf = (c: YogaChart, g: Graha, from: Sign): number => houseFrom(from, sign(c, g));

/** Every graha other than the Sun, Rahu and Ketu — the ones that keep the Moon company. */
const COMPANIONS: readonly Graha[] = ['moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn'];

// ---------------------------------------------------------------- Maṅgala doṣa

/** Mars in one of these houses, counted from whichever reference the reading uses. */
const MANGLIK_HOUSES = [1, 2, 4, 7, 8, 12] as const;

function marsAfflicts(c: YogaChart, from: Sign): boolean {
  return (MANGLIK_HOUSES as readonly number[]).includes(houseOf(c, 'mars', from));
}

/**
 * The cancellations most commonly given: Mars in its own sign or exalted, or Mars with or
 * aspected by Jupiter in the same sign. Stated as the reading used, not as a canon rule.
 */
function manglikCancelled(c: YogaChart): boolean {
  const marsSign = sign(c, 'mars');
  if (OWN_SIGNS.mars.includes(marsSign) || marsSign === EXALTATION.mars.sign) return true;
  if (marsSign === MOOLATRIKONA.mars.sign) return true;
  return sign(c, 'jupiter') === marsSign;
}

// ---------------------------------------------------------------- the rest

/** The five Pañca Mahāpuruṣa yogas: one planet, strong in its own or exaltation sign, in a kendra. */
const MAHAPURUSHA: ReadonlyArray<{ id: string; title: string; planet: Planet }> = [
  { id: 'ruchaka', title: 'Rucaka (Mars)', planet: 'mars' },
  { id: 'bhadra', title: 'Bhadra (Mercury)', planet: 'mercury' },
  { id: 'hamsa', title: 'Haṃsa (Jupiter)', planet: 'jupiter' },
  { id: 'malavya', title: 'Mālavya (Venus)', planet: 'venus' },
  { id: 'sasa', title: 'Śaśa (Saturn)', planet: 'saturn' },
];

function inOwnOrExaltation(c: YogaChart, p: Planet): boolean {
  const s = sign(c, p);
  return OWN_SIGNS[p].includes(s) || s === EXALTATION[p].sign;
}

/** Everything between Rahu and Ketu going one way round: the Kāla Sarpa condition. */
function allBetweenNodes(c: YogaChart): boolean {
  const rahu = c.longitudes.rahu;
  // Arc from Rahu forward to each of the seven; all on one side means all < 180°.
  const arcs = ([...GRAHAS] as Graha[])
    .filter((g) => g !== 'rahu' && g !== 'ketu')
    .map((g) => (((c.longitudes[g] - rahu) % 360) + 360) % 360);
  return arcs.every((a) => a > 0 && a < 180) || arcs.every((a) => a > 180 && a < 360);
}

/**
 * Nīcabhaṅga, under the reading used here: a planet is debilitated, and either the lord of
 * the sign it sits in, or the lord of its own exaltation sign, stands in a kendra from the
 * lagna or from the Moon.
 */
function neechaBhanga(c: YogaChart): boolean {
  for (const g of GRAHAS) {
    if (g === 'rahu' || g === 'ketu') continue;
    const p = g as Planet;
    const s = sign(c, p);
    if (s !== signOf(debilitationPoint(p))) continue;
    const rescuers: Planet[] = [SIGN_LORD[s]!, SIGN_LORD[EXALTATION[p].sign]!];
    for (const r of rescuers) {
      const fromLagna = houseOf(c, r, c.lagna);
      const fromMoon = houseOf(c, r, sign(c, 'moon'));
      if ((KENDRAS as readonly number[]).includes(fromLagna) || (KENDRAS as readonly number[]).includes(fromMoon)) return true;
    }
  }
  return false;
}

const UNSOURCED_IN_FOUR =
  'No verse defining this has been transcribed into verses.json from the four texts Aletheia consults. The reading below is the one the modern handbooks agree on; it is shown as a convention, not as canon.';

export const ATLAS_YOGAS: readonly YogaDefinition[] = [
  {
    id: 'manglik-lagna',
    title: 'Maṅgala doṣa, from the lagna',
    family: 'manglik',
    definition: 'Mars in the 1st, 2nd, 4th, 7th, 8th or 12th house counted from the lagna.',
    geometry:
      'Six houses of the twelve, so a Mars placed at random would land in one of them half the time. The measured figure sits near a half for exactly that reason; the houses are whole signs, so there is nothing else at work.',
    status: 'unsourced',
    note: `${UNSOURCED_IN_FOUR} Maṅgala doṣa is absent from all four: it belongs to the later muhūrta and marriage literature.`,
    holds: (c) => marsAfflicts(c, c.lagna),
  },
  {
    id: 'manglik-three',
    title: 'Maṅgala doṣa, from the lagna, the Moon or Venus',
    family: 'manglik',
    definition: 'Mars in the 1st, 2nd, 4th, 7th, 8th or 12th counted from any of the lagna, the Moon or Venus.',
    geometry:
      'Three chances at a half each. They are not independent — the Moon and Venus wander across the same twelve signs — but three tries still push the figure well past the single-reference reading, toward seven in eight at the limit of independence.',
    status: 'unsourced',
    note: `${UNSOURCED_IN_FOUR} The three-reference reading is the stricter one in common use.`,
    holds: (c) => marsAfflicts(c, c.lagna) || marsAfflicts(c, sign(c, 'moon')) || marsAfflicts(c, sign(c, 'venus')),
  },
  {
    id: 'manglik-lagna-cancelled',
    title: 'Maṅgala doṣa from the lagna, cancellations applied',
    family: 'manglik',
    definition:
      'Mars in the 1st, 2nd, 4th, 7th, 8th or 12th from the lagna, unless Mars is in its own sign, its mūlatrikoṇa or its exaltation, or shares a sign with Jupiter.',
    geometry:
      'The cancellations remove a fixed slice: Mars is in one of its own four signs or exalted about a third of the time it is anywhere, and shares a sign with Jupiter about one time in twelve. The reading matters more than the chart does.',
    status: 'unsourced',
    note: `${UNSOURCED_IN_FOUR} The list of cancellations varies widely between handbooks; the one used here is stated in full above.`,
    holds: (c) => marsAfflicts(c, c.lagna) && !manglikCancelled(c),
  },
  {
    id: 'gajakesari',
    title: 'Gajakesarī',
    definition: 'Jupiter in a kendra — the 1st, 4th, 7th or 10th — counted from the Moon.',
    geometry:
      'Four signs of twelve, so one chart in three. Jupiter takes twelve years to go round and the Moon twenty-seven days, so over many charts their relative position is as good as uniform: the figure lands on a third.',
    status: 'unsourced',
    note: `${UNSOURCED_IN_FOUR} It is given in BPHS's yoga chapters, which have not been transcribed.`,
    holds: (c) => (KENDRAS as readonly number[]).includes(houseOf(c, 'jupiter', sign(c, 'moon'))),
  },
  {
    id: 'kemadruma',
    title: 'Kemadruma',
    definition: 'No graha other than the Sun, Rahu and Ketu in the 2nd or the 12th from the Moon.',
    geometry:
      'Five grahas must all miss two particular signs. Each misses with probability about ten in twelve, and five near-independent misses leave roughly four charts in ten — but the inner planets cling to the Sun, which pulls the figure about.',
    status: 'unsourced',
    note: `${UNSOURCED_IN_FOUR} The Sun's exclusion is itself a point on which handbooks differ; it is excluded here.`,
    holds: (c) => {
      const moonSign = sign(c, 'moon');
      const second = addSigns(moonSign, 1);
      const twelfth = addSigns(moonSign, 11);
      return !COMPANIONS.some((g) => g !== 'moon' && (sign(c, g) === second || sign(c, g) === twelfth));
    },
  },
  ...MAHAPURUSHA.map(({ id, title, planet }) => ({
    id,
    title: `${title} — Pañca Mahāpuruṣa`,
    family: 'mahapurusha',
    definition: `${title.split(' ')[0]} holds when ${planet} is in its own sign or its exaltation sign, and in a kendra from the lagna.`,
    geometry:
      'Two conditions at once: the planet in about three signs of twelve that suit it, and in four of twelve from the lagna. A quarter of a quarter, so roughly one chart in twelve — less for planets whose own signs are few.',
    status: 'unsourced' as YogaStatus,
    note: `${UNSOURCED_IN_FOUR} The Pañca Mahāpuruṣa yogas are in BPHS's yoga chapters and in Bṛhajjātaka 11, neither yet transcribed.`,
    holds: (c: YogaChart) => inOwnOrExaltation(c, planet) && (KENDRAS as readonly number[]).includes(houseOf(c, planet, c.lagna)),
  })),
  {
    id: 'budhaditya',
    title: 'Budhāditya',
    definition: 'The Sun and Mercury in the same sign.',
    geometry:
      'Not a coincidence at all: Mercury never strays more than about 28° from the Sun, so the two share a sign far more often than two random grahas would. This is the clearest case in the Atlas of a yoga whose rarity is an artefact of orbits.',
    status: 'unsourced',
    note: UNSOURCED_IN_FOUR,
    holds: (c) => sign(c, 'sun') === sign(c, 'mercury'),
  },
  {
    id: 'neecha-bhanga',
    title: 'Nīcabhaṅga Rāja yoga',
    definition:
      'A planet is debilitated, and the lord of the sign it occupies, or the lord of that planet’s own exaltation sign, is in a kendra from the lagna or from the Moon.',
    geometry:
      'Some planet is debilitated in most charts — seven planets, each debilitated one twelfth of the time, leaves only about half of charts with none. The cancellation then needs a kendra, which lands about half the time across two references.',
    status: 'unsourced',
    note: `${UNSOURCED_IN_FOUR} The cancellation conditions differ sharply between handbooks; the two used here are stated above.`,
    holds: neechaBhanga,
  },
  {
    id: 'kaal-sarp',
    title: 'Kāla Sarpa',
    definition: 'All seven planets within the half of the zodiac running from Rahu to Ketu one way round.',
    geometry:
      'Seven planets must all fall inside one semicircle fixed by the nodes. If they were scattered at random it would be rare; they are not, because the inner planets crowd around the Sun, which lifts the figure well above the independent guess.',
    status: 'unsourced',
    note: `${UNSOURCED_IN_FOUR} Kāla Sarpa is absent from all four texts; it is a modern formulation.`,
    holds: allBetweenNodes,
  },
];

export function yogaById(id: string): YogaDefinition | undefined {
  return ATLAS_YOGAS.find((y) => y.id === id);
}

/** Which yogas hold in one chart, as a bit per definition in ATLAS_YOGAS order. */
export function evaluateYogas(c: YogaChart): boolean[] {
  return ATLAS_YOGAS.map((y) => y.holds(c));
}
