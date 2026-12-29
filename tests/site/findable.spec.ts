// Search engines and link previews: canonical URL, Open Graph, JSON-LD, sitemap and robots.txt.
import { test, expect, PAGES } from '../support/fixtures';

const LIVE = 'https://jt.julietous.workers.dev';

test.describe('Findable', () => {
  for (const p of PAGES) {
    test(`${p.path} has a description, a canonical URL on the live domain and a share image`, async ({ page, request }) => {
      await page.goto(p.path);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{50,}/);
      const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
      expect(canonical).toBe(LIVE + (p.path === '/' ? '/' : p.path));
      const og = await page.locator('meta[property="og:image"]').getAttribute('content');
      expect(og).toMatch(new RegExp(`^${LIVE}/assets/og-\\d{8}[a-z]?\\.jpg$`));
      // every page shares the same 1200x630 banner, also as a large Twitter/X card
      await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute('content', '1200');
      await expect(page.locator('meta[property="og:image:height"]')).toHaveAttribute('content', '630');
      await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
      await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute('content', og!);
      // the share image exists in this build (asked for on the server under test, not the live one)
      expect((await request.get(new URL(og!).pathname)).status()).toBe(200);
    });
  }

  test('the home page describes Julie as a Person in JSON-LD', async ({ page }) => {
    await page.goto('/');
    const raw = await page.locator('script[type="application/ld+json"]').first().textContent();
    const data = JSON.parse(raw!);
    const person = [data, ...(data['@graph'] ?? [])].find(x => x['@type'] === 'Person');
    expect(person).toBeTruthy();
    expect(person.name).toBe('Julie Toussaint');
    expect(person.url).toBe(LIVE + '/');
  });

  test('every address in the sitemap is a page that answers 200', async ({ request }) => {
    const xml = await (await request.get('/sitemap.xml')).text();
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
    expect(locs.map(l => new URL(l).pathname).sort()).toEqual(PAGES.map(p => p.path).sort());
    for (const loc of locs) expect((await request.get(new URL(loc).pathname)).status(), loc).toBe(200);
  });

  test('robots.txt allows everything and points to the sitemap', async ({ request }) => {
    const txt = await (await request.get('/robots.txt')).text();
    expect(txt).toContain('Allow: /');
    expect(txt).toContain(`Sitemap: ${LIVE}/sitemap.xml`);
  });
});

test('every page has a PNG icon for the iPhone home screen', async ({ page, request }) => {
  for (const p of PAGES) {
    await page.goto(p.path);
    const icon = new URL((await page.locator('link[rel="apple-touch-icon"]').getAttribute('href'))!, page.url());
    const res = await request.get(icon.pathname);
    expect(res.status(), p.path).toBe(200);
    expect(res.headers()['content-type'], p.path).toContain('image/png');
  }
});
