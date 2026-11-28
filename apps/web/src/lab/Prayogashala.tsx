/**
 * Prayogashala, the lab. Denser and quieter than the observatory: tables, numbers first.
 *
 * Its first trial is the Chance Atlas — how often famous conditions occur in charts drawn
 * at random. Nothing here is about a person, nothing is predictive, and nothing crosses
 * into Vedhashala.
 *
 * The order is deliberate: write the hypothesis, lock it, then run. The results are not
 * shown, and cannot be, before the lock.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { ATLAS_YOGAS, DEFAULT_SETTINGS, type Settings } from '@aletheia/engine';
import { birth } from '../birth/client.ts';
import { engine } from '../engine/client.ts';
import { atlasRows, byFamily, elapsed, multipleComparisonsNote, rate, type AtlasRow } from './results.ts';
import { listTrials, lockTrial, PROVISIONAL_NOTICE, saveTrial, type Trial } from './trial.ts';
import { track } from '../share/track.ts';

const SETTINGS: Settings = { ...DEFAULT_SETTINGS };

/** Charts per round trip to the worker: small enough that the progress bar moves. */
const BATCH = 1_000;
const TARGETS = [10_000, 100_000, 1_000_000];
const DEFAULT_TARGET = 100_000;

type Phase = 'writing' | 'running' | 'done';

