// Every page loads cleanly, with its own title and heading, working images and the URL handling of production.
import { test, expect, PAGES, ready } from '../support/fixtures';

test.describe('Pages', () => {
  for (const p of PAGES) {
    test(`${p.path} loads with its title, one h1 and every image @mobile`, async ({ page }) => {
      const res = await page.goto(p.path);
      expect(res?.status()).toBe(200);
      await ready(page);
      await expect(page).toHaveTitle(p.title);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(p.h1);
      await expect(page.locator('html')).toHaveAttribute('lang', 'nl');

      // every <img> on the page has loaded (lazy ones are scrolled into view first) and has an alt text
      for (const img of await page.locator('img').all()) {
        await img.scrollIntoViewIfNeeded();
        await expect(img).toHaveAttribute('alt');
        await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0), { message: await img.getAttribute('src') ?? '' }).toBe(true);
      }
    });
  }

  test('the Lab pages are reachable from the home page', async ({ page }) => {
    await page.goto('/');
    const cards = page.locator('#lab a.labcard');
    await expect(cards).toHaveCount(3);
    for (const [i, h1] of ['Testrobot', 'Testsoorten', 'SQL-lab'].entries()) {
      await page.goto('/');
      await page.locator('#lab a.labcard').nth(i).click();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(h1);
      // the clean URL, as in the sitemap
      expect(new URL(page.url()).pathname).toBe(['/lab/testrobot', '/lab/testsoorten', '/lab/sql'][i]);
    }
  });

  test('the Lab pages link to each other in order and back to the home page', async ({ page }) => {
    await page.goto('/lab/testrobot');
    await page.locator('a.pager__next').click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Testsoorten');
    await page.goto('/lab/sql');
    await page.locator('a.pager__next').click();
    await expect(page).toHaveURL(/\/(index\.html)?#lab$/);
    await expect(page.locator('#lab')).toBeInViewport();
  });

  test('an unknown address shows the 404 page with status 404, styled like a failed test', async ({ page }) => {
    const res = await page.goto('/bestaat-niet');
    expect(res?.status()).toBe(404);
    await expect(page).toHaveTitle(/^404 · Pagina niet gevonden/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('404');
    // the 404 page uses absolute paths, so it also works from a nested address
    const deep = await page.goto('/lab/nergens/ook-niet');
    expect(deep?.status()).toBe(404);
    await ready(page);
    await page.getByRole('link', { name: /lab/i }).last().click();
    await expect(page.locator('#lab')).toBeInViewport();
  });

  test('old .html addresses redirect to the clean URL', async ({ page }) => {
    await page.goto('/lab/sql.html');
    expect(new URL(page.url()).pathname).toBe('/lab/sql');
    await page.goto('/index.html');
    expect(new URL(page.url()).pathname).toBe('/');
  });

  test('the test harness itself is not published', async ({ request }) => {
    for (const path of ['/package.json', '/playwright.config.ts', '/tests/site/pages.spec.ts', '/node_modules/@playwright/test/package.json', '/.github/workflows/tests.yml']) {
      expect((await request.get(path)).status(), path).toBe(404);
    }
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('all content is still there and readable', async ({ page }) => {
      await page.goto('/');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Julie Toussaint');
      for (const id of ['profiel', 'werk', 'ervaring', 'vaardigheden', 'opleiding', 'lab', 'contact']) {
        const sec = page.locator(`#${id}`);
        await sec.scrollIntoViewIfNeeded();
        await expect(sec.getByRole('heading', { level: 2 })).toBeVisible();
        // nothing hidden behind a reveal animation that never runs
        expect(await sec.evaluate(el => [...el.querySelectorAll('*')].filter(c => getComputedStyle(c).opacity === '0' && (c as HTMLElement).innerText?.trim()).length)).toBe(0);
      }
      await expect(page.getByRole('link', { name: 'Julietous@outlook.com' })).toHaveAttribute('href', 'mailto:Julietous@outlook.com');
    });
  });
});
