import { describe, expect, it } from 'vitest';
import { VERSES } from '@aletheia/engine';
import { isDevanagari, toIast } from './translit.ts';

describe('Devanāgarī to IAST', () => {
  it('gives consonants their inherent vowel', () => {
    expect(toIast('कमल')).toBe('kamala');
  });

  it('lets a mātrā replace the inherent vowel', () => {
    expect(toIast('का')).toBe('kā');
    expect(toIast('कि')).toBe('ki');
    expect(toIast('कौ')).toBe('kau');
  });

  it('drops the inherent vowel at a virāma, so conjuncts join', () => {
    expect(toIast('क्')).toBe('k');
    expect(toIast('स्व')).toBe('sva');
    expect(toIast('ज्योतिष')).toBe('jyotiṣa');
  });

  it('writes independent vowels, anusvāra and visarga', () => {
    expect(toIast('अ')).toBe('a');
    expect(toIast('ऋ')).toBe('ṛ');
    expect(toIast('सं')).toBe('saṃ');
    expect(toIast('दुःख')).toBe('duḥkha');
  });

  it('writes the retroflex and palatal series apart', () => {
    expect(toIast('टठडढण')).toBe('ṭaṭhaḍaḍhaṇa');
    expect(toIast('चछजझञ')).toBe('cachajajhaña');
    expect(toIast('शषस')).toBe('śaṣasa');
  });

  it('writes daṇḍas and Devanāgarī digits', () => {
    expect(toIast('क॥ २')).toBe('ka.. 2');
  });

  it('passes through anything it does not map, rather than guessing', () => {
    expect(toIast('ka (BPHS)')).toBe('ka (BPHS)');
  });

  it('recognises which verses need a transliteration line', () => {
    expect(isDevanagari('सूर्य')).toBe(true);
    expect(isDevanagari('sūrya')).toBe(false);
  });

  it('transliterates every Devanāgarī verse without leaving Devanāgarī behind', () => {
    const devanagari = Object.values(VERSES).filter(isDevanagari);
    expect(devanagari.length).toBeGreaterThan(50);
    for (const verse of devanagari) {
      expect(isDevanagari(toIast(verse)), verse.slice(0, 40)).toBe(false);
    }
  });
});
