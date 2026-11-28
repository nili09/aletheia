/**
 * Turning a run's counts into the rows the Atlas shows.
 *
 * Every row carries four things, and the fourth is the one that matters: the prevalence,
 * its interval, where the definition comes from (or that it comes from nowhere we hold),
 * and the geometry — why the number lands roughly where it does. A prevalence without its
 * geometry invites the reader to find it mysterious.
 */
import { ATLAS_YOGAS, sidakLevel, wilson, zFor, type Interval, type YogaDefinition } from '@aletheia/engine';

export interface AtlasRow {
  definition: YogaDefinition;
  interval: Interval;
  /** The same count at the Šidák-corrected level, for the family of definitions measured. */
  corrected: Interval;
  /** Percentage, display-rounded. */
  percent: string;
  /** "1 in 3.1", the shape people actually hold in mind. */
  oneIn: string;
}

export function atlasRows(counts: readonly number[], n: number, definitions: readonly YogaDefinition[] = ATLAS_YOGAS): AtlasRow[] {
  if (n <= 0) return [];
  const correctedZ = zFor(sidakLevel(0.95, definitions.length));
  return definitions.map((definition, i) => {
    const count = counts[i] ?? 0;
    const interval = wilson(count, n);
    return {
      definition,
      interval,
      corrected: wilson(count, n, correctedZ),
      percent: `${(interval.estimate * 100).toFixed(2)}%`,
      oneIn: interval.estimate > 0 ? `1 in ${(1 / interval.estimate).toFixed(1)}` : 'none seen',
    };
  });
}

/** The warning that belongs beside a table of many comparisons. */
export function multipleComparisonsNote(definitions: number): string {
  return `${definitions} definitions were measured in this run. Across that many, the occasional surprising figure is expected from chance alone, so each row also carries the interval widened by the Šidák correction for a family of ${definitions}. The uncorrected interval is the one to read for a single definition you chose in advance.`;
}

/** Rows grouped by family, so readings of the same doṣa sit together and can be compared. */
export function byFamily(rows: readonly AtlasRow[]): Array<{ family: string | null; rows: AtlasRow[] }> {
  const groups: Array<{ family: string | null; rows: AtlasRow[] }> = [];
  for (const row of rows) {
    const family = row.definition.family ?? null;
    const last = groups.at(-1);
    if (last && last.family === family && family !== null) last.rows.push(row);
    else groups.push({ family, rows: [row] });
  }
  return groups;
}

/** Elapsed time in words, for the record a run leaves behind. */
export function elapsed(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)} ms`;
  if (ms < 90_000) return `${(ms / 1000).toFixed(1)} s`;
  return `${(ms / 60_000).toFixed(1)} min`;
}

/** Charts per second, the number that tells you what a bigger run would cost. */
export function rate(n: number, ms: number): string {
  if (ms <= 0) return '—';
  return `${Math.round(n / (ms / 1000)).toLocaleString()} charts/s`;
}
