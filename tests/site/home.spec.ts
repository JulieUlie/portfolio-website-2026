// The home page's own behaviour: language, theme, keyboard shortcuts, the test-rig figure, copying the
// e-mail address, the skip link, the mobile menu and the print layout.
import { test, expect, ready } from '../support/fixtures';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await ready(page);
});

test.describe('Language', () => {
  test('switches to English and back, and remembers the choice @mobile', async ({ page }) => {
    const nav = page.locator('#nav');
    await expect(nav.locator('a').first()).toHaveText('Profiel');
    await page.locator('#lang-btn').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(nav.locator('a').first()).toHaveText('Profile');
    await expect(page.locator('#lang-btn')).toHaveAttribute('aria-label', 'NL/EN, switch to Dutch');
    await expect(page.locator('#h-ervaring')).toHaveText('Experience');

    await page.reload();
    await ready(page);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(nav.locator('a').first()).toHaveText('Profile');

    await page.locator('#lang-btn').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'nl');
    await expect(nav.locator('a').first()).toHaveText('Profiel');
  });

  test('a choice that matches the browser language is not stored, so the page keeps following the browser', async ({ page }) => {
    await page.locator('#lang-btn').click();
    expect(await page.evaluate(() => localStorage.getItem('jt-lang'))).toBe('en');
    await page.locator('#lang-btn').click();
    expect(await page.evaluate(() => localStorage.getItem('jt-lang'))).toBeNull();
  });

  test('the English choice carries over to the Lab pages', async ({ page }) => {
    await page.locator('#lang-btn').click();
    await page.goto('/lab/sql');
    await ready(page);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('#sq-run')).toContainText('Run query');
  });
});

test.describe('Theme', () => {
  test('switches between light and dark, updates the label and the browser bar colour, and is remembered @mobile', async ({ page }) => {
    const btn = page.locator('#theme-btn');
    const bg = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    const light = await bg();
    await expect(btn).toHaveAttribute('aria-label', 'Schakel naar donker thema');

    await btn.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(btn).toHaveAttribute('aria-label', 'Schakel naar licht thema');
    expect(await bg()).not.toBe(light);
    const bar = await page.locator('meta[name="theme-color"]').first().getAttribute('content');
    expect(bar).toBe('#141615');

    await page.reload();
    await ready(page);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });

  test('switching back to the system theme forgets the choice, so a later OS change is followed again', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    const btn = page.locator('#theme-btn');
    await btn.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await btn.click();
    await expect(page.locator('html')).not.toHaveAttribute('data-theme', /./);
    expect(await page.evaluate(() => localStorage.getItem('jt-theme'))).toBeNull();
    await page.emulateMedia({ colorScheme: 'dark' });
    await expect(btn).toHaveAttribute('aria-label', 'Schakel naar licht thema');
  });

  test('follows the system setting when nothing was chosen', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await expect(page.locator('#theme-btn')).toHaveAttribute('aria-label', 'Schakel naar licht thema');
    await page.emulateMedia({ colorScheme: 'light' });
    await expect(page.locator('#theme-btn')).toHaveAttribute('aria-label', 'Schakel naar donker thema');
  });
});

test.describe('Keyboard', () => {
  test('T switches the theme and L the language, but not with Ctrl held', async ({ page }) => {
    await page.keyboard.press('t');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.keyboard.press('l');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await page.keyboard.press('Control+l');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });

  test('the first Tab reaches the skip link, which jumps past the header to the content', async ({ page, browserName }) => {
    test.skip(browserName === 'webkit', 'Safari only tabs to links when the user turns that on (or with Option+Tab)');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Ga naar de inhoud' });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await page.keyboard.press('Enter');
    await expect(page.locator('#main')).toBeFocused();
  });
});

