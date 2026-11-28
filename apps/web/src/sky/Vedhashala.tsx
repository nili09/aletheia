/**
 * Vedhashala, the observatory: the live sky, and an endless walk forward and back through
 * the real events the finder knows.
 *
 * Swipe up to travel to the next event, down to come back; at the top of the walk is Now.
 * Swipe left and right for the two doors. Press and hold the sky — anywhere but the ring,
 * which still opens Truth — and drag to run time continuously. Tap the date to jump.
 *
 * Nothing here is predictive, and nothing is invented: every line is a number the engine
 * returned or a verse the texts carry.
 */
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { DEFAULT_JYOTISH, DEFAULT_SETTINGS, nakshatraPada, YOGATARAS_STATUS, type GrahaPosition, type JyotishSettings, type Panchang, type Place, type Settings } from '@aletheia/engine';
import { engine } from '../engine/client.ts';
import { track } from '../share/track.ts';
import { listCharts } from '../birth/store.ts';
import { formatLongDate } from '../now/time.ts';
import { useLongPress } from '../now/useLongPress.ts';
import { useNow } from '../now/useNow.ts';
import { clock } from '../truth/format.ts';
import { DEFAULT_DENSITY, nextDensity, type Density } from './density.ts';
import { EventCard, type Door, type FeedEvent } from './EventCard.tsx';
import { limbProgress, limbsAt, rawStrip, stripInstants, withTimes, type Strip } from './panchangLines.ts';
import { SkyRing, type Yogataras } from './SkyRing.tsx';
import { arcPath } from './sky.ts';
import { natalPoints, touches, type NatalChart } from './mySky.ts';
import { useFeed } from './useFeed.ts';
import { useGesture } from './useGesture.ts';

const DateJump = lazy(() => import('./DateJump.tsx'));

const SETTINGS: Settings = { ...DEFAULT_SETTINGS };
const JYOTISH: JyotishSettings = { ...DEFAULT_JYOTISH };
/** The pañcāṅga needs a place; Ujjain, as on the Truth screen. Shown, never implied. */
const PLACE: Place & { name: string } = { name: 'Ujjain', latitude: 23.1765, longitude: 75.7885, altitude: 0 };

export interface VedhashalaProps {
  onOpenTruth: () => void;
  onOpenCharts: () => void;
  onOpenLab: () => void;
  onOpenData: () => void;
  /** A saved chart to mark the sky with, when the owner has turned My Sky on. */
  chart?: { label: string; unixMs: number; latitude: number; longitude: number } | null | undefined;
}

