// Every page fits the most used phones, tablets and desktop screens (see formats.ts): no sideways
// scrolling, nothing cut off at the edges, and on touch screens tap targets of at least 24 px.
// Checked in both languages, with the mobile menu open on narrow screens, and with a Lab demo run.
import { test, expect } from '@playwright/test';
import { FORMATS, expectFits, watchErrors } from './formats';

const ready = (page: import('@playwright/test').Page) => page.waitForFunction(() => (window as any).JT_READY === true);

for (const f of FORMATS) {
  test.describe(f.name, () => {
    test.use({ ...f.use, reducedMotion: 'reduce' });

    test('the home page, the 404 page and the Lab pages fit the screen, in Dutch and English', async ({ page }) => {
      test.setTimeout(90_000);
      const errors = watchErrors(page);
      await page.goto('/');
      await ready(page);
      await expectFits(page, f.touch, 'home (nl)');

      const menu = page.locator('#menu-btn');
      if (await menu.isVisible()) {
        await menu.click();
        await expect(menu).toHaveAttribute('aria-expanded', 'true');
        await page.evaluate(() => scrollTo(0, 0));
        await expectFits(page, f.touch, 'home, menu open');
        await page.keyboard.press('Escape');
      }

      await page.locator('#lang-btn').click();
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
      await expectFits(page, f.touch, 'home (en)');
      await page.locator('#lang-btn').click();

      await page.goto('/bestaat-niet');
      await expectFits(page, f.touch, '404');

      await page.goto('/lab/testrobot');
      await ready(page);
      await page.locator('#rb-run').click();
      await expect(page.locator('#rb-run')).toBeEnabled({ timeout: 30_000 });
      await expectFits(page, f.touch, 'test robot, after a run');

      await page.goto('/lab/testsoorten');
      await ready(page);
      await page.locator('#un-run').click();
      await page.locator('#mt-run').click();
      await expectFits(page, f.touch, 'test types');

      await page.goto('/lab/sql');
      await ready(page);
      await expect(page.locator('#sq-state')).toHaveText('Alle regels groen', { timeout: 30_000 });
      await expectFits(page, f.touch, 'SQL lab');
      expect(errors).toEqual([]);
    });
  });
}
