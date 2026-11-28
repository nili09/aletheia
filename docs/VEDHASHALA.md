# Vedhashala

The observatory: the live sky, and a walk forward and back through the real events the
finder knows. Nothing here is predictive, and nothing on a card is asserted that the engine
did not compute or the texts do not carry.

## The screen

| Gesture | What it does |
|---|---|
| Swipe up | Travel to the next event; each is one full-screen card |
| Swipe down | Come back; at the top of the walk is Now |
| Swipe left | The Mantra door: the verse, its IAST, our translation, the source |
| Swipe right | The Yantra door: the geometry, moving, and what it means |
| Press and hold the sky, then drag | Scrub time continuously, 24 px to the hour |
| Press and hold the ring | Truth, as before |
| Tap the date | Jump to any moment between 1800 and 2400 |
| Density | Cycles Everything · Daily · Notable · Rare |
| My Sky | Marks a saved chart's own points on the ring and names the events that meet it |

The ring puts 0° sidereal at the top and runs clockwise, so the zodiac reads like a dial.
The pañcāṅga under it shows the five limbs running now, each with the instant it ends and
an arc of how far through it is.

## Where each number comes from

| On screen | Source |
|---|---|
| Graha positions on the ring | `positions`, sidereal longitudes at the shown second |
| The Moon's phase | The elongation, i.e. the difference of the two apparent longitudes; the terminator is drawn from it |
| Junction stars | `yogataras`; **provisional**, see below |
| Pañcāṅga limbs and their end times | `panchang` for the vāra day, every boundary converted to civil time by the worker |
| Event times | The event finder, each re-checked at ±0.5 s |
| The rarity line | `recurrence`: the finder re-run around the event itself |
| Verses and translations | `packages/engine/src/jyotish/sources.ts`, the same table CANON.md records |
| Transliteration | Derived from the Devanāgarī by `src/sky/translit.ts` |

No time is converted on the main thread. Civil times come from the worker, which holds the
leap seconds, through the `unixMs` and `instant` methods.

## The rarity line

Fabricated rewards are forbidden (CLAUDE.md), so "every 27.3 days" is measured, not looked
up. `recurrenceOf` searches outward from the event for others with the same signature —
the same graha entering the same sign, the same pair meeting, the same tithi beginning —
widening the window fourfold until it has a neighbour each side, and reports the intervals
it found.

The search is capped at **18 000 days each side** (just under 49 years), which is one
`findEvents` window, and clipped to 1800–2400. Past the cap the card says how far it looked
rather than filling the gap: "none in the 49.3 years before". A Jupiter–Saturn conjunction
is found; something rarer than half a century is not, and says so.

Tapping the line shows the signature, how many occurrences it counted, and the window.

## What the texts do not carry

Stations and conjunctions have no verse in Bṛhat Pārāśara Horā Śāstra, Bṛhajjātaka,
Phaladīpikā or the Sūrya Siddhānta that defines the instant. Their Mantra door stays empty
and says so, rather than borrowing a verse about something near it. The Yantra door still
has the full account.

Where a rule's reading is still open (CANON.md), the door shows what is open and which
default is running meanwhile.

## Known gaps

- **Grahas are not sized by brightness.** DESIGN.md asks for marks sized by true apparent
  magnitude. The Swiss Ephemeris gives that through `swe_pheno`, which this build of the
  WebAssembly does not export, and a magnitude from a textbook formula would be exactly the
  kind of approximation CLAUDE.md rules out. Every graha is drawn at one size until the
  binding carries real magnitudes; the Moon, whose phase is exact from the two longitudes,
  is drawn larger and lit.
- **Junction stars are provisional.** Which star is each nakṣatra's yogatārā is a textual
  question still logged as "source to verify". They are plotted, and the screen says so
  beneath the sky; they are not stated as fact.
- **Eclipses, combustion and graha yuddha are not yet feed events.** The engine computes
  eclipses, and `kundali` computes combustion and wars, but the event finder has no kind for
  them, so no card can appear for one. Adding them means new kinds in
  `packages/engine/src/events/`, each with its own verification.
- **The pañcāṅga is reckoned at Ujjain**, named on screen. The feed does not yet use a saved
  chart's place or the device's own.
- **My Sky's rule is nakṣatra-sharing**: an event touches a chart when the longitude it
  happens at falls in the same nakṣatra as one of that chart's grahas or its lagna. It is
  stated as a fact about the sky, never as a forecast.

## Tests

`src/sky/*.test.ts` cover the geometry, the transliteration against every Devanāgarī verse
in the sources table, the door mapping, the density dial, the My Sky rule and the wording of
the rarity line. `packages/engine/test/recurrence.test.ts` checks the measured periods
against the sidereal month, the synodic month, the sidereal year and the Jupiter–Saturn
synodic period. `e2e/vedhashala.spec.ts` walks the screen on a phone profile with a frozen
clock and writes the screenshots in `docs/screenshots/`.
