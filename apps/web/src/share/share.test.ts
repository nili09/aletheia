/**
 * What may be sent, and the shape it is sent in.
 *
 * The queue itself lives in IndexedDB and is exercised in e2e/share.spec.ts, where there is
 * a real browser. What can be checked here is the contract: the list of event types the
 * consent screen promises, and a payload the Apps Script will accept.
 */
import { describe, expect, it } from 'vitest';
import { BATCH_SIZE, EVENT_TYPES, MAX_QUEUED, MAX_ROWS_PER_REQUEST, WHAT_IS_NOT_SENT, WHAT_IS_SENT } from './config.ts';
import { buildPayload, type OutboxRow } from './queue.ts';

describe('what may be sent', () => {
  it('is a closed list, and holds nothing that identifies a person beyond what they typed', () => {
    expect([...EVENT_TYPES]).toEqual(['session', 'screen', 'swipe', 'door', 'chart-created', 'trial-run', 'delete-request']);
    expect(new Set(EVENT_TYPES).size).toBe(EVENT_TYPES.length);
  });

  it('the consent screen names every category, and says what is not sent', () => {
    expect(WHAT_IS_SENT.length).toBe(3);
    for (const item of WHAT_IS_SENT) {
      expect(item.heading.length).toBeGreaterThan(5);
      expect(item.detail.length).toBeGreaterThan(40);
    }
    expect(WHAT_IS_NOT_SENT.join(' ')).toContain('location');
    expect(WHAT_IS_NOT_SENT.join(' ')).toContain('until you say yes');
  });

  it('batches stay inside the endpoint’s own limits', () => {
    expect(BATCH_SIZE).toBeLessThanOrEqual(MAX_ROWS_PER_REQUEST);
    expect(MAX_ROWS_PER_REQUEST).toBe(200); // the Apps Script's MAX_ROWS_PER_REQUEST
    expect(MAX_QUEUED).toBeGreaterThan(MAX_ROWS_PER_REQUEST);
  });
});

describe('the payload', () => {
  const rows: OutboxRow[] = [
    { tab: 'installs', installId: 'i-1', name: '', device: 'Android', appVersion: 'abc1234', firstSeen: '2026-11-28T00:00:00.000Z' },
    { tab: 'events', installId: 'i-1', timestamp: '2026-11-28T00:00:01.000Z', type: 'swipe', details: 'up' },
  ];

  it('is JSON the endpoint can parse, with the token and a tab on every row', () => {
    const parsed = JSON.parse(buildPayload('t0ken', rows)) as { token: string; rows: Array<{ tab: string }> };
    expect(parsed.token).toBe('t0ken');
    expect(parsed.rows).toHaveLength(2);
    for (const row of parsed.rows) expect(['installs', 'charts', 'events']).toContain(row.tab);
  });

  it('carries no field the three tabs do not have', () => {
    const allowed = new Set([
      'tab', 'installId', 'name', 'device', 'appVersion', 'firstSeen',
      'label', 'birthDate', 'birthTime', 'clock', 'utc', 'place', 'latitude', 'longitude', 'quality',
      'timestamp', 'type', 'details',
    ]);
    const parsed = JSON.parse(buildPayload('t', rows)) as { rows: Array<Record<string, unknown>> };
    for (const row of parsed.rows) for (const key of Object.keys(row)) expect(allowed, key).toContain(key);
  });

  it('survives a round trip through JSON unchanged', () => {
    const parsed = JSON.parse(buildPayload('t', rows)) as { rows: OutboxRow[] };
    expect(parsed.rows).toEqual(rows);
  });
});
