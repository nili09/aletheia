/**
 * The Yantra door's diagrams: the geometry that produces the event, moving.
 *
 * Each figure is schematic and says so — it shows why the event happens, not where the
 * bodies are. The numbers on a card come from the ephemeris; these pictures carry none.
 * Motion is CSS so it costs the main thread nothing, and it stops under reduced motion.
 */
import { NAKSHATRAS, RASHIS } from '@aletheia/engine';
import type { Figure } from './doors.ts';

export function FigureView({ figure, caption }: { figure: Figure; caption?: string }) {
  return (
    <figure className="yantra-figure">
      {figure === 'elongation' && <Elongation />}
      {figure === 'boundary' && <Boundary />}
      {figure === 'overtaking' && <Overtaking />}
      {figure === 'meeting' && <Meeting />}
      <figcaption className="muted">{caption ?? CAPTIONS[figure]}</figcaption>
    </figure>
  );
}

const CAPTIONS: Record<Figure, string> = {
  elongation: 'Schematic: the Moon gains about 12° a day on the Sun, and every 12° of that gain is a tithi.',
  boundary: 'Schematic: a graha crossing from one division of the sidereal zodiac into the next.',
  overtaking: 'Schematic: the Earth on the inside track passes a slower planet, and the planet appears to double back.',
  meeting: 'Schematic: two grahas at the same ecliptic longitude, seen from the Earth — which need not mean close together.',
};

/** The Sun–Moon angle: the Moon walks round, the angle it has opened fills in. */
function Elongation() {
  return (
    <svg viewBox="-110 -110 220 220" role="img" aria-label="The angle between the Sun and the Moon, widening">
      <circle r="92" className="fig-orbit" />
      <circle cx="0" cy="0" r="6" className="fig-earth" />
      <g className="fig-sun-arm">
        <line x1="0" y1="0" x2="0" y2="-92" className="fig-arm" />
        <circle cx="0" cy="-92" r="9" className="fig-sun" />
      </g>
      <g className="fig-moon-arm">
        <line x1="0" y1="0" x2="0" y2="-92" className="fig-arm fig-arm-moon" />
        <circle cx="0" cy="-92" r="6" className="fig-moon" />
      </g>
      <text x="0" y="104" className="fig-label">
        Sun · Earth · Moon
      </text>
    </svg>
  );
}

/** A boundary of the sidereal zodiac, with a graha crossing it. */
function Boundary() {
  return (
    <svg viewBox="-110 -110 220 220" role="img" aria-label="A graha crossing a boundary of the sidereal zodiac">
      <circle r="88" className="fig-orbit" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = ((i * 30 - 90) * Math.PI) / 180;
        return <line key={i} x1={78 * Math.cos(a)} y1={78 * Math.sin(a)} x2={98 * Math.cos(a)} y2={98 * Math.sin(a)} className="fig-tick" />;
      })}
      <path d="M 0 -88 A 88 88 0 0 1 76 -44 L 0 0 Z" className="fig-wedge" />
      <g className="fig-crosser">
        <circle cx="0" cy="-88" r="6" className="fig-graha" />
      </g>
      <text x="0" y="104" className="fig-label">
        {RASHIS[0]} → {RASHIS[1]} · {NAKSHATRAS[0]} → {NAKSHATRAS[1]}
      </text>
    </svg>
  );
}

/** The Earth overtaking a slower planet: the inner arm laps the outer one. */
function Overtaking() {
  return (
    <svg viewBox="-110 -110 220 220" role="img" aria-label="The Earth overtaking a slower planet on the inside">
      <circle cx="0" cy="0" r="9" className="fig-sun" />
      <circle r="44" className="fig-orbit" />
      <circle r="84" className="fig-orbit" />
      <g className="fig-inner">
        <circle cx="0" cy="-44" r="5" className="fig-earth" />
      </g>
      <g className="fig-outer">
        <circle cx="0" cy="-84" r="6" className="fig-graha" />
      </g>
      <text x="0" y="104" className="fig-label">
        Sun · Earth · the slower graha
      </text>
    </svg>
  );
}

/** Two longitudes closing on one another until they are equal. */
function Meeting() {
  return (
    <svg viewBox="-110 -110 220 220" role="img" aria-label="Two grahas closing to the same longitude">
      <circle r="88" className="fig-orbit" />
      <circle cx="0" cy="0" r="6" className="fig-earth" />
      <g className="fig-meet-a">
        <line x1="0" y1="0" x2="0" y2="-88" className="fig-arm" />
        <circle cx="0" cy="-88" r="6" className="fig-graha" />
      </g>
      <g className="fig-meet-b">
        <line x1="0" y1="0" x2="0" y2="-88" className="fig-arm" />
        <circle cx="0" cy="-88" r="6" className="fig-graha" />
      </g>
      <text x="0" y="104" className="fig-label">
        equal longitude, seen from the Earth
      </text>
    </svg>
  );
}
