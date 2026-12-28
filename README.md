# Julie Toussaint · Portfolio

Personal portfolio of Julie Toussaint: full-stack test automation (QA) and full-stack development in C# and PL/SQL.

**Live:** https://jt.julietous.workers.dev

The site is plain HTML, CSS and JavaScript. It has no framework, no build step and no tracking. It is available in Dutch and English, with a light and a dark theme.

## The Lab

The site has three small interactive experiments that show what test automation looks like in practice. They are inspired by work on PROLOG, the catering logistics system for Deutsche Bahn. They contain no code or data from the real system.

| Experiment | What it shows |
| --- | --- |
| [Test robot](https://jt.julietous.workers.dev/lab/testrobot) | An automated UI test drives a simulated Prokomm handheld, the Android app used to pick catering trolleys. Plant a bug and watch the test catch it. |
| [Test types](https://jt.julietous.workers.dev/lab/testsoorten) | One warehouse rule, tested four ways: unit test, UI test, regression test and mutation test, each with its own interactive demo. |
| [SQL lab](https://jt.julietous.workers.dev/lab/sql) | A warehouse database running as SQLite in WebAssembly, right in your browser. Break the data and let the data-quality checks find it. |

## Personal project

Separate from the work above, one line under the Lab links to **[ApplyTrack](https://applytrack.julietous.workers.dev)** ([source](https://github.com/JulieUlie/applytrack)), a personal project where Julie practises Playwright (TypeScript) and REST API testing with Postman on a small app of her own. It is labelled as a personal project on the page, so it is not mistaken for work experience.

## Details

- **Full-screen hero:** on desktop screens (at least 1200 × 760 px) the hero fills the whole screen below the header. Text and test-rig figure share the same height and sit centred between the header and the facts table, which closes off the bottom edge. The block grows slightly with the screen height so less empty space is left. Smaller screens keep the normal flow.
- **Bilingual:** Dutch is the source text in the HTML. English comes from a dictionary keyed on `data-i18n` attributes.
- **System defaults:** the theme follows the OS light/dark setting and the language follows the browser (Dutch for `nl-*`, English for every other language). A choice made by hand is remembered; switching back to what the system uses forgets it, so the page follows the system again. Colours are CSS variables in `:root`.
- **Keyboard shortcuts:** `T` switches the theme and `L` switches the language.
- **Accessible:** the site uses semantic sections and labelled headings, works with `prefers-reduced-motion` and has a readable print layout. The mobile menu is usable by keyboard, links that open a new tab say so to screen readers, and the scrollable code listings and SQL results in the Lab can be scrolled with the arrow keys.
- **Findable:** the site has canonical links, Open Graph tags, JSON-LD (`Person`), `sitemap.xml` and `robots.txt`.
- **Small extras:** the 404 page looks like a failed test, and the browser console greets recruiters and developers with a short, factual introduction (in the visitor's language) and my e-mail address.

## Performance (22 Dec 2026)

The logo PNGs are recompressed without any pixel change, and browsers keep `/assets/*` for a day (`_headers`), so a repeat visit skips those requests.

## Tests

Since 16 December 2026 the site has its own Playwright suite (TypeScript): **174 tests**, run on every push by GitHub Actions (`.github/workflows/tests.yml`). Locally Playwright serves the folder with `tests/support/serve.mjs`, which copies Cloudflare's URL handling (clean `/lab/sql` addresses, `.html` redirects, a real 404). With `BASE_URL` set, the same tests run against the live site.

| Project | Tests | What it covers |
| --- | --- | --- |
| chromium | 53 | Every page loads cleanly (title, one `h1`, images, no console errors), the 404 page and redirects, all content readable without JavaScript, language and theme switches (remembered, also on the Lab pages, and following the browser language and OS theme by default), the `T`/`L` shortcuts, skip link, menu links, the test-rig figure, copying the e-mail address, print layout, canonical/Open Graph/JSON-LD/sitemap/robots.txt, every internal link and file, an English text for every translatable string, and axe-core WCAG 2.2 AA scans of every page in both themes and in English |
| firefox, webkit | 42 each | The same checks in Firefox and WebKit (Safari's engine), without the axe scans |
| mobile | 7 | Pages, language, theme and the mobile menu (focus, Escape, closing after a choice) on a Pixel 7 |
| lab | 17 | The three experiments end to end: the test robot with every injected bug and by hand, the unit, UI, regression and mutation tests, and the SQL lab's data-quality suite against chaos and a reset |
| formats | 13 | Every page, the open menu, both languages and the Lab demos after a run, on the 13 most used phones, tablets and desktop screens: no sideways scrolling, nothing cut off at the edges, tap targets of at least 24 px (WCAG 2.2) |

Three tests are skipped by design: copying to the clipboard can only be granted in Chromium, and Safari only tabs to links when the user turns that on.

The first run found two accessibility problems, both fixed:

- **Language button:** it shows "NL / EN" but its accessible name was only "Wissel naar Engels", so a voice-control user saying "click EN" got nothing (WCAG 2.5.3, label in name). The name now starts with the visible text: "NL/EN, wissel naar Engels".
- **Test types, regression demo:** tests outside the current run were greyed out with 50% opacity, which dropped their text below a 4.5:1 contrast (WCAG 1.4.3). They are now greyed by colour, at full contrast.

The Lab pages now also share the portfolio banner (1200 × 630, with a large Twitter/X card) instead of the portrait photo when a link is posted; a test checks every page for it.

The test harness (`tests/`, `package.json`, `playwright.config.ts`, `node_modules`) is listed in `.assetsignore`, so Wrangler never publishes it; a test checks that.

## What changed in v17

A visual pass (December 2026) after feedback that the site looked AI-generated. No text or content changed.

- **Flat colour instead of the blue gradient kit:** the gradient buttons with their glow, the blue background wash and the frosted-glass header are gone. The site now uses a cool paper grey, one flat petrol accent (`#1b4f5a`) and a separate leaf green (`#277310`) that is only used for passing tests, so "accent" and "test passed" no longer look alike. Buttons are a flat petrol button and an outlined ink button with near-square corners.
- **JT monogram:** the checkmark logo and favicon are replaced by the initials "JT" in IBM Plex Sans Bold, outlined to SVG paths so they look the same without the web font.
- **System defaults:** the language now follows the browser (Dutch for `nl-*`, English otherwise) and a hand-picked theme or language that matches the system is no longer stored. Five new tests cover this.
- **Console message:** the made-up "67 checks passed" greeting is replaced by a short introduction with real facts from the site and my e-mail address.
- **New share banner** (`assets/og-20261216b.jpg`) in the same style. Redrawn on 26 December 2026: one picture, the name and one sentence (`assets/og-20261226b.jpg`).
- The dark theme, the Lab pages and the 404 page use the same palette; all pages pass the axe-core contrast checks in both themes.
- CSS, JS and the favicon are loaded with `?v=17`.
- **Interests (17 Dec 2026):** the contact details now also list my interests (tech projects, puzzles, gaming), in Dutch and English, matching CV v4. `main.js` is loaded with `?v=17d`.

## What changed in v16

A small finishing pass (November 2026); no text or content changed. (v15, an assisted-scroll experiment, was rolled back and skipped.)

- **No stranded words:** paragraphs, list items and captions use `text-wrap: pretty`, so a single word no longer ends up alone on the last line (for example in the hero on phones).
- **Calmer "Internship" label:** the last mono, upper-case micro-label is now a quiet IBM Plex Sans pill, in line with the rest of the design.
- **LinkedIn button:** gets a small ↗ icon that nudges on hover, like the arrows on the other buttons.
- CSS and JS are loaded with `?v=16` so browsers pick up the new files.

## What changed in v14

A content release for recruiters (November 2026): less filler, more evidence. Every claim comes from five years of work on PROLOG.

- **Two profiles:** the profile section now shows *Full-stack Test Automation (QA)* and *Full-stack Development (C# · PL/SQL)* side by side, each with four concrete achievements and its stack. The hero title, the facts table ("Open to") and the contact text follow the same two directions.
- **Role and responsibilities:** the former "Approach" section now says what was owned, built or mainly contributed to: analysis and test design, the C# framework and tests, SQL and PL/SQL, the nightly runs and the test strategy.
- **Experience:** tighter achievements, key figures (33 suites, about 1,200 test cases, a 6 to 8 hour nightly run) and four highlights told as problem, approach and result.
- **"How I work":** three evidence-backed traits replace the generic competencies; hobbies were removed.
- **Skills:** split into what was used professionally for five years (test automation, C# / .NET, SQL and databases, analysis) and what comes from studies and the internship.
- **Layout:** checked at 320, 375, 768, 1024, 1280 and 1920 px with no sideways scrolling; long headings wrap on narrow phones, profile cards and traits stack below 1000 px, and CSS/JS are loaded with `?v=14` so browsers pick up the new files.

## Why it is built this way

- **No framework, no build step:** a portfolio is mostly text. Plain HTML, CSS and JavaScript load fast, stay readable for anyone who opens the source, and will still run in ten years without updating dependencies.
- **Dutch in the HTML, English in a dictionary:** the page works and is indexed even without JavaScript, and one file holds every translation, so the two languages cannot drift apart unnoticed.
- **The Lab runs entirely in the browser:** the demos show test automation without a server or real company data. SQLite in WebAssembly gives a real database to break and check, at no hosting cost.
- **Static hosting on Cloudflare Workers:** no server to maintain, free for this scale, and the same `wrangler deploy` routine as the other web apps.

## Structure

```
index.html            Home page (Dutch source text)
404.html              Not-found page, uses absolute paths
css/style.css         Main styles and colour tokens
css/lab.css           Shared styles for the Lab pages
js/main.js            English translations, theme, language, shortcuts
js/lab-*.js           One script per experiment (English text in window.JT_EN)
lab/                  The three experiments
assets/               Photo, logos, Open Graph image
assets/icons/         Technology icons
tests/                Playwright suite: site/, lab/, formats/, support/ (local server, fixtures)
playwright.config.ts  Test projects and the local server
.assetsignore         Keeps the test harness out of the published site
```

## Run locally

Open `index.html` directly, or serve the folder to get full behaviour, including the 404 page:

```bash
python -m http.server
```

Then go to http://localhost:8000. The SQL lab loads sql.js from cdnjs, so it needs an internet connection.

To run the tests:

```bash
npm ci
npx playwright install chromium firefox webkit
npx playwright test                                       # against a local copy
BASE_URL=https://jt.julietous.workers.dev npx playwright test   # against the live site
```

## Deployment

The site is hosted on Cloudflare Workers as static assets and deployed with `npx wrangler deploy`.

## Credits

- Technology icons: [Devicon](https://devicon.dev) (MIT) and [Simple Icons](https://simpleicons.org) (CC0)
- Line icons: partly drawn by hand, partly from [Lucide](https://lucide.dev) (ISC)
- [sql.js](https://github.com/sql-js/sql.js) (MIT): SQLite compiled to WebAssembly
- Fonts: IBM Plex via Google Fonts (OFL)

All logos and trademarks belong to their respective owners.
