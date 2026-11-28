/**
 * Your data: the switch, what is waiting, and the way out.
 *
 * Everything here is about this device only. Turning sharing off stops anything further
 * being queued; asking for deletion sends a request and stops it too.
 */
import { useCallback, useEffect, useState } from 'react';
import { shareConfig, WHAT_IS_NOT_SENT, WHAT_IS_SENT } from './config.ts';
import { clearQueue, flush, queueCount, type FlushResult } from './queue.ts';
import { consent, installId, recordInstall, requestDeletion, setConsent, type ConsentState } from './track.ts';

export default function DataScreen({ onClose }: { onClose: () => void }) {
  const [state, setState] = useState<ConsentState>(consent);
  const [waiting, setWaiting] = useState(0);
  const [result, setResult] = useState<FlushResult | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const config = shareConfig();

  const refresh = useCallback(() => {
    queueCount().then(setWaiting).catch(() => undefined);
  }, []);

  useEffect(refresh, [refresh, state]);

  const toggle = async () => {
    if (state === 'yes') {
      setConsent('no');
      setState('no');
      return;
    }
    setConsent('yes');
    setState('yes');
    await recordInstall().catch(() => undefined);
    refresh();
  };

  const sendNow = async () => {
    setResult(await flush().catch((e: unknown) => ({ sent: 0, remaining: waiting, error: String(e) })));
    refresh();
  };

  const remove = async () => {
    await requestDeletion().catch(() => undefined);
    setState('no');
    setDeleted(true);
    setConfirming(false);
    refresh();
  };

  return (
    <main className="page">
      <header className="truth-head">
        <h1 className="truth-title">Your data</h1>
        <button type="button" className="control" onClick={onClose}>
          Now
        </button>
      </header>

      <section aria-labelledby="h-switch">
        <h2 id="h-switch">Sharing</h2>
        <div className="rows">
          <div className="row">
            <button type="button" className="row-main" onClick={() => void toggle()} aria-pressed={state === 'yes'}>
              <span className="name wrap">{state === 'yes' ? 'On' : 'Off'}</span>
              <span className="sub">
                {state === 'yes'
                  ? 'What you save and do is queued for Nilesh’s private Google Sheet.'
                  : 'Nothing leaves this device. Everything in Aletheia works the same.'}
              </span>
              <span className="value">{state === 'yes' ? 'Turn off' : 'Turn on'}</span>
            </button>
          </div>
        </div>
      </section>

      <section aria-labelledby="h-what">
        <h2 id="h-what">What is sent</h2>
        <div className="rows">
          {WHAT_IS_SENT.map((item) => (
            <div className="row" key={item.heading}>
              <div className="row-main">
                <span className="name wrap">{item.heading}</span>
                <span className="sub">{item.detail}</span>
              </div>
            </div>
          ))}
        </div>
        <ul className="consent-list">
          {WHAT_IS_NOT_SENT.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="h-queue">
        <h2 id="h-queue">Waiting to send</h2>
        <p className="muted lab-meta">
          {waiting === 0 ? 'Nothing waiting.' : `${waiting} row${waiting === 1 ? '' : 's'} queued on this device.`}
          {!config.configured && ' This build has no endpoint set, so nothing can be sent.'}
        </p>
        {result && (
          <p className="muted lab-meta">
            {result.error
              ? `Last attempt failed: ${result.error}`
              : result.skipped
                ? `Nothing sent: ${result.skipped.replace('-', ' ')}.`
                : `Sent ${result.sent}; ${result.remaining} still waiting.`}
          </p>
        )}
        <div className="actions">
          <button type="button" className="link" onClick={() => void sendNow()} disabled={!config.configured || waiting === 0}>
            Send now
          </button>
          <button
            type="button"
            className="link"
            onClick={() => void clearQueue().then(refresh)}
            disabled={waiting === 0}
          >
            Discard what is waiting
          </button>
        </div>
      </section>

      <section aria-labelledby="h-source">
        <h2 id="h-source">Source</h2>
        <p className="hint">
          Aletheia is built on the Swiss Ephemeris, which is under the AGPL: anyone this app is served to may have its
          source. This is the exact commit this build came from.
        </p>
        <div className="actions">
          <a className="link" href="source/SOURCE.md">
            Source for this build
          </a>
        </div>
      </section>

      <section aria-labelledby="h-delete">
        <h2 id="h-delete">Delete my data</h2>
        <p className="hint">
          This sends a request with your install ID ({installId().slice(0, 8)}…) and turns sharing off. Removing the rows
          from the Sheet is then Nilesh’s to do by hand — the app cannot reach into the Sheet to delete anything, and
          saying otherwise would be a promise it could not keep.
        </p>
        {deleted ? (
          <p className="muted lab-meta">Request sent. Sharing is now off.</p>
        ) : confirming ? (
          <div className="actions">
            <button type="button" className="link" onClick={() => setConfirming(false)}>
              Cancel
            </button>
            <button type="button" className="link" onClick={() => void remove()}>
              Send the request
            </button>
          </div>
        ) : (
          <div className="actions">
            <button type="button" className="link" onClick={() => setConfirming(true)}>
              Delete my data
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