export function Vedhashala({ onOpenTruth, onOpenCharts, onOpenLab, onOpenData, chart: given }: VedhashalaProps) {
  const saved = useSavedChart();
  const chart = given ?? saved;
  const liveNow = useNow();
  const [index, setIndex] = useState(0);
  const [door, setDoor] = useState<Door>(null);
  const [density, setDensity] = useState<Density>(DEFAULT_DENSITY);
  const [anchorMs, setAnchorMs] = useState(() => Date.now());
  const [scrubMs, setScrubMs] = useState<number | null>(null);
  const [scrubBase, setScrubBase] = useState(0);
  const [mySky, setMySky] = useState(false);
  const [jumping, setJumping] = useState(false);

  const feed = useFeed(anchorMs, density, true);
  const card = cardAt(feed, index);

  // The instant on screen: a scrub overrides everything, then the card we are on, then now.
  const shownMs = scrubMs ?? (index === 0 ? liveNow.getTime() : (card?.unixMs ?? anchorMs));

  const natal = useNatalChart(chart, mySky);
  const sky = useSky(shownMs, index === 0 || scrubMs !== null);
  const yogataras = useYogataras(shownMs, index === 0 || scrubMs !== null);
  const panchang = usePanchang(shownMs, index === 0 || scrubMs !== null);

  useEffect(() => {
    if (card) feed.measure(index, card);
  }, [card, index, feed]);

  const travel = useCallback(
    (by: number) => {
      setDoor(null);
      setIndex((i) => {
        const next = i + by;
        if (next > feed.forward.length) return i;
        if (next < -feed.backward.length) return i;
        return next;
      });
      if (navigator.vibrate) navigator.vibrate(6);
    },
    [feed.forward.length, feed.backward.length],
  );

  const { handlers, scrubbing } = useGesture({
    onSwipe: (direction) => {
      if (direction === 'up') {
        track('swipe', 'up');
        travel(1);
      } else if (direction === 'down') {
        track('swipe', 'down');
        travel(-1);
      } else if (direction === 'left') {
        track('door', 'mantra');
        setDoor((d) => (d === 'mantra' ? null : 'mantra'));
      } else {
        track('door', 'yantra');
        setDoor((d) => (d === 'yantra' ? null : 'yantra'));
      }
    },
    onScrub: (hours) => {
      // The first call of a scrub arrives with hours = 0: that fixes where it counts from.
      if (hours === 0) {
        setScrubBase(shownMs);
        setScrubMs(shownMs);
        return;
      }
      setScrubMs(scrubBase + hours * 3_600_000);
    },
    onScrubEnd: () => setScrubMs(null),
    // The ring keeps its own, longer press for Truth, so a hold there must not scrub.
    scrubAllowed: (target) => !target?.closest('.dial'),
  });

  const longPress = useLongPress(onOpenTruth);
  const withRecurrence: FeedEvent | null = card
    ? { group: card.group, unixMs: card.unixMs, recurrence: feed.recurrences.get(`${index}:${card.group[0]!.instant.jdTT}`) }
    : null;

  const moonNakshatra = sky ? nakshatraPada(sky.find((p) => p.graha === 'moon')!.sidereal.longitude).nakshatra : null;

  return (
    <main className={`now vedhashala${scrubbing ? ' scrubbing' : ''}`} data-forward={feed.forward.length} data-backward={feed.backward.length} {...handlers}>
      <div className="dial" {...(index === 0 ? { ...longPress, role: 'button', tabIndex: 0, 'aria-label': 'Truth: press and hold the ring' } : {})}>
        {index === 0 || scrubbing ? (
          <>
            {sky ? <SkyRing positions={sky} yogataras={yogataras} natal={natal} highlight={moonNakshatra} /> : <svg viewBox="-500 -500 1000 1000" className="dial-svg" aria-hidden="true" />}
            <div className="readout">
              <time className="clock" dateTime={new Date(shownMs).toISOString()} role="timer" aria-live="off">
                {clock(shownMs)}
              </time>
              <button type="button" className="date date-jump" onClick={() => setJumping(true)}>
                {formatLongDate(new Date(shownMs))}
              </button>
              <p className="zone">{PLACE.name}</p>
            </div>
          </>
        ) : (
          withRecurrence && <EventCard event={withRecurrence} door={door} unixMsOf={feed.unixMsOf} touches={touches(withRecurrence.group, natal)} />
        )}
      </div>

      {(index === 0 || scrubbing) && <PanchangStrip panchang={panchang} nowMs={shownMs} />}
      {(index === 0 || scrubbing) && yogataras && (
        <p className="sky-note muted">Junction stars plotted — {YOGATARAS_STATUS}</p>
      )}

      <h1 className="wordmark">Aletheia</h1>

      <nav className="sky-controls">
        <button type="button" className="control" onClick={() => setDensity(nextDensity(density))} title={density.note}>
          {density.label}
        </button>
        {chart && (
          <button type="button" className={`control${mySky ? ' control-on' : ''}`} onClick={() => setMySky((v) => !v)} aria-pressed={mySky}>
            My Sky
          </button>
        )}
        <button type="button" className="control" onClick={onOpenCharts}>
          Charts
        </button>
        <button type="button" className="control" onClick={onOpenLab}>
          Lab
        </button>
        <button type="button" className="control" onClick={onOpenData}>
          Your data
        </button>
      </nav>

      <p className="feed-position muted" aria-live="polite">
        {index === 0 ? 'Now — swipe up for the next event' : `${index > 0 ? '+' : ''}${index}`}
        {feed.loading && ' · finding events…'}
        {feed.error && ` · ${feed.error}`}
      </p>

      {jumping && (
        <Suspense fallback={null}>
          <DateJump
            value={shownMs}
            onClose={() => setJumping(false)}
            onJump={(ms) => {
              setAnchorMs(ms);
              setIndex(0);
              setScrubMs(null);
              setJumping(false);
            }}
          />
        </Suspense>
      )}
    </main>
  );
}

function cardAt(feed: ReturnType<typeof useFeed>, index: number): FeedEvent | null {
  if (index > 0) return feed.forward[index - 1] ?? null;
  if (index < 0) return feed.backward[-index - 1] ?? null;
  return null;
}

/** The grahas at an instant, refreshed as the instant moves. */
function useSky(whenMs: number, enabled: boolean): GrahaPosition[] | null {
  const [positions, setPositions] = useState<GrahaPosition[] | null>(null);
  // The sky is redrawn each second; the engine is asked once a second at most, on the second.
  const key = Math.floor(whenMs / 1000);

  useEffect(() => {
    if (!enabled) return;
    let current = true;
    engine()
      .call('positions', { time: { unixMs: key * 1000 }, settings: SETTINGS })
      .then((p) => current && setPositions(p))
      .catch(() => undefined);
    return () => {
      current = false;
    };
  }, [key, enabled]);

  return positions;
}

