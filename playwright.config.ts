import { defineConfig, devices } from '@playwright/test';

// Locally Playwright serves this folder with tests/support/serve.mjs, which copies Cloudflare's
// URL handling (clean /lab/sql URLs, a real 404). With BASE_URL=https://jt.julietous.workers.dev
// the same tests run against the live site.
const PORT = 8790;
const BASE_URL = process.env.BASE_URL ?? `http://127.0.0.1:${PORT}`;
const remote = !!process.env.BASE_URL;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI || remote ? 1 : 0,
  expect: { timeout: remote ? 10_000 : 5_000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: BASE_URL,
    locale: 'nl-BE', // Dutch is the source language of the site
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium', testDir: './tests/site', grepInvert: /@mobile-only/, use: { ...devices['Desktop Chrome'] } },
    // tests tagged @mobile also run on a Pixel 7; @mobile-only ones (the menu button) only there
    // cross-browser: the same checks in Firefox and WebKit (Safari's engine); axe scans only need one engine
    { name: 'firefox', testDir: './tests/site', testIgnore: /accessibility/, grepInvert: /@mobile-only/, use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', testDir: './tests/site', testIgnore: /accessibility/, grepInvert: /@mobile-only/, use: { ...devices['Desktop Safari'] } },
    { name: 'mobile', testDir: './tests/site', grep: /@mobile/, use: { ...devices['Pixel 7'] } },
    // The three Lab experiments, driven end to end (the SQL lab loads sql.js from cdnjs).
    { name: 'lab', testDir: './tests/lab', use: { ...devices['Desktop Chrome'] } },
    // Screen formats: the most used phones, tablets and desktop screens (tests/formats/formats.ts), in Chromium.
    { name: 'formats', testDir: './tests/formats' },
  ],
  webServer: remote
    ? undefined
    : { command: `node tests/support/serve.mjs ${PORT}`, url: `${BASE_URL}/robots.txt`, reuseExistingServer: !process.env.CI, timeout: 30_000 },
});
