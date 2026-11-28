/**
 * Vedhashala on a phone: the live sky, the walk through real events, the two doors and a
 * time scrub. The clock is frozen so every screenshot and every time on screen is
 * reproducible on any machine.
 */
import { fileURLToPath } from 'node:url';
import { expect, test, type Page } from '@playwright/test';

const screenshotDir = fileURLToPath(new URL('../../../docs/screenshots/', import.meta.url));
const FROZEN = new Date('2026-10-02T21:07:42+05:30');

/** The engine worker has to fetch its WebAssembly and data files before the sky can draw. */
async function waitForSky(page: Page) {
  await expect(page.locator('.sky-svg .graha').first()).toBeVisible({ timeout: 60_000 });
}

/** The feed precomputes its events in the worker; travelling before it is ready does nothing. */
async function waitForFeed(page: Page) {
  await expect(page.locator('main.vedhashala')).not.toHaveAttribute('data-forward', '0', { timeout: 120_000 });
}

test('Now shows the live sky and the pañcāṅga running under it', async ({ page }, testInfo) => {
  await page.clock.install({ time: FROZEN });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');

  await expect(page.getByRole('heading', { name: 'Aletheia' })).toBeVisible();
  await expect(page.getByRole('timer')).toHaveText('21:07:42');

  await waitForSky(page);
  // Nine grahas, and the Moon drawn with a phase rather than as a plain point.
  await expect(page.locator('.sky-svg .graha')).toHaveCount(9);
  await expect(page.locator('.sky-svg .moon-lit')).toHaveCount(1);
  // The 27 divisions of the ring, and the junction stars plotted on it.
  await expect(page.locator('.sky-svg .nak-boundary')).toHaveCount(27);
  // 28 stars for 27 divisions: Abhijit, which muhūrta uses, has a junction star of its own.
  await expect(page.locator('.sky-svg .yogatara')).toHaveCount(28, { timeout: 60_000 });
  // Which star belongs to which nakṣatra is still open, and the screen says so.
  await expect(page.locator('.sky-note')).toContainText('source to verify');

  // The five limbs, each with the instant it ends.
  await expect(page.locator('.panchang .limb')).toHaveCount(5, { timeout: 60_000 });
  const ends = await page.locator('.panchang .limb-end').allInnerTexts();
  expect(ends.length).toBe(5);
  for (const text of ends) expect(text, text).toMatch(/ends \d{2}:\d{2}:\d{2}/);

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBe(0);

  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `${screenshotDir}vedhashala-now-${testInfo.project.name}.png` });
});

test('swiping up travels to real events, and the doors open either side', async ({ page }, testInfo) => {
  await page.clock.install({ time: FROZEN });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  await waitForSky(page);
  await waitForFeed(page);

  const main = page.locator('main.vedhashala');
  const box = (await main.boundingBox())!;
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;

  /** A swipe: press, move well past the threshold, release. */
  const swipe = async (dx: number, dy: number) => {
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    await page.mouse.move(cx + dx / 2, cy + dy / 2);
    await page.mouse.move(cx + dx, cy + dy);
    await page.mouse.up();
  };

  for (let i = 0; i < 3; i++) {
    await swipe(0, -140);
    await expect(page.locator('.card-title')).toBeVisible({ timeout: 60_000 });
    await expect(page.locator('.feed-position')).toContainText(`+${i + 1}`);
  }

  // Every card states its exact local time to the second, and names what happens.
  await expect(page.locator('.card-when time')).toHaveText(/^\d{2}:\d{2}:\d{2}$/);
  await expect(page.locator('.card-title')).not.toHaveText('');
  await page.screenshot({ path: `${screenshotDir}vedhashala-card-${testInfo.project.name}.png` });

  // The rarity line is measured, not asserted: it arrives once the worker has searched.
  await expect(page.locator('.card-rarity')).not.toHaveText(/measuring/, { timeout: 90_000 });
  await expect(page.locator('.card-rarity')).toHaveText(/every|last|next in|none in the/);

  // Swipe left for the Mantra door.
  await swipe(-120, 0);
  await expect(page.locator('.door-mantra')).toBeVisible();
  await expect(page.locator('.door-title')).toContainText('Mantra');
  await page.screenshot({ path: `${screenshotDir}vedhashala-mantra-${testInfo.project.name}.png` });

  // Swipe right for the Yantra door, from the same card.
  await swipe(120, 0);
  await expect(page.locator('.door-yantra')).toBeVisible();
  await expect(page.locator('.door-title')).toContainText('Yantra');
  await expect(page.locator('.yantra-figure svg')).toBeVisible();
  await page.screenshot({ path: `${screenshotDir}vedhashala-yantra-${testInfo.project.name}.png` });

  // Closing the door, then swiping down, comes back toward Now.
  await swipe(120, 0);
  for (let i = 0; i < 3; i++) await swipe(0, 140);
  await expect(page.locator('.feed-position')).toContainText('Now');
});

