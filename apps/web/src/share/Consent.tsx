/**
 * The first-run consent screen, in plain words: what is sent, what is not, where it goes,
 * and that saying no costs nothing.
 *
 * It appears once. Nothing has been queued before it is answered, and answering no queues
 * nothing afterwards either.
 */
import { useState } from 'react';
import { shareConfig, WHAT_IS_NOT_SENT, WHAT_IS_SENT } from './config.ts';
import { recordInstall, setConsent, setShareName, startSharing } from './track.ts';

export default function Consent({ onAnswered }: { onAnswered: () => void }) {
  const [name, setName] = useState('');
  const configured = shareConfig().configured;

  const answer = async (said: 'yes' | 'no') => {
    setConsent(said);
    if (said === 'yes') {
      setShareName(name);
      await recordInstall().catch(() => undefined);
      startSharing();
    }
    onAnswered();
  };

  return (
    <main className="page consent-page">
      <h1 className="truth-title">Before you start</h1>

      <p className="consent-lede">
        Aletheia is a personal instrument, built by Nilesh for himself and a few friends. He would like to see how it is
        used, so he can make it better. That means some things from this device reaching a private Google Sheet that
        only he can open.
      </p>

      <section aria-labelledby="h-sent">
        <h2 id="h-sent">What would be sent</h2>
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
      </section>

      <section aria-labelledby="h-not-sent">
        <h2 id="h-not-sent">What would not</h2>
        <ul className="consent-list">
          {WHAT_IS_NOT_SENT.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="h-name">
        <h2 id="h-name">Your name, if you like</h2>
        <p className="hint">Only so Nilesh knows whose rows are whose. Leave it empty and the device stays anonymous.</p>
        <input
          className="text wide"
          type="text"
          value={name}
          maxLength={80}
          placeholder="Optional"
          onChange={(e) => setName(e.target.value)}
          aria-label="Your name"
        />
      </section>

      <p className="hint">
        You can change your mind at any time, under Your data. Everything in Aletheia works exactly the same either way.
        {!configured && ' This build has no endpoint set, so nothing can be sent from it whatever you choose.'}
      </p>

      <div className="actions">
        <button type="button" className="link" onClick={() => void answer('no')}>
          No, keep it on my device
        </button>
        <button type="button" className="link" onClick={() => void answer('yes')}>
          Yes, share it
        </button>
      </div>
    </main>
  );
}
