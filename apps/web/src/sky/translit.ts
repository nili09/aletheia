/**
 * Devanāgarī to IAST, for the transliteration line of the Mantra door.
 *
 * This is orthography, not astronomy: the mapping is one-to-one and fully determined, so
 * the line is derived from the verse rather than supplied beside it. Only what the verses
 * actually contain is handled; anything unmapped is passed through unchanged rather than
 * guessed at, so a gap shows itself instead of hiding.
 *
 * Rules applied, in the order a reader would: a consonant carries an inherent "a" unless a
 * vowel sign, a virāma or another consonant's virāma follows it.
 */

const INDEPENDENT_VOWELS: Record<string, string> = {
  अ: 'a', आ: 'ā', इ: 'i', ई: 'ī', उ: 'u', ऊ: 'ū',
  ऋ: 'ṛ', ॠ: 'ṝ', ऌ: 'ḷ', ॡ: 'ḹ',
  ए: 'e', ऐ: 'ai', ओ: 'o', औ: 'au',
};

/** Vowel signs (mātrās), which replace the inherent "a" of the consonant before them. */
const MATRAS: Record<string, string> = {
  'ा': 'ā', 'ि': 'i', 'ी': 'ī', 'ु': 'u', 'ू': 'ū',
  'ृ': 'ṛ', 'ॄ': 'ṝ', 'ॢ': 'ḷ', 'ॣ': 'ḹ',
  'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au',
};

const CONSONANTS: Record<string, string> = {
  क: 'k', ख: 'kh', ग: 'g', घ: 'gh', ङ: 'ṅ',
  च: 'c', छ: 'ch', ज: 'j', झ: 'jh', ञ: 'ñ',
  ट: 'ṭ', ठ: 'ṭh', ड: 'ḍ', ढ: 'ḍh', ण: 'ṇ',
  त: 't', थ: 'th', द: 'd', ध: 'dh', न: 'n',
  प: 'p', फ: 'ph', ब: 'b', भ: 'bh', म: 'm',
  य: 'y', र: 'r', ल: 'l', व: 'v', ळ: 'ḷ',
  // U+0931, the alveolar ra. It occurs once in the verses, in BJ 9.3's "म्ऱ्त्युषु", where
  // the e-text has म् ऱ् त् for what should be मृ (mṛ). Transliterated as what is written,
  // not as what was meant: the slip belongs with the other e-text errors, not in here.
  ऱ: 'ṟ',
  श: 'ś', ष: 'ṣ', स: 's', ह: 'h',
  // Consonants written with a nukta.
  क़: 'q', ख़: 'ḵh', ग़: 'ġ', ज़: 'z', ड़: 'ṛ', ढ़: 'ṛh', फ़: 'f',
};

const SIGNS: Record<string, string> = {
  'ं': 'ṃ', // anusvāra
  'ः': 'ḥ', // visarga
  'ँ': 'm̐', // candrabindu
  'ऽ': '’', // avagraha
  '।': '.',
  '॥': '..',
  'ॐ': 'oṃ',
};

const VIRAMA = '्';
const NUKTA = '़';

const DIGITS = '०१२३४५६७८९';

/** One Devanāgarī string in IAST. Characters with no mapping are kept as they are. */
export function toIast(devanagari: string): string {
  // Fold nukta into the base letter where the composed form is the one we map.
  const text = devanagari.normalize('NFC');
  let out = '';

  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!;

    if (ch === NUKTA || ch === VIRAMA) continue; // handled with their consonant

    const consonant = CONSONANTS[ch];
    if (consonant !== undefined) {
      out += consonant;
      const next = text[i + 1];
      if (next === VIRAMA) continue; // bare consonant: no inherent vowel
      const matra = next !== undefined ? MATRAS[next] : undefined;
      if (matra !== undefined) {
        out += matra;
        i++;
      } else {
        out += 'a'; // the inherent vowel
      }
      continue;
    }

    const vowel = INDEPENDENT_VOWELS[ch];
    if (vowel !== undefined) {
      out += vowel;
      continue;
    }

    const sign = SIGNS[ch];
    if (sign !== undefined) {
      out += sign;
      continue;
    }

    const digit = DIGITS.indexOf(ch);
    if (digit >= 0) {
      out += String(digit);
      continue;
    }

    out += ch;
  }

  return out;
}

/** True when a string is written in Devanāgarī, i.e. needs a transliteration line at all. */
export function isDevanagari(text: string): boolean {
  return /[ऀ-ॿ]/.test(text);
}
