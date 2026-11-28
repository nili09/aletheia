/**
 * The live pañcāṅga strip under the sky: the five limbs running now, each with the exact
 * instant it ends and how far through it we are.
 *
 * The engine returns every limb overlapping the vāra day, with its boundaries as Instants.
 * Those are converted to civil time once, by the worker, which holds the leap seconds; from
 * then on the strip picks whichever span is running at a given moment by civil time alone.
 * So the pañcāṅga is fetched once an hour and the strip is still right to the second, and
 * this file never converts a time itself.
 */
import { NAKSHATRAS, type Panchang } from '@aletheia/engine';
import { tithiName } from '../truth/format.ts';
import { progress } from './sky.ts';

export type LimbId = 'tithi' | 'nakshatra' | 'yoga' | 'karana' | 'vara';

const LABELS: Record<LimbId, string> = {
  tithi: 'Tithi',
  nakshatra: 'Nakṣatra',
  yoga: 'Yoga',
  karana: 'Karaṇa',
  vara: 'Vāra',
};

interface RawSpan {
  name: string;
  startJdTT: number;
  endJdTT: number;
}

export interface Span extends RawSpan {
  startMs: number;
  endMs: number;
}

export interface RawStrip {
  rows: Array<{ id: LimbId; label: string; spans: RawSpan[] }>;
}

export interface Strip {
  rows: Array<{ id: LimbId; label: string; spans: Span[] }>;
}

/** What is running now, for one row of the strip. */
export interface Limb {
  id: LimbId;
  label: string;
  /** "Śukla Pañcamī", "Rohiṇī 3". */
  name: string;
  startMs: number;
  endMs: number;
}

/**
 * Every limb of the vāra day. A nakṣatra is shown with the pada running inside it, so its
 * spans are the padas; the others are the limbs themselves.
 */
export function rawStrip(p: Panchang): RawStrip {
  return {
    rows: [
      {
        id: 'tithi',
        label: LABELS.tithi,
        spans: p.tithis.map((t) => ({ name: tithiName(t.index + 1), startJdTT: t.start.jdTT, endJdTT: t.end.jdTT })),
      },
      {
        id: 'nakshatra',
        label: LABELS.nakshatra,
        spans: p.nakshatras.flatMap((n) =>
          n.padas.length
            ? n.padas.map((pada) => ({ name: `${NAKSHATRAS[n.index]} ${pada.pada}`, startJdTT: pada.start.jdTT, endJdTT: pada.end.jdTT }))
            : [{ name: NAKSHATRAS[n.index]!, startJdTT: n.start.jdTT, endJdTT: n.end.jdTT }],
        ),
      },
      { id: 'yoga', label: LABELS.yoga, spans: p.yogas.map((y) => ({ name: y.name, startJdTT: y.start.jdTT, endJdTT: y.end.jdTT })) },
      { id: 'karana', label: LABELS.karana, spans: p.karanas.map((k) => ({ name: k.name, startJdTT: k.start.jdTT, endJdTT: k.end.jdTT })) },
      { id: 'vara', label: LABELS.vara, spans: [{ name: p.vara.name, startJdTT: p.sunrise.jdTT, endJdTT: p.nextSunrise.jdTT }] },
    ],
  };
}

/** Every Julian day in a strip, in the order the civil times are read back. */
export function stripInstants(strip: RawStrip): number[] {
  return strip.rows.flatMap((r) => r.spans.flatMap((s) => [s.startJdTT, s.endJdTT]));
}

/** The strip with the worker's civil times filled in, ready to be read at any moment. */
export function withTimes(strip: RawStrip, times: readonly number[]): Strip {
  let i = 0;
  return {
    rows: strip.rows.map((r) => ({
      id: r.id,
      label: r.label,
      spans: r.spans.map((s) => ({ ...s, startMs: times[i++]!, endMs: times[i++]! })),
    })),
  };
}

/** The limbs running at a civil instant. A row with nothing running is simply absent. */
export function limbsAt(strip: Strip, nowMs: number): Limb[] {
  const out: Limb[] = [];
  for (const row of strip.rows) {
    const span = row.spans.find((s) => s.startMs <= nowMs && s.endMs > nowMs);
    if (span) out.push({ id: row.id, label: row.label, name: span.name, startMs: span.startMs, endMs: span.endMs });
  }
  return out;
}

/** How far through its span a limb is at nowMs, 0..1. */
export function limbProgress(limb: Limb, nowMs: number): number {
  return progress(limb.startMs, limb.endMs, nowMs);
}
