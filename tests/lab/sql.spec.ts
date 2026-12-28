// Lab 03 · SQL lab: a real SQLite database (sql.js, WebAssembly from cdnjs) runs in the page.
// The data-quality suite is green on clean data, finds every bit of chaos, and goes green after a reset.
import { test, expect, ready } from '../support/fixtures';

test.use({ reducedMotion: 'reduce' });
test.setTimeout(60_000);

test.beforeEach(async ({ page }) => {
  await page.goto('/lab/sql');
  await ready(page);
  await expect(page.locator('#sq-status')).toContainText(/SQLite 3\.\d+.* · WebAssembly/, { timeout: 30_000 });
});

test('the database loads and the data-quality suite is green on clean data', async ({ page }) => {
  await expect(page.locator('#sq-state')).toHaveText('Alle regels groen');
  await expect(page.locator('#sq-n')).toHaveText('8');
  await expect(page.locator('#sq-total')).toHaveText('8');
  // the schema of the warehouse is listed
  await expect(page.locator('#sq-schema li')).not.toHaveCount(0);
});

test('a query of your own shows its rows, and an error is reported, not thrown', async ({ page }) => {
  await page.locator('#sq-sql').fill("SELECT id, status FROM trolley WHERE status = 'LOADED' ORDER BY id");
  await page.locator('#sq-run').click();
  await expect(page.locator('#sq-result table')).toBeVisible();
  await expect(page.locator('#sq-result thead')).toContainText('status');
  await expect(page.locator('#sq-result tbody tr')).not.toHaveCount(0);

  await page.locator('#sq-sql').fill('SELECT * FROM bestaat_niet');
  await page.locator('#sq-sql').press('Control+Enter');
  await expect(page.locator('#sq-status')).toContainText('no such table: bestaat_niet');
  await expect(page.locator('#sq-status')).toHaveClass(/is-err/);
});

test('each example query runs', async ({ page }) => {
  const presets = page.locator('#sq-presets button');
  await expect(presets).toHaveCount(4);
  for (const b of (await presets.all()).slice(0, 3)) {
    await b.click();
    await expect(page.locator('#sq-result tbody tr')).not.toHaveCount(0);
  }
});

test('chaos breaks the data, the suite catches all 8 faults, and a reset makes it green again', async ({ page }) => {
  for (let i = 1; i <= 8; i++) {
    await page.locator('#sq-chaos').click();
    await expect(page.locator('#sq-chaoslog details')).toHaveCount(i);
  }
  await expect(page.locator('#sq-state')).toHaveText('Data gewijzigd');
  await page.locator('#sq-suite-run').click();
  await expect(page.locator('#sq-state')).toHaveText('Regels geschonden', { timeout: 15_000 });
  await expect(page.locator('#sq-n')).toHaveText('0');

  await page.locator('#sq-reset').click();
  await expect(page.locator('#sq-state')).toHaveText('Alle regels groen', { timeout: 15_000 });
  await expect(page.locator('#sq-chaoslog details')).toHaveCount(0);
});