test.describe('Navigation', () => {
  test('every menu link scrolls to its section and marks it as active', async ({ page }) => {
    const links = page.locator('#nav a[href^="#"]');
    await expect(links).toHaveCount(7);
    for (const link of await links.all()) {
      const id = (await link.getAttribute('href'))!.slice(1);
      await link.click();
      await expect(page.locator(`#${id}`)).toBeInViewport();
      await expect(link).toHaveClass(/is-active/);
    }
  });

  test('the mobile menu opens, focuses its first link, closes with Escape and after choosing a link @mobile-only', async ({ page }) => {
    const btn = page.locator('#menu-btn');
    const nav = page.locator('#nav');
    await expect(nav.getByRole('link', { name: 'Ervaring' })).toBeHidden();

    await btn.click();
    await expect(btn).toHaveAttribute('aria-expanded', 'true');
    await expect(nav.getByRole('link').first()).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(btn).toHaveAttribute('aria-expanded', 'false');
    await expect(btn).toBeFocused();

    await btn.click();
    await nav.getByRole('link', { name: 'Ervaring' }).click();
    await expect(btn).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('#ervaring')).toBeInViewport();
  });
});

test.describe('Test-rig figure', () => {
  test('runs its five illustrative tests to green, and runs again on request', async ({ page }) => {
    const rig = page.locator('#rig');
    await expect(rig).toHaveClass(/is-done/, { timeout: 10_000 });
    await expect(page.locator('#rig-state')).toHaveText('Geslaagd');
    await expect(page.locator('#rig-n')).toHaveText('5');

    await page.locator('#rerun').click();
    await expect(rig).toHaveClass(/is-running/);
    await expect(rig).toHaveClass(/is-done/, { timeout: 10_000 });
    await expect(page.locator('#rig .log li.is-pass')).toHaveCount(5);
  });

  test.describe('with reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });
    test('shows the finished run straight away', async ({ page }) => {
      await expect(page.locator('#rig')).toHaveClass(/is-done/);
      await expect(page.locator('#rig-n')).toHaveText('5');
    });
  });
});

test.describe('Contact', () => {
  test('the copy button puts the e-mail address on the clipboard and says so', async ({ page, context, browserName }) => {
    test.skip(browserName !== 'chromium', 'clipboard permissions can only be granted in Chromium');
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    const btn = page.locator('#copy-btn');
    await btn.click();
    await expect(page.locator('#copy-label')).toHaveText('Gekopieerd');
    await expect(page.locator('#copy-status')).toHaveText('E-mailadres gekopieerd naar het klembord');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('Julietous@outlook.com');
    // and resets itself
    await expect(page.locator('#copy-label')).toHaveText('Kopieer', { timeout: 4_000 });
  });

  test('links that open a new tab say so and cannot reach back to this page', async ({ page }) => {
    const ext = page.locator('a[target="_blank"]');
    expect(await ext.count()).toBeGreaterThan(0);
    for (const a of await ext.all()) {
      await expect(a).toHaveAttribute('rel', /noopener/);
      await expect(a.locator('.sr-only')).toHaveText(/nieuw tabblad/);
    }
  });

  test('the footer shows the current year', async ({ page }) => {
    await expect(page.locator('#year')).toHaveText(String(new Date().getFullYear()));
  });
});

test('the print layout drops the header and buttons and shows every section', async ({ page }) => {
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('#topbar')).toBeHidden();
  await expect(page.locator('#copy-btn')).toBeHidden();
  await expect(page.locator('#rerun')).toBeHidden();
  for (const id of ['profiel', 'werk', 'ervaring', 'vaardigheden', 'opleiding', 'lab', 'contact']) {
    await expect(page.locator(`#h-${id}`)).toBeVisible();
  }
});

// The default language comes from the browser/OS: Dutch for nl-*, English for everything else.
for (const [locale, lang, first] of [['en-GB', 'en', 'Profile'], ['fr-BE', 'en', 'Profile'], ['nl-NL', 'nl', 'Profiel']] as const) {
  test.describe(`Browser language ${locale}`, () => {
    test.use({ locale });
    test(`opens in ${lang === 'en' ? 'English' : 'Dutch'} when nothing was chosen`, async ({ page }) => {
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await expect(page.locator('#nav a').first()).toHaveText(first);
    });
  });
}
