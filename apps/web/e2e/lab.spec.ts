/**
 * Prayogashala on a phone: the hypothesis is locked before any number appears, the Atlas
 * runs, and every row carries its interval, its source and its geometry.
 *
 * The run here is deliberately small — the point is the behaviour, not the precision. The
 * measured prevalences are still checked against what counting signs predicts.
 */
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';

const screenshotDir = fileURLToPath(new URL('../../../docs/screenshots/', import.meta.url));

test('a trial locks its hypothesis, runs, and reports intervals with their geometry', async ({ page }, testInfo) => {
  test.setTimeout(240_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');

  await page.getByRole('button', { name: 'Lab' }).click();
  await expect(page.getByRole('heading', { name: 'Prayogashala' })).toBeVisible();

  // No result is on screen, and none can be, before a hypothesis is written.
  await expect(page.locator('.row .value')).toHaveCount(0);
  const runButton = page.getByRole('button', { name: 'Lock and run' });
  await expect(runButton).toBeDisabled();

  await page.getByRole('textbox', { name: 'Hypothesis' }).fill(
    'Maṅgala doṣa from the lagna alone will occur in about half of charts, because six houses of twelve qualify.',
  );
  await page.getByRole('combobox', { name: 'Charts to test' }).selectOption('10000');
  await expect(runButton).toBeEnabled();
  await page.screenshot({ path: `${screenshotDir}lab-hypothesis-${testInfo.project.name}.png` });

  await runButton.click();

  // The hypothesis is shown as locked, with its timestamp and seed, while the run proceeds.
  await expect(page.locator('.locked-hypothesis')).toContainText('six houses of twelve');
  await expect(page.locator('.lab-meta').first()).toContainText('seed');

  // Progress, then results.
  await expect(page.getByRole('heading', { name: 'The Chance Atlas' })).toBeVisible({ timeout: 180_000 });
  await expect(page.locator('.provisional-notice')).toContainText('never appear in Vedhashala');

  const rows = page.locator('.rows .row');
  await expect(rows).toHaveCount(13);

  // Maṅgala doṣa from the lagna: six houses of twelve, so near a half.
  const manglik = page.locator('.row', { hasText: 'Maṅgala doṣa, from the lagna' }).first();
  const percent = Number((await manglik.locator('.value').innerText()).replace('%', ''));
  expect(percent).toBeGreaterThan(44);
  expect(percent).toBeLessThan(56);

  // Gajakesarī: four signs of twelve from the Moon, so near a third.
  const gaja = page.locator('.row', { hasText: 'Gajakesarī' }).first();
  const gajaPercent = Number((await gaja.locator('.value').innerText()).replace('%', ''));
  expect(gajaPercent).toBeGreaterThan(28);
  expect(gajaPercent).toBeLessThan(39);

  // Budhāditya is far commoner than two unrelated grahas sharing a sign (1 in 12).
  const budha = page.locator('.row', { hasText: 'Budhāditya' }).first();
  const budhaPercent = Number((await budha.locator('.value').innerText()).replace('%', ''));
  expect(budhaPercent).toBeGreaterThan(20);

  await page.screenshot({ path: `${screenshotDir}lab-atlas-${testInfo.project.name}.png`, fullPage: true });

  // Opening a row shows the reading used, where it is sourced, and why the number lands there.
  await manglik.locator('.row-main').click();
  const trace = page.locator('.row.selected .trace');
  await expect(trace).toContainText('1st, 2nd, 4th, 7th, 8th or 12th');
  await expect(trace).toContainText('No verse');
  await expect(trace).toContainText('Six houses of the twelve');
  await expect(trace).toContainText('Interval, corrected for the family');
  await trace.scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${screenshotDir}lab-row-${testInfo.project.name}.png` });

  // The multiple-comparisons warning sits under the table.
  await expect(page.locator('.hint').last()).toContainText('13 definitions');

  // Back to Now; nothing from the lab follows.
  await page.getByRole('button', { name: 'Now' }).click();
  await expect(page.getByRole('heading', { name: 'Aletheia' })).toBeVisible();
  await expect(page.locator('.provisional-notice')).toHaveCount(0);
});
