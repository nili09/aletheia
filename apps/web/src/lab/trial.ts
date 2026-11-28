/**
 * The trial framework. A hypothesis is written and locked before any result is shown, and
 * what was locked cannot be edited afterwards.
 *
 * The point is not ceremony. A prevalence measured over fourteen definitions will throw up
 * something surprising by chance alone, and it is far too easy to decide afterwards that
 * the surprising one is what you were looking for. Writing it down first, with a timestamp,
 * is the cheapest defence there is.
 *
 * Trials live on this device only, in the same IndexedDB database as the charts.
 */

import { withStore } from '../db.ts';

export const TRIAL_STORE = 'trials' as const;

export interface Trial {
  id: string;
  /** What the hypothesis says, as written before the run. Never edited after locking. */
  hypothesis: string;
  /** When it was locked, ISO 8601. */
  locked: string;
  /** The run it was locked for: the seed makes the result reproducible. */
  seed: number;
  /** Charts asked for. */
  target: number;
  /** Charts actually tested when the run stopped. */
  n: number;
  /** One count per definition, in ATLAS_YOGAS order. */
  counts: number[];
  /** When the run finished, ISO 8601; absent while it is still running. */
  finished?: string;
  /** Wall-clock milliseconds the run took, for the record. */
  elapsedMs?: number;
  /** Definitions measured, so an old trial still reads correctly if the list changes. */
  definitionIds: string[];
}


export async function listTrials(): Promise<Trial[]> {
  const all = ((await withStore(TRIAL_STORE, 'readonly', (s) => s.getAll())) ?? []) as Trial[];
  return all.sort((a, b) => (a.locked < b.locked ? 1 : -1));
}

export async function saveTrial(trial: Trial): Promise<void> {
  await withStore(TRIAL_STORE, 'readwrite', (s) => {
    s.put(trial);
  });
}

/**
 * Lock a hypothesis. The seed is drawn here and kept with it, so the run that follows is
 * the run that was promised and can be repeated exactly.
 */
export function lockTrial(hypothesis: string, target: number, definitionIds: string[], now = new Date()): Trial {
  const text = hypothesis.trim();
  if (!text) throw new Error('a trial needs a hypothesis written before it runs');
  return {
    id: `${now.toISOString()}-${Math.floor(Math.random() * 1e9).toString(36)}`,
    hypothesis: text,
    locked: now.toISOString(),
    seed: (Math.random() * 0x7fffffff) | 0,
    target,
    n: 0,
    counts: definitionIds.map(() => 0),
    definitionIds,
  };
}

/** Everything a lab result must carry when it is shown. Vedhashala never shows any of it. */
export const PROVISIONAL_NOTICE =
  'Provisional. These are measurements of how often a condition occurs in charts drawn at random — nothing about any person, and nothing predictive. They never appear in Vedhashala.';
