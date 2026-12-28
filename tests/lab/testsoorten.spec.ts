// Lab 02 · Test types: one warehouse rule (kommiStatus), tested as a unit test, a UI test,
// a regression suite and a mutation test.
import { test, expect, ready } from '../support/fixtures';

test.use({ reducedMotion: 'reduce' });

test.beforeEach(async ({ page }) => {
  await page.goto('/lab/testsoorten');
  await ready(page);
});

test.describe('Unit test', () => {
  test('the unit tests all pass', async ({ page }) => {
    await page.locator('#un-run').click();
    await expect(page.locator('#un-sum')).toHaveText(/^(\d+)\/\1 geslaagd/);
    await expect(page.locator('#un-tests .pill--fail')).toHaveCount(0);
  });

  test('a test you write yourself passes or fails on the rule', async ({ page }) => {
    const own = page.locator('#un-own');
    await page.locator('#un-a').fill('3');
    await page.locator('#un-b').fill('5');
    await page.locator('#un-exp').selectOption('TEIL');
    await own.getByRole('button').click();
    await expect(page.locator('#un-out .is-ok')).toContainText('Geslaagd');

    await page.locator('#un-exp').selectOption('VOLL');
    await own.getByRole('button').click();
    await expect(page.locator('#un-out .is-bad')).toContainText('Gefaald');
    await expect(page.locator('#un-out')).toContainText('TEIL');
  });
});

test.describe('UI test', () => {
  const run = async (page: import('@playwright/test').Page, bug: string) => {
    await page.locator('#ui-bug').selectOption(bug);
    await page.locator('#ui-run').click();
    await expect(page.locator('#ui-run')).toBeDisabled();
    await expect(page.locator('#ui-run')).toBeEnabled({ timeout: 20_000 });
  };

  test('passes 4 of 4 without a screen fault', async ({ page }) => {
    await run(page, 'none');
    await expect(page.locator('#ui-state')).toHaveText('Geslaagd');
    await expect(page.locator('#ui-n')).toHaveText('4');
  });

  for (const bug of ['swap', 'dead']) {
    test(`fails on the screen fault "${bug}", although the rule itself is right`, async ({ page }) => {
      await run(page, bug);
      await expect(page.locator('#ui-state')).toHaveText('Gefaald');
    });
  }
});

test.describe('Regression test', () => {
  const version = (page: import('@playwright/test').Page, v: number) => page.locator(`#rg-ver [data-v="${v}"]`);
  const verdict = (page: import('@playwright/test').Page) => page.locator('#rg-verdict');

  test('v2.0 breaks an old test, only the full suite sees it, and v2.1 fixes it', async ({ page }) => {
    await page.locator('#rg-tests').scrollIntoViewIfNeeded();
    await expect(verdict(page)).toContainText('alle 7 tests geslaagd');

    await version(page, 1).click();
    await expect(verdict(page)).toContainText('Regressie gevonden', { timeout: 10_000 });
    await expect(page.locator('#rg-tests .pill--fail')).toContainText(['Regressie']);

    // running only the new test hides the regression
    await page.locator('#rg-scope [data-s="new"]').click();
    await expect(verdict(page)).toContainText('Alleen de nieuwe test: groen', { timeout: 10_000 });

    await version(page, 2).click();
    await page.locator('#rg-scope [data-s="all"]').click();
    await expect(verdict(page)).toContainText('Alle 8 tests geslaagd', { timeout: 10_000 });
    await expect(page.locator('#rg-tests .pill--fail')).toHaveCount(0);
  });
});

test.describe('Mutation test', () => {
  test('adding the suggested test for each escaped fault ends with every fault caught', async ({ page }) => {
    const mut = page.locator('#mt-mutants');
    await mut.scrollIntoViewIfNeeded();
    await page.locator('#mt-run').click();
    await expect(page.locator('#mt-verdict')).toContainText('fouten ontsnappen');

    for (let i = 0; i < 12 && await mut.locator('.pill--fail').count(); i++) {
      // open the first escaped fault and add the test it suggests
      const escaped = mut.locator('button.mrow').filter({ has: page.locator('.pill--fail') }).first();
      if (await escaped.getAttribute('aria-expanded') !== 'true') await escaped.click();
      await mut.locator('[data-add]').click();
      await expect(page.locator('#mt-tests .tcase__id').last()).toHaveText(`G${i + 1}`);
    }
    await expect(mut.locator('.pill--fail')).toHaveCount(0);
    await expect(page.locator('#mt-verdict')).toContainText('fouten gevangen');
    await expect(page.locator('#mt-m-mut .meter__v')).toHaveText('100%');
  });
});
