/**
 * Sharing, end to end in a real browser: the consent screen, the queue, and the promise the
 * whole design rests on — that nothing is written for sending before someone says yes.
 *
 * The endpoint is stubbed by intercepting the request, so these tests prove what leaves the
 * device and in what shape without needing a live Apps Script.
 */
import { fileURLToPath } from 'node:url';
import { expect, test, type Page } from '@playwright/test';

const screenshotDir = fileURLToPath(new URL('../../../docs/screenshots/', import.meta.url));

// These tests are about the question itself, so they start before it has been answered.
test.use({ storageState: { cookies: [], origins: [] } });

/** How many rows are sitting in the outbox, read straight from IndexedDB. */
async function outboxCount(page: Page): Promise<number> {
  return page.evaluate(
    () =>
      new Promise<number>((resolve, reject) => {
        const open = indexedDB.open('aletheia');
        open.onsuccess = () => {
          const db = open.result;
          if (!db.objectStoreNames.contains('outbox')) {
            db.close();
            resolve(0);
            return;
          }
          const req = db.transaction('outbox', 'readonly').objectStore('outbox').count();
          req.onsuccess = () => {
            db.close();
            resolve(req.result);
          };
          req.onerror = () => reject(req.error);
        };
        open.onerror = () => reject(open.error);
      }),
  );
}

test('the consent screen comes first, and saying no writes nothing', async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');

  await expect(page.getByRole('heading', { name: 'Before you start' })).toBeVisible();
  // The sky is not behind it: the question is answered before the app is used at all.
  await expect(page.locator('main.vedhashala')).toHaveCount(0);
  await expect(page.getByText('Your location')).toBeVisible();
  await page.screenshot({ path: `${screenshotDir}consent-${testInfo.project.name}.png`, fullPage: true });

  expect(await outboxCount(page)).toBe(0);

  await page.getByRole('button', { name: 'No, keep it on my device' }).click();
  await expect(page.getByRole('heading', { name: 'Aletheia' })).toBeVisible();

  // Use the app: swipe, open screens. None of it may be recorded.
  const main = page.locator('main.vedhashala');
  const box = (await main.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2 - 140);
  await page.mouse.up();
  await page.getByRole('button', { name: 'Your data' }).click();
  await expect(page.getByRole('heading', { name: 'Your data' })).toBeVisible();

  expect(await outboxCount(page)).toBe(0);
  await expect(page.locator('.row', { hasText: 'Nothing leaves this device' })).toBeVisible();
});

test('saying yes queues rows, and the switch turns it off again', async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');

  await page.getByRole('textbox', { name: 'Your name' }).fill('Nilesh');
  await page.getByRole('button', { name: 'Yes, share it' }).click();
  await expect(page.getByRole('heading', { name: 'Aletheia' })).toBeVisible();

  // The install row, plus the session and screen rows that follow.
  await expect.poll(() => outboxCount(page)).toBeGreaterThan(0);

  await page.getByRole('button', { name: 'Your data' }).click();
  await expect(page.locator('.row', { hasText: 'queued for Nilesh' })).toBeVisible();
  await expect(page.locator('.lab-meta').first()).toContainText('queued on this device');
  await page.screenshot({ path: `${screenshotDir}your-data-${testInfo.project.name}.png`, fullPage: true });

  // Turning it off stops anything further being written.
  await page.getByRole('button', { name: /Turn off/ }).click();
  await expect(page.locator('.row', { hasText: 'Nothing leaves this device' })).toBeVisible();
  const afterOff = await outboxCount(page);
  await page.getByRole('button', { name: 'Now', exact: true }).click();
  await page.getByRole('button', { name: 'Lab' }).click();
  await expect(page.getByRole('heading', { name: 'Prayogashala' })).toBeVisible();
  expect(await outboxCount(page)).toBe(afterOff);
});

test('the developer screen sends a sample batch, as text/plain with the token', async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });

  let seen: { contentType: string | undefined; body: string } | null = null;
  await page.route((url) => url.hostname === 'script.google.com', async (route) => {
    seen = { contentType: route.request().headers()['content-type'], body: route.request().postData() ?? '' };
    await route.fulfill({ status: 200, body: '{"status":200}' });
  });

  await page.goto('./#dev');
  await expect(page.getByRole('heading', { name: 'Developer' })).toBeVisible();
  // It is reachable without answering the consent question, which nothing else is.
  await expect(page.locator('.row', { hasText: 'Consent' }).locator('.value')).toHaveText('unasked');

  const endpoint = await page.locator('.dev-endpoint').innerText();
  await page.getByRole('button', { name: 'Send a sample batch' }).click();
  await expect(page.locator('.dev-result')).toBeVisible();
  await page.screenshot({ path: `${screenshotDir}dev-sample-${testInfo.project.name}.png`, fullPage: true });

  if (endpoint === 'not configured') {
    // A build with no endpoint must say so rather than pretend it sent anything.
    await expect(page.locator('.dev-result')).toContainText('not configured');
    expect(seen).toBeNull();
    return;
  }

  // A configured build posts the three rows, as text/plain so no CORS preflight is needed.
  await expect.poll(() => seen !== null).toBe(true);
  const sent = seen as unknown as { contentType: string; body: string };
  expect(sent.contentType).toContain('text/plain');
  const parsed = JSON.parse(sent.body) as { token: string; rows: Array<{ tab: string }> };
  expect(parsed.token.length).toBeGreaterThan(0);
  expect(parsed.rows.map((r) => r.tab).sort()).toEqual(['charts', 'events', 'installs']);
});