test('pressing and holding the sky scrubs time; the ring still opens Truth', async ({ page }, testInfo) => {
  await page.clock.install({ time: FROZEN });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  await waitForSky(page);

  const main = page.locator('main.vedhashala');
  const box = (await main.boundingBox())!;
  // Below the dial, so the hold is on the sky and not on the ring; and far enough left that
  // the drag stays inside the phone's viewport.
  const x = box.x + 32;
  const y = box.y + box.height - 24;

  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.clock.runFor(600); // past the hold
  await expect(main).toHaveClass(/scrubbing/);
  await page.mouse.move(x + 192, y); // eight hours on
  await expect(page.getByRole('timer')).not.toHaveText('21:07:42');
  await page.screenshot({ path: `${screenshotDir}vedhashala-scrub-${testInfo.project.name}.png` });
  await page.mouse.up();

  // Releasing returns to now, which has itself moved on by the seconds the test took.
  await expect(main).not.toHaveClass(/scrubbing/);
  await expect(page.getByRole('timer')).toHaveText(/^21:07:\d\d$/);

  // The ring keeps its own long press.
  const dial = page.getByRole('button', { name: /Truth/ });
  const ring = (await dial.boundingBox())!;
  await page.mouse.move(ring.x + ring.width / 2, ring.y + ring.height / 2);
  await page.mouse.down();
  await page.clock.runFor(700);
  await page.mouse.up();
  await expect(page).toHaveURL(/#truth$/, { timeout: 30_000 });
});

test('a card whose rule the texts do carry shows the verse, its IAST and our translation', async ({ page }, testInfo) => {
  await page.clock.install({ time: FROZEN });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  await waitForSky(page);
  await waitForFeed(page);

  // Everything: the Moon crosses a pada every few hours, and the pada rule is in the texts.
  const dial = page.getByRole('button', { name: /Daily|Notable|Rare|Everything/ });
  while ((await dial.innerText()) !== 'Everything') await dial.click();
  await waitForFeed(page);

  const main = page.locator('main.vedhashala');
  const box = (await main.boundingBox())!;
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const swipe = async (dx: number, dy: number) => {
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    await page.mouse.move(cx + dx / 2, cy + dy / 2);
    await page.mouse.move(cx + dx, cy + dy);
    await page.mouse.up();
  };

  await swipe(0, -140);
  await expect(page.locator('.card-title')).toBeVisible({ timeout: 60_000 });
  await swipe(-120, 0);
  await expect(page.locator('.door-mantra')).toBeVisible();

  const verse = page.locator('.verse').first();
  await expect(verse).toBeVisible();
  // Devanāgarī or IAST from the e-text, our own English, and the chapter and verse.
  await expect(verse.locator('.verse-text')).not.toHaveText('');
  await expect(verse.locator('.verse-source')).toHaveText(/(BPHS|BJ|PD|SS) \d+\.\d+/);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `${screenshotDir}vedhashala-verse-${testInfo.project.name}.png` });
});
