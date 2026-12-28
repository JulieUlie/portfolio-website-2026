// Lab 01 · Test robot: the automated UI test drives the simulated Prokomm handheld. With no bug it
// passes all 10 steps and the stock in the database drops by 3; each injected bug makes it fail
// in the right place, with an expected/actual report.
import { test, expect, ready } from '../support/fixtures';

// reduced motion: the demo does not start by itself when it scrolls into view, so each test starts it
test.use({ reducedMotion: 'reduce' });
test.setTimeout(60_000);

test.beforeEach(async ({ page }) => {
  await page.goto('/lab/testrobot');
  await ready(page);
});

const run = async (page: import('@playwright/test').Page, bug: string) => {
  await page.locator('#rb-bug').selectOption(bug);
  await page.locator('#rb-run').click();
  await expect(page.locator('#rb-run')).toBeDisabled();
  await expect(page.locator('#rb-run')).toBeEnabled({ timeout: 30_000 });
};

test('without a bug the test passes all 10 steps and books 3 out of stock', async ({ page }) => {
  await expect(page.locator('#rb-state')).toHaveText('Klaar om te starten');
  await expect(page.locator('#rb-dbv')).toHaveText('24');
  await run(page, 'none');
  await expect(page.locator('#rb-state')).toHaveText('Geslaagd');
  await expect(page.locator('#rb-n')).toHaveText('10');
  await expect(page.locator('#rb-fails')).toHaveText('0');
  await expect(page.locator('#rb-steps li.is-pass')).toHaveCount(10);
  await expect(page.locator('#rb-report')).toBeHidden();
  await expect(page.locator('#rb-dbv')).toHaveText('21');
  await expect(page.locator('#rb-run-l')).toHaveText('Opnieuw uitvoeren');
});

test('a wrong screen title fails the title check and skips the rest', async ({ page }) => {
  await run(page, 'title');
  await expect(page.locator('#rb-state')).toHaveText('Gefaald');
  await expect(page.locator('#rb-fails')).toHaveText('1');
  await expect(page.locator('#rb-report')).toBeVisible();
  await expect(page.locator('#rb-exp')).toContainText('Artikel scannen');
  await expect(page.locator('#rb-act')).toContainText('Produkt scannen');
  expect(Number(await page.locator('#rb-skips').textContent())).toBeGreaterThan(0);
  // nothing was booked
  await expect(page.locator('#rb-dbv')).toHaveText('24');
});

test('stock booked wrongly is caught by the database check at the end', async ({ page }) => {
  await run(page, 'stock');
  await expect(page.locator('#rb-state')).toHaveText('Gefaald');
  await expect(page.locator('#rb-steps li.is-fail')).toHaveCount(1);
  await expect(page.locator('#rb-steps li').last()).toHaveClass(/is-fail/);
  await expect(page.locator('#rb-exp')).toContainText('21');
  await expect(page.locator('#rb-act')).not.toContainText('21');
});

test('a slow server still passes, because the test waits for the result', async ({ page }) => {
  await run(page, 'slow');
  await expect(page.locator('#rb-state')).toHaveText('Geslaagd');
  await expect(page.locator('#rb-n')).toHaveText('10');
});

test('a server that never answers fails on the wait, not by hanging', async ({ page }) => {
  await run(page, 'hang');
  await expect(page.locator('#rb-state')).toHaveText('Gefaald');
  await expect(page.locator('#rb-report')).toBeVisible();
});

test('by hand: scanning the labels and confirming books the pick @manual', async ({ page }) => {
  await page.locator('#lb-loc').click();
  await expect(page.locator('#hh-title')).toHaveText('Artikel scannen');
  await page.locator('#lb-art').click();
  await expect(page.locator('#hh-title')).toHaveText('Menge & Trolley');
  await page.locator('#hh-in').fill('3');
  await page.locator('#lb-tr').click();
  await page.locator('#hh-ok').click();
  await expect(page.locator('#hh-title')).toHaveText('Gebucht', { timeout: 10_000 });
  await expect(page.locator('#rb-dbv')).toHaveText('21');
});
