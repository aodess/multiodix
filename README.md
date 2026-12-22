# Multiodix website

The company website of **Multiodix**, live at **[multiodix.com](https://multiodix.com)**: our apps, landing pages and Telegram bots, the technology behind them, and the apps' privacy policies.

Multiodix is a team of developers building native and cross-platform apps for iPhone and Android (Swift, TypeScript, React Native), web services and Telegram bots (Node.js, Python), focused on live communication across languages.

### Apps

- **CHUYOU**: live speech translation in your headphones (iPhone, App Store).
- **WorldTalk**: voice conversations between people who speak different languages (iPhone, App Store).
- **DZVIN**: phone calls with live translation (iPhone; version 1.0 in Apple's review).
- **CHUYOU Ride**: an intercom for two through any headphones, no mobile network needed (iPhone, App Store).
- **Dating Games**: Truth or Dare and Never Have I Ever for couples, each partner in their own language (iPhone, App Store; Android closed testing, Google Play coming).

A card shows "Production" with a working store badge as soon as the App Store or Google Play publishes the app:
before every build `scripts/store-status.mjs` asks both stores about each `appStoreId` / `playId` in
`src/content/apps.ts`, and the site rebuilds itself every morning. Until then the card shows "Coming soon"
(or "In review") and a "Become a tester" button.

### Also on the site

- **Landing pages**: a carousel of multilingual sites we built. Each opens in the visitor's language, or in English when that language is missing.
- **Telegram bots**: a carousel of our bots, with links that open them in Telegram.
- Official App Store and Google Play badges on every app.
- **Privacy Policy** (`/privacy/`, 24 languages): one policy for the website, the apps, the Telegram bots and
  the landing pages. Each app's detailed policy stays at its own address (`/chuyou/privacy/` and so on, English),
  because the stores and Google's OAuth review point there; the general policy links to them.
- **Accessibility** (`/accessibility/`, 24 languages): the statement, plus a small tab at the screen edge on
  every page that opens the settings: larger text, high contrast, plain font, highlighted links, no animation.
- A one-time "no cookies" note. The site sets no cookies; it keeps only three `localStorage` keys in the
  visitor's browser: `mx-lang` (language), `mx-a11y` (accessibility settings), `mx-note` (note was closed).

## Stack

- [Next.js](https://nextjs.org) (App Router) with TypeScript and React
- Static export: the whole site builds to plain HTML, CSS and JavaScript in `out/`
- 24 languages, with right-to-left layout for Hebrew, Arabic and Persian
- No tracking, no cookies, no external fonts
- Fonts are our own files in `public/fonts/`, made by `scripts/build-fonts.py` from the original
  Science Gothic (headings), Manrope (text; since 19.12.2026, was Geologica), JetBrains Mono (technology
  names in the home hero), IBM Plex Sans Hebrew, Vazirmatn (Arabic, Persian),
  Anek Devanagari (Hindi) and Chakra Petch (Thai headings). Every language group has ONE file per font,
  the page preloads it and the text is drawn once, already in its final font (`font-display: block`),
  so nothing jumps while the page loads. Families and the per-language list: `src/lib/fonts.ts`;
  the stacks: top of `src/app/globals.css`.

## How languages work

- English pages live at the root (`/`, `/chuyou/`, `/worldtalk/`).
- Every other language has its own prefix (`/ru/`, `/he/`, `/ja/` and so on), so each page can be
  indexed and shared in its language.
- On a first visit to an English page, a small inline script sends the visitor to their device
  language. A choice made in the language menu is remembered on that device.
- Texts are in `src/locales/<code>.json`. A missing key falls back to English.
- The official text about Google user data and the privacy policies stay in English (the policies
  also include Russian), because that is the text that app stores and Google review.

## Project layout

```
src/
  app/
    (en)/          English pages at the site root, including the privacy policies
    [lang]/        the same pages for every other language
    sitemap.ts     sitemap with every page in every language, collected from the page folders
    globals.css
  client/          site.js: all code that runs in the browser
  components/      page sections, header, footer (rendered to HTML at build time)
  content/         app data, landing pages and bots (showcase.ts), official Google-data text, policy texts
  lib/             locales (language list, safe for browser code), i18n (texts, build time only),
                   fonts, metadata and site settings
  locales/         one JSON file per language
public/            icons, images, store badges
```

## Develop

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static site in out/
```

Set `BASE_PATH` when the site is served from a sub-path, for example `BASE_PATH=/multiodix` for
GitHub Pages. On the production domain no base path is needed.

## Adding an app

1. Add a card to `PROJECTS` in `src/content/apps.ts` with its `appStoreId` and/or `playId`
   (and to `APPS` too if it gets its own page).
2. Add its `tag` and `desc` texts to all 24 files in `src/locales/`.
3. For its own page: add it under `src/app/(en)/<app>/` and `src/app/[lang]/<app>/`.
   Nothing else is needed for search engines: the sitemap is built from these folders, so the new page
   appears in it in all 24 languages by itself, and after the deploy IndexNow sends it to Bing and Yandex.
4. Tester sign-ups go to the DZVIN server (`/testers`); a new app id has to be added to its list
   `TESTER_APPS` in `aodess/dzvin` `server/server.js`.

## Design

- Colours of text: warm bone `#ede6d8` for headings, `#cbc5bb` for body text, amber `#ffb648` for actions.
- Buttons are chamfered panels: the main one is an amber key with a small level meter that plays on hover;
  the outlined one has an indicator light that turns on under the pointer (orange and blinking on "Become a tester").
- The glowing line with an orbit (`.sep`) separates the sections, including right under the first screen.

© Multiodix. All rights reserved. The source is published for reference only.

## Speed rules

- No framework in the browser. Next.js only builds the pages; `scripts/finish-build.mjs` (npm `postbuild`)
  then removes its scripts, writes the styles into each page and minifies the site's own script.
  A page is one HTML file (about 16 KB compressed) plus its two fonts.
- All browser code lives in `src/client/site.js` (plain JavaScript, inlined at the end of every page):
  scroll-in reveal, the language menu, the hero animation. Add browser behaviour there.
  Do NOT add `"use client"` components: with one in the project `finish-build` leaves the framework
  scripts in (it says so in the build log) and every page gets about 150 KB heavier.
- The original home hero greeting animation is restored, unchanged. A separate compact WorldTalk point-cloud
  planet with two counter-rotating technology rings follows the hero; the globe draws about 30 fps.
- English pages send a visitor on to their language (script from `src/lib/lang-detect.ts`, placed first in
  `<head>`). `finish-build` removes it from pages that exist only in English (support, terms, policies).
- Hosting: GitHub Pages behind Cloudflare (proxied DNS, SSL mode "Full" set by hand — not "Full (strict)":
  GitHub renews its certificate itself). One Cache Rule makes every response eligible for the edge cache with
  the origin's `max-age=600`, so a deploy shows up within 10 minutes (or purge the cache in Cloudflare).
  Cloudflare features that change pages or set cookies are off (email obfuscation, Rocket Loader, Web
  Analytics/RUM, Bot Fight Mode): the privacy policy promises no cookies and no tracking.
- Carousels (`[data-loop]` in HomePage): site.js copies the tiles twice on each side and jumps by one full
  set when a swipe settles in the copies, so they never end; arrows (`.rail-btn`) move one tile.
- The technology orbit (`TechCarousel`, `[data-tech-orbit]`, owner 22.12.2026) contains all 29 English
  logo cards, showing at most 6/8/10 across two rows by measured scene width. Cards travel in opposite directions
  around the opaque planet; each ring swaps plates at its own hidden back seam without clones. Drag either
  ring with brief inertia; clicking a plate brings it forward. Arrow keys/Home/End explore, Space pauses.
  Automatic movement pauses for mouse hover, keyboard focus, off-screen/hidden pages and reduced motion
  (including Stop animations). Manual rotation remains available. There is no panel, counter or toolbar.
  Sphere source: `aodess/worldtalk`, `public/welcome.js`, ref `95fa56b4bb7f54976e43659371422e291cf11659`.
  Hero copy, original greeting backdrop and project content are retained; the two-ring orbit replaces just the old logo deck.
- Images below the first screen are `loading="lazy"` and have `width`/`height`; icons and badges are WebP.
- A new language: add it to `PRELOAD` in `src/lib/fonts.ts` if it needs anything but the Latin pair.

