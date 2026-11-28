/**
 * The developer screen, reached only by typing #dev. Nothing links to it.
 *
 * It exists for one job: prove end to end that a row leaves this device and lands in the
 * Sheet (docs/SETUP-SHEET.md, step 6). The sample batch is marked as a sample in every row
 * it writes, so it is obvious in the Sheet and easy to delete.
 */
import { useCallback, useEffect, useState } from 'react';
import { shareConfig } from './config.ts';
import { enqueue, flush, queueCount, type FlushResult } from './queue.ts';
import { APP_VERSION, consent, deviceLabel, installId } from './track.ts';

export default function DevScreen({ onClose }: { onClose: () => void }) {
  const [waiting, setWaiting] = useState(0);
  const [result, setResult] = useState<FlushResult | null>(null);
  const [sent, setSent] = useState(false);
  const config = shareConfig();

  const refresh = useCallback(() => {
    queueCount().then(setWaiting).catch(() => undefined);
  }, []);
  useEffect(refresh, [refresh]);

  const sample = async () => {
    const id = installId();
    const now = new Date().toISOString();
    await enqueue([
      { tab: 'installs', installId: id, name: 'sample', device: deviceLabel(), appVersion: APP_VERSION, firstSeen: now },
      {
        tab: 'charts',
        installId: id,
        label: 'sample chart',
        birthDate: '1990-05-17',
        birthTime: '10:00:00',
        clock: 'Indian Standard Time',
        utc: '1990-05-17T04:30:00.000Z',
        place: 'Ujjain, Madhya Pradesh',
        latitude: 23.1765,
        longitude: 75.7885,
        quality: 'sample',
      },
      { tab: 'events', installId: id, timestamp: now, type: 'session', details: 'sample batch' },
    ]);
    setSent(true);
    refresh();
    setResult(await flush().catch((e: unknown) => ({ sent: 0, remaining: waiting, error: String(e) })));
    refresh();
  };

  return (
    <main className="page">
      <header className="truth-head">
        <h1 className="truth-title">Developer</h1>
        <button type="button" className="control" onClick={onClose}>
          Now
        </button>
      </header>

      <section aria-labelledby="h-endpoint">
        <h2 id="h-endpoint">Endpoint</h2>
        <div className="rows">
          <div className="row">
            <div className="row-main">
              <span className="name">Sheet endpoint</span>
              <span className="value dev-endpoint">{config.url || 'not configured'}</span>
            </div>
          </div>
          <div className="row">
            <div className="row-main">
              <span className="name">Token</span>
              <span className="value">{config.token ? `set, ${config.token.length} characters` : 'not configured'}</span>
            </div>
          </div>
          <div className="row">
            <div className="row-main">
              <span className="name">Consent</span>
              <span className="value">{consent()}</span>
            </div>
          </div>
          <div className="row">
            <div className="row-main">
              <span className="name">Install</span>
              <span className="value">{installId().slice(0, 8)}…</span>
            </div>
          </div>
          <div className="row">
            <div className="row-main">
              <span className="name">Build</span>
              <span className="value">{APP_VERSION}</span>
            </div>
          </div>
          <div className="row">
            <div className="row-main">
              <span className="name">Queued</span>
              <span className="value">{waiting}</span>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="h-sample">
        <h2 id="h-sample">Sample batch</h2>
        <p className="hint">
          Queues one row for each of the three tabs and flushes immediately. Every row is labelled "sample" so it is
          easy to find and delete in the Sheet. The queue ignores consent here; nothing else in the app does.
        </p>
        <div className="actions">
          <button type="button" className="link" onClick={() => void sample()}>
            Send a sample batch
          </button>
        </div>
        {sent && (
          <p className="muted lab-meta dev-result">
            {result?.error
              ? `Flush failed: ${result.error}`
              : result?.skipped
                ? `Queued, but nothing sent: ${result.skipped.replace('-', ' ')}.`
                : `Queued 3 rows; sent ${result?.sent ?? 0}; ${result?.remaining ?? 0} still waiting.`}
          </p>
        )}
        <p className="hint">
          The response is deliberately not read — the app posts fire-and-forget, with no CORS preflight — so a flush
          that leaves the device reports success even if the Sheet refuses it. Confirm in the Sheet itself.
        </p>
      </section>
    </main>
  );
}
