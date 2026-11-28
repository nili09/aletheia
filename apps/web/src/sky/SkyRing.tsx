/**
 * The live sky: a ring of the 27 nakṣatras with their junction stars plotted, the grahas at
 * their true sidereal longitudes, and the Moon showing its real phase.
 *
 * Everything drawn here was computed by the engine; this file only places it. The yogatārās
 * are marked provisional because which star belongs to each nakṣatra is a textual question
 * that CANON.md still records as "source to verify" — they are plotted, never asserted.
 */
import { NAKSHATRAS, YOGATARAS_STATUS, type FixedStar, type Graha, type GrahaPosition, type Yogatara } from '@aletheia/engine';
import { GRAHA_NAMES } from '../truth/format.ts';
import { atLongitude, elongation, HOLLOW, moonPhasePath, NAKSHATRA_BOUNDARIES } from './sky.ts';

const RING_R = 470;
const STAR_R = 428;
const GRAHA_R = 398;
const LABEL_R = 366;
const BOUNDARY_INNER = 440;

export type Yogataras = Array<Yogatara & { position: FixedStar }>;

/** Marks big enough to tell apart on a phone. Brightness is not among them: see below. */
const GRAHA_MARK = 9;
const MOON_MARK = 15;

export interface SkyRingProps {
  positions: readonly GrahaPosition[];
  yogataras?: Yogataras | undefined;
  /** Longitudes to mark as a saved chart's own points, when My Sky is on. */
  natal?: { label: string; points: Array<{ name: string; longitude: number }> } | null | undefined;
  /** The nakṣatra to light as the current selection, if any. */
  highlight?: number | null | undefined;
}

export function SkyRing({ positions, yogataras, natal, highlight }: SkyRingProps) {
  const elong = elongation(positions);

  return (
    <svg viewBox="-500 -500 1000 1000" className="dial-svg sky-svg" role="img" aria-label="The sky now: nakṣatras, junction stars and the grahas at their sidereal longitudes">
      <circle r={RING_R} className="ring" />

      {/* The 27 divisions. */}
      {NAKSHATRA_BOUNDARIES.map((lon, i) => {
        const outer = atLongitude(lon, RING_R);
        const inner = atLongitude(lon, BOUNDARY_INNER);
        return <line key={`b${i}`} x1={outer.x} y1={outer.y} x2={inner.x} y2={inner.y} className="nak-boundary" />;
      })}

      {/* The nakṣatra the Moon is in, lit as the current selection (DESIGN.md: accent only here). */}
      {highlight !== null && highlight !== undefined && <NakshatraWedge index={highlight} />}

      {/* Junction stars, at the longitudes the engine computed for them. */}
      {yogataras?.map((y) => {
        const p = atLongitude(y.position.sidereal.longitude, STAR_R);
        return (
          <g key={y.star} className="yogatara">
            <circle cx={p.x} cy={p.y} r={3} />
            <title>{`${y.name} · ${y.label} — ${YOGATARAS_STATUS}`}</title>
          </g>
        );
      })}

      {/* A saved chart's own points, when My Sky is on. */}
      {natal?.points.map((n) => {
        const p = atLongitude(n.longitude, LABEL_R);
        return (
          <g key={`natal-${n.name}`} className="natal-mark">
            <circle cx={p.x} cy={p.y} r={5} />
            <title>{`${natal.label}: ${n.name}`}</title>
          </g>
        );
      })}

      {/* The grahas. */}
      {positions.map((p) => (
        <GrahaMark key={p.graha} position={p} elongation={elong} />
      ))}
    </svg>
  );
}

function NakshatraWedge({ index }: { index: number }) {
  const span = 360 / 27;
  const a = atLongitude(index * span, RING_R);
  const b = atLongitude((index + 1) * span, RING_R);
  const inner = atLongitude((index + 1) * span, BOUNDARY_INNER);
  const innerStart = atLongitude(index * span, BOUNDARY_INNER);
  return (
    <g className="nak-current">
      <path d={`M ${a.x} ${a.y} A ${RING_R} ${RING_R} 0 0 1 ${b.x} ${b.y} L ${inner.x} ${inner.y} A ${BOUNDARY_INNER} ${BOUNDARY_INNER} 0 0 0 ${innerStart.x} ${innerStart.y} Z`} />
      <title>{NAKSHATRAS[index]}</title>
    </g>
  );
}

/**
 * One graha as a point of light. DESIGN.md asks for marks sized by true apparent
 * brightness; the Swiss Ephemeris gives that through swe_pheno, which this build of the
 * WebAssembly does not export, and a magnitude from a textbook formula would be an
 * approximation of the kind CLAUDE.md rules out. So every graha is drawn at one size until
 * the binding carries real magnitudes, and the Moon — whose phase is exact from the two
 * longitudes — is drawn larger and lit.
 */
function GrahaMark({ position, elongation: elong }: { position: GrahaPosition; elongation: number | null }) {
  const graha = position.graha as Graha;
  const p = atLongitude(position.sidereal.longitude, GRAHA_R);
  const name = GRAHA_NAMES[graha];
  const label = `${name.sa} (${name.en})${position.retrograde ? ' ℞' : ''}`;

  if (graha === 'moon' && elong !== null) {
    return (
      <g className="graha graha-moon" transform={`translate(${p.x} ${p.y})`}>
        <circle r={MOON_MARK} className="moon-dark" />
        <path d={moonPhasePath(elong, MOON_MARK)} className="moon-lit" />
        <title>{`${label} — elongation ${elong.toFixed(1)}° from the Sun`}</title>
      </g>
    );
  }

  return (
    <g className={`graha${HOLLOW.has(graha) ? ' graha-point' : ''}${position.retrograde ? ' graha-retro' : ''}`}>
      <circle cx={p.x} cy={p.y} r={GRAHA_MARK} />
      <title>{label}</title>
    </g>
  );
}
