/**
 * Tap the date to go to any moment. The field is the platform's own date-and-time control,
 * so the phone's picker does the work and nothing has to be reimplemented.
 *
 * Outside 1800–2400 the ephemeris is at reduced precision, which the app must say rather
 * than quietly deliver; the field is bounded to that range and says why.
 */
import { useState } from 'react';

/** Full precision runs 1800–2400 (packages/engine/src/precision.ts). */
const MIN = '1800-01-01T00:00';
const MAX = '2400-01-01T00:00';

/** A Date as the value a datetime-local field wants, in local time. */
function fieldValue(ms: number): string {
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function DateJump({ value, onJump, onClose }: { value: number; onJump: (ms: number) => void; onClose: () => void }) {
  const [text, setText] = useState(() => fieldValue(value));
  const parsed = new Date(text);
  const valid = !Number.isNaN(parsed.getTime());

  return (
    <div className="sheet" role="dialog" aria-label="Go to a moment">
      <div className="sheet-body">
        <label className="sheet-label" htmlFor="jump-when">
          Go to
        </label>
        <input
          id="jump-when"
          className="text"
          type="datetime-local"
          value={text}
          min={MIN}
          max={MAX}
          step={1}
          onChange={(e) => setText(e.target.value)}
        />
        <p className="hint">Local time. The sky is at full precision between 1800 and 2400.</p>
        <div className="actions">
          <button type="button" className="link" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="link" disabled={!valid} onClick={() => valid && onJump(parsed.getTime())}>
            Go
          </button>
        </div>
      </div>
    </div>
  );
}