export default function Prayogashala({ onClose }: { onClose: () => void }) {
  const [hypothesis, setHypothesis] = useState('');
  const [target, setTarget] = useState(DEFAULT_TARGET);
  const [trial, setTrial] = useState<Trial | null>(null);
  const [phase, setPhase] = useState<Phase>('writing');
  const [done, setDone] = useState(0);
  const [counts, setCounts] = useState<number[]>(() => ATLAS_YOGAS.map(() => 0));
  const [elapsedMs, setElapsedMs] = useState(0);
  const [places, setPlaces] = useState<{ count: number; source: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [past, setPast] = useState<Trial[]>([]);
  const cancelled = useRef(false);

  useEffect(() => {
    listTrials().then(setPast).catch(() => undefined);
  }, [phase]);

  useEffect(() => () => {
    cancelled.current = true;
  }, []);

  /** Hand the engine worker the sampling frame, once. */
  const loadPlaces = useCallback(async () => {
    if (places) return places;
    const { coordinates, count, source } = await birth('indiaCoordinates', {});
    await engine().call('atlasPlaces', { coordinates });
    const loaded = { count, source };
    setPlaces(loaded);
    return loaded;
  }, [places]);

  const run = useCallback(async () => {
    setError(null);
    let locked: Trial;
    try {
      locked = lockTrial(hypothesis, target, ATLAS_YOGAS.map((y) => y.id));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      return;
    }
    setTrial(locked);
    setPhase('running');
    setDone(0);
    setCounts(ATLAS_YOGAS.map(() => 0));
    cancelled.current = false;

    const started = performance.now();
    const total = ATLAS_YOGAS.map(() => 0);
    let n = 0;

    try {
      await loadPlaces();
      for (let from = 0; from < target && !cancelled.current; from += BATCH) {
        const count = Math.min(BATCH, target - from);
        const batch = await engine().call('atlasBatch', { seed: locked.seed, from, count, settings: SETTINGS });
        for (let k = 0; k < total.length; k++) total[k]! += batch.counts[k] ?? 0;
        n += batch.n;
        setDone(n);
        setCounts([...total]);
        setElapsedMs(performance.now() - started);
      }
      const finished: Trial = {
        ...locked,
        n,
        counts: total,
        finished: new Date().toISOString(),
        elapsedMs: performance.now() - started,
      };
      setTrial(finished);
      setElapsedMs(finished.elapsedMs!);
      await saveTrial(finished);
      // The fact of a run, not its hypothesis and not its results.
      track('trial-run', `chance-atlas:${n}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setPhase('done');
    }
  }, [hypothesis, target, loadPlaces]);

  const rows = phase === 'writing' ? [] : atlasRows(counts, done);

  return (
    <main className="page lab">
      <header className="truth-head">
        <h1 className="truth-title">Prayogashala</h1>
        <button type="button" className="control" onClick={onClose}>
          Now
        </button>
      </header>

      <p className="muted lab-intro">The Chance Atlas: how often famous conditions occur in charts drawn at random.</p>

      {phase === 'writing' && (
        <section aria-labelledby="h-hypothesis">
          <h2 id="h-hypothesis">The hypothesis, before the run</h2>
          <p className="hint">
            Write what you expect, and why, before any number appears. It is locked with a timestamp and cannot be edited
            afterwards. The seed is drawn at the same moment, so the run can be repeated exactly.
          </p>
          <textarea
            className="text wide lab-hypothesis"
            rows={4}
            value={hypothesis}
            placeholder="e.g. Maṅgala doṣa from the lagna alone will occur in about half of charts, because six houses of twelve qualify."
            onChange={(e) => setHypothesis(e.target.value)}
            aria-label="Hypothesis"
          />
          <div className="inputs">
            <label className="inline">
              Charts
              <select className="text" value={target} onChange={(e) => setTarget(Number(e.target.value))} aria-label="Charts to test">
                {TARGETS.map((t) => (
                  <option key={t} value={t}>
                    {t.toLocaleString()}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {error && <p className="hint warn">{error}</p>}
          <div className="actions">
            <button type="button" className="link" onClick={run} disabled={!hypothesis.trim()}>
              Lock and run
            </button>
          </div>
        </section>
      )}

      {trial && phase !== 'writing' && (
        <section aria-labelledby="h-locked">
          <h2 id="h-locked">Locked</h2>
          <blockquote className="locked-hypothesis">{trial.hypothesis}</blockquote>
          <p className="muted lab-meta">
            Locked {new Date(trial.locked).toLocaleString()} · seed {trial.seed} · {trial.target.toLocaleString()} charts asked
          </p>
        </section>
      )}

      {phase === 'running' && (
        <section aria-labelledby="h-progress">
          <h2 id="h-progress">Running</h2>
          <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={target} aria-valuenow={done}>
            <div className="progress-fill" style={{ width: `${(done / target) * 100}%` }} />
          </div>
          <p className="muted lab-meta">
            {done.toLocaleString()} of {target.toLocaleString()} · {elapsed(elapsedMs)} · {rate(done, elapsedMs)}
          </p>
          <div className="actions">
            <button type="button" className="link" onClick={() => (cancelled.current = true)}>
              Stop
            </button>
          </div>
        </section>
      )}

      {phase === 'done' && done > 0 && (
        <AtlasTable rows={rows} n={done} elapsedMs={elapsedMs} places={places} />
      )}

      {error && phase === 'done' && <p className="hint warn">{error}</p>}

      {past.length > 0 && phase === 'writing' && (
        <section aria-labelledby="h-past">
          <h2 id="h-past">Earlier trials</h2>
          <div className="rows">
            {past.slice(0, 8).map((t) => (
              <div className="row" key={t.id}>
                <div className="row-main">
                  <span className="name wrap">{t.hypothesis}</span>
                  <span className="sub">
                    {new Date(t.locked).toLocaleDateString()} · {t.n.toLocaleString()} charts · seed {t.seed}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

function AtlasTable({
  rows,
  n,
  elapsedMs,
  places,
}: {
  rows: AtlasRow[];
  n: number;
  elapsedMs: number;
  places: { count: number; source: string } | null;
}) {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <section aria-labelledby="h-atlas">
      <h2 id="h-atlas">The Chance Atlas</h2>
      <p className="provisional-notice">{PROVISIONAL_NOTICE}</p>
      <p className="muted lab-meta">
        {n.toLocaleString()} charts · {elapsed(elapsedMs)} · {rate(n, elapsedMs)} · moments uniform in time 1900–2025
        {places && ` · places drawn from ${places.count.toLocaleString()} in the bundled Indian index`}
      </p>

      <div className="rows">
        {byFamily(rows).map((group, gi) => (
          <div className={group.family ? 'family' : ''} key={group.family ?? `g${gi}`}>
            {group.family && <p className="family-label muted">Readings of the same condition</p>}
            {group.rows.map((row) => (
              <div className={`row${open === row.definition.id ? ' selected' : ''}`} key={row.definition.id}>
                <button
                  type="button"
                  className="row-main"
                  onClick={() => setOpen(open === row.definition.id ? null : row.definition.id)}
                  aria-expanded={open === row.definition.id}
                >
                  <span className="name wrap">{row.definition.title}</span>
                  <span className="sub">
                    {row.oneIn} · 95% {(row.interval.low * 100).toFixed(2)}–{(row.interval.high * 100).toFixed(2)}%
                  </span>
                  <span className="value">{row.percent}</span>
                </button>
                {open === row.definition.id && (
                  <dl className="trace">
                    <div className="item">
                      <dt>Definition used</dt>
                      <dd>{row.definition.definition}</dd>
                    </div>
                    <div className="item">
                      <dt>Source</dt>
                      <dd>{row.definition.note}</dd>
                    </div>
                    <div className="item">
                      <dt>Why this number</dt>
                      <dd>{row.definition.geometry}</dd>
                    </div>
                    <div className="item">
                      <dt>Counted</dt>
                      <dd>
                        {row.interval.count.toLocaleString()} of {row.interval.n.toLocaleString()}
                      </dd>
                    </div>
                    <div className="item">
                      <dt>Interval, corrected for the family</dt>
                      <dd>
                        {(row.corrected.low * 100).toFixed(2)}–{(row.corrected.high * 100).toFixed(2)}%
                      </dd>
                    </div>
                  </dl>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>

      <p className="hint">{multipleComparisonsNote(rows.length)}</p>
    </section>
  );
}
