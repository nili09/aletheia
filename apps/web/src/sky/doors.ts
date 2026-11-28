/**
 * What lies behind each card's two doors.
 *
 * Mantra: the classical verse, its transliteration, our translation, and where it comes
 * from. Yantra: the astronomy or arithmetic, and which diagram shows it.
 *
 * The rules, verses and translations all come from the engine's own sources table
 * (packages/engine/src/jyotish/sources.ts), so a door never states anything that CANON.md
 * does not already carry. Events that no consulted text speaks to say exactly that: an
 * empty Mantra door is the honest one, and the Yantra door still has everything.
 */
import { RULES, TRANSLATIONS, VERSES, WORKS, type AstroEvent, type Rule, type RuleId, type Work } from '@aletheia/engine';
import { isDevanagari, toIast } from './translit.ts';

/** Which diagram the Yantra door animates for this event. */
export type Figure = 'elongation' | 'boundary' | 'overtaking' | 'meeting';

export interface Citation {
  /** "BPHS 6.5". */
  reference: string;
  work: string;
  edition: string;
  /** The verse as the e-text has it. */
  text: string;
  /** IAST, derived from the text when it is in Devanāgarī (src/sky/translit.ts). */
  iast: string | null;
  /** Aletheia's own English. Null where this verse has not been translated yet. */
  translation: string | null;
}

export interface Doors {
  /** The rule this event rests on, if any consulted text speaks to it. */
  ruleId: RuleId | null;
  title: string;
  citations: Citation[];
  /** Why the Mantra door is empty, when it is. */
  silence: string | null;
  /** The astronomy or arithmetic, in plain English. */
  yantra: string;
  figure: Figure;
  /** Present when the reading is not settled: what is open, and the default meanwhile. */
  open: string | null;
  /** Present where Nilesh has decided between readings. */
  decided: string | null;
  provisional: boolean;
}

/** The rule behind each kind of event, where a consulted text has one. */
function ruleFor(e: AstroEvent): RuleId | null {
  switch (e.kind) {
    case 'tithi':
    case 'new-moon':
    case 'full-moon':
      return 'tithi';
    case 'nakshatra-ingress':
    case 'pada-ingress':
      return 'nakshatra';
    case 'sign-ingress':
      return 'vargas';
    case 'sankranti':
      return 'lunar-month';
    case 'station':
    case 'conjunction':
      return null;
  }
}

function figureFor(e: AstroEvent): Figure {
  switch (e.kind) {
    case 'tithi':
    case 'new-moon':
    case 'full-moon':
      return 'elongation';
    case 'station':
      return 'overtaking';
    case 'conjunction':
      return 'meeting';
    default:
      return 'boundary';
  }
}

/** The astronomy behind events that no text speaks to; the texts' own wording otherwise. */
const UNSOURCED_YANTRA: Partial<Record<AstroEvent['kind'], string>> = {
  station: 'A station is the instant a graha’s sidereal longitude stops changing: its rate passes through zero and reverses. For the planets this is not the planet stopping but the Earth passing it, or being passed — the apparent path doubles back because we watch from a moving place. For the true node it is the Moon’s own orbit being tugged, and happens within days rather than weeks.',
  conjunction:
    'A conjunction here is equality of sidereal longitude: the instant the difference between two grahas’ longitudes passes zero, found by root finding to well inside a second. It says nothing about how far apart they are across the ecliptic — two grahas can share a longitude and still stand degrees apart in latitude, so a conjunction is not always a sight.',
};

const SILENCE: Partial<Record<AstroEvent['kind'], string>> = {
  station: 'No verse in Bṛhat Pārāśara Horā Śāstra, Bṛhajjātaka, Phaladīpikā or the Sūrya Siddhānta defines the moment of a station. It is read off the ephemeris, so this door stays empty rather than borrow a verse that is about something else.',
  conjunction:
    'The texts speak of grahas joined in a sign, and of graha yuddha when two come very close, but none of the consulted texts defines the instant of equal longitude. Rather than press one of those verses into service, this door stays empty.',
};

function citationsOf(references: readonly string[]): Citation[] {
  return references.map((reference) => {
    const work = reference.split(' ')[0] as Work;
    const text = VERSES[reference] ?? '';
    return {
      reference,
      work: WORKS[work]?.title ?? work,
      edition: WORKS[work]?.edition ?? '',
      text,
      iast: text && isDevanagari(text) ? toIast(text) : null,
      translation: TRANSLATIONS[reference] ?? null,
    };
  });
}

export function doorsFor(e: AstroEvent): Doors {
  const ruleId = ruleFor(e);
  const figure = figureFor(e);

  if (!ruleId) {
    return {
      ruleId: null,
      title: e.kind === 'station' ? 'Station' : 'Conjunction',
      citations: [],
      silence: SILENCE[e.kind] ?? 'No verse found in the texts consulted.',
      yantra: UNSOURCED_YANTRA[e.kind] ?? '',
      figure,
      open: null,
      decided: null,
      provisional: false,
    };
  }

  const rule: Rule = RULES[ruleId];
  return {
    ruleId,
    title: rule.title,
    citations: citationsOf(rule.verses),
    silence: rule.verses.length ? null : 'No verse found in the texts consulted.',
    yantra: rule.yantra,
    figure,
    open: rule.open ?? null,
    decided: rule.decided ?? null,
    provisional: rule.status !== 'canon',
  };
}