/**
 * The nakṣatras' junction stars, at the longitudes the engine computes for them.
 *
 * Which star belongs to each nakṣatra is a textual question that CANON.md still records as
 * "source to verify", so the strip below the sky says plainly that they are provisional.
 * Fetched once a day: proper motion moves them by arcseconds a year, far below what the
 * ring can show.
 */
function useYogataras(whenMs: number, enabled: boolean): Yogataras | undefined {
  const [stars, setStars] = useState<Yogataras | undefined>(undefined);
  const day = Math.floor(whenMs / 86_400_000);

  useEffect(() => {
    if (!enabled) return;
    let current = true;
    engine()
      .call('yogataras', { time: { unixMs: day * 86_400_000 }, mode: SETTINGS.ayanamsa })
      .then((y) => current && setStars(y))
      .catch(() => undefined);
    return () => {
      current = false;
    };
  }, [day, enabled]);

  return stars;
}

/**
 * The pañcāṅga of the day holding an instant, every one of its spans in civil time.
 *
 * Fetched once an hour — a vāra day's limbs do not change within it — while the strip
 * itself reads the right span every second from the civil times fetched here.
 */
function usePanchang(whenMs: number, enabled: boolean): Strip | null {
  const [strip, setStrip] = useState<Strip | null>(null);
  const hour = Math.floor(whenMs / 3_600_000);

  useEffect(() => {
    if (!enabled) return;
    let current = true;
    const client = engine();
    client
      .call('panchang', { time: { unixMs: hour * 3_600_000 }, place: PLACE, settings: JYOTISH })
      .then(async (p: Panchang) => {
        const raw = rawStrip(p);
        const stamps = await client.call('unixMs', { jdTT: stripInstants(raw) });
        if (current) setStrip(withTimes(raw, stamps));
      })
      .catch(() => undefined);
    return () => {
      current = false;
    };
  }, [hour, enabled]);

  return strip;
}

/** The most recently saved chart, if there is one: what My Sky marks the sky with. */
function useSavedChart(): VedhashalaProps['chart'] {
  const [chart, setChart] = useState<VedhashalaProps['chart']>(null);

  useEffect(() => {
    let current = true;
    listCharts()
      .then((all) => {
        const first = all[0];
        if (current && first) {
          setChart({ label: first.label, unixMs: first.unixMs, latitude: first.place.latitude, longitude: first.place.longitude });
        }
      })
      .catch(() => undefined);
    return () => {
      current = false;
    };
  }, []);

  return chart;
}

function useNatalChart(chart: VedhashalaProps['chart'], on: boolean): NatalChart | null {
  const [natal, setNatal] = useState<NatalChart | null>(null);

  useEffect(() => {
    if (!on || !chart) {
      setNatal(null);
      return;
    }
    let current = true;
    const place: Place = { latitude: chart.latitude, longitude: chart.longitude, altitude: 0 };
    const client = engine();
    Promise.all([
      client.call('positions', { time: { unixMs: chart.unixMs }, settings: SETTINGS }),
      client.call('houses', { time: { unixMs: chart.unixMs }, place, settings: SETTINGS }),
    ])
      .then(([positions, houses]) => {
        if (current) setNatal({ label: chart.label, points: natalPoints(positions, houses.ascendant.sidereal) });
      })
      .catch(() => undefined);
    return () => {
      current = false;
    };
  }, [chart, on]);

  return natal;
}

function PanchangStrip({ panchang, nowMs }: { panchang: Strip | null; nowMs: number }) {
  const limbs = useMemo(() => (panchang ? limbsAt(panchang, nowMs) : []), [panchang, nowMs]);
  if (!limbs.length) return <section className="panchang" aria-busy="true" />;

  return (
    <section className="panchang" aria-label={`Pañcāṅga at ${PLACE.name}`}>
      {limbs.map((l) => {
        const f = limbProgress(l, nowMs);
        return (
          <div className="limb" key={l.id}>
            <svg viewBox="-12 -12 24 24" className="limb-arc" aria-hidden="true">
              <circle r="10" className="limb-track" />
              {f > 0 && <path d={arcPath(f, 10)} className="limb-fill" />}
            </svg>
            <div className="limb-text">
              <p className="limb-name">{l.name}</p>
              <p className="limb-end muted">
                {l.label} · ends {clock(l.endMs)}
              </p>
            </div>
          </div>
        );
      })}
    </section>
  );
}
