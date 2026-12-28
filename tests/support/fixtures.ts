import { test as base, expect, type Page } from '@playwright/test';

/** The four pages of the site, with the heading each one opens with (Dutch, the source language). */
export const PAGES = [
  { path: '/', title: /^Julie Toussaint · Test Automation/, h1: 'Julie Toussaint' },
  { path: '/lab/testrobot', title: /^Testrobot · Lab/, h1: 'Testrobot' },
  { path: '/lab/testsoorten', title: /^Testsoorten · Lab/, h1: 'Testsoorten' },
  { path: '/lab/sql', title: /^SQL-lab · Lab/, h1: 'SQL-lab' },
] as const;

type Fixtures = {
  /** Uncaught errors and console errors on the page; checked after every test. */
  pageErrors: string[];
};

export const test = base.extend<Fixtures>({
  pageErrors: [async ({ page }, use) => {
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(`pageerror: ${e.message}`));
    page.on('console', m => {
      // a 404 test asks for a missing page on purpose; the browser logs that as a failed resource
      if (m.type() === 'error' && !/status of 404/.test(m.text())) errors.push(`console: ${m.text()}`);
    });
    await use(errors);
    expect(errors, 'no JavaScript errors on the page').toEqual([]);
  }, { auto: true }],
});

export { expect };

/** Waits until main.js has run (it sets window.JT_READY at the end). */
export async function ready(page: Page) {
  await page.waitForFunction(() => (window as any).JT_READY === true);
}
