// No dead ends: every link, script, style sheet and image on every page resolves, and every text
// that switches language has an English version.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { test, expect, PAGES } from '../support/fixtures';

const site = (f: string) => readFileSync(fileURLToPath(new URL(`../../${f}`, import.meta.url)), 'utf8');

test.describe('Links', () => {
  test('every internal link and file on every page resolves', async ({ page, request }) => {
    const checked = new Map<string, number>();
    for (const p of [...PAGES.map(x => x.path), '/404']) {
      await page.goto(p);
      const urls = await page.evaluate(() => [
        ...[...document.querySelectorAll('a[href]')].map(a => (a as HTMLAnchorElement).href),
        ...[...document.querySelectorAll('[src]')].map(e => (e as HTMLImageElement).src),
        ...[...document.querySelectorAll('link[href]')].map(l => (l as HTMLLinkElement).href),
      ]);
      const here = new URL(page.url());
      for (const u of urls) {
        const url = new URL(u);
        if (url.origin !== here.origin) continue;
        const path = url.pathname + url.search;
        if (!checked.has(path)) checked.set(path, (await request.get(path)).status());
        expect(checked.get(path), `${path} (linked from ${p})`).toBeLessThan(400);
      }
      // in-page anchors point at an element that exists
      for (const hash of await page.evaluate(() => [...document.querySelectorAll('a[href^="#"]')].map(a => a.getAttribute('href')!).filter(h => h.length > 1))) {
        await expect(page.locator(hash), `${hash} on ${p}`).toHaveCount(1);
      }
    }
    expect(checked.size).toBeGreaterThan(20);
  });

  test('the outside links point where they should', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('link', { name: /LinkedIn/ })).toHaveAttribute('href', 'https://www.linkedin.com/in/julietous/');
    await expect(page.locator('a.sideproject__go')).toHaveAttribute('href', 'https://applytrack.julietous.workers.dev/');
  });
});

test.describe('Translations', () => {
  // English lives in main.js (shared) and in each page's own window.JT_EN (a Lab script, or inline on the 404 page)
  const english = (src: string) => {
    const start = src.search(/(const EN|window\.JT_EN) = \{/);
    if (start < 0) return [];
    return [...src.slice(start, src.indexOf('};', start)).matchAll(/'([\w.-]+)':/g)].map(m => m[1]);
  };
  const shared = english(site('js/main.js'));

  for (const f of ['index.html', 'lab/testrobot.html', 'lab/testsoorten.html', 'lab/sql.html', '404.html']) {
    test(`every translatable text in ${f} has an English version`, () => {
      const html = site(f);
      const own = [...html.matchAll(/<script[^>]*src="[./]*(js\/lab-[\w-]+\.js)"/g)].flatMap(m => english(site(m[1])));
      const EN = new Set([...shared, ...own, ...english(html)]);
      const keys = [
        ...[...html.matchAll(/data-i18n="([^"]+)"/g)].map(m => m[1]),
        ...[...html.matchAll(/data-i18n-attr="([^"]+)"/g)].flatMap(m => m[1].split(';').map(p => p.split(':')[1])),
      ];
      expect(keys.length).toBeGreaterThan(5);
      expect(keys.filter(k => !EN.has(k))).toEqual([]);
    });
  }
});
