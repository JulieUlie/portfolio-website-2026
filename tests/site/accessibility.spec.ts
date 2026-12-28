// Automated accessibility checks with axe-core (WCAG 2.2 A and AA rules) on every page,
// in both themes and both languages.
import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect, PAGES, ready } from '../support/fixtures';

const scan = async (page: Page) => {
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  return violations.map(v => `${v.id}: ${v.help} → ${v.nodes.slice(0, 3).map(n => n.target.join(' ')).join(' | ')}`);
};

test.describe('Accessibility', () => {
  for (const p of [...PAGES, { path: '/404' }]) {
    for (const theme of ['light', 'dark'] as const) {
      test(`${p.path} in the ${theme} theme has no detectable WCAG violations`, async ({ page }) => {
        // reduced motion: the drawn-in lines and the rig figure are shown finished, so axe sees the end state
        await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
        await page.goto(p.path);
        await ready(page);
        expect(await scan(page)).toEqual([]);
      });
    }
  }

  test('the English home page has no detectable WCAG violations', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await ready(page);
    await page.locator('#lang-btn').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    expect(await scan(page)).toEqual([]);
  });
});
