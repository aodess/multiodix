# Multiodix website

The company website of **Multiodix**: our apps, the technology behind them, and their privacy policies.

- **CHUYOU**: live speech translation in your headphones (iPhone).
- **WorldTalk**: voice conversations between people who speak different languages.

## Stack

- [Next.js](https://nextjs.org) (App Router) with TypeScript and React
- Static export: the whole site builds to plain HTML, CSS and JavaScript in `out/`
- 24 languages, with right-to-left layout for Hebrew, Arabic and Persian
- No tracking, no cookies, no external fonts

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
    sitemap.ts     sitemap with every page in every language
    globals.css
  components/      page sections, header, footer, animations
  content/         app data, official Google-data text, policy texts
  lib/             i18n, metadata and site settings
  locales/         one JSON file per language
public/            icons and images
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

1. Add the app to `src/content/apps.ts`.
2. Add its texts to `src/locales/en.json` and the other language files.
3. Add a page under `src/app/(en)/<app>/` and `src/app/[lang]/<app>/`.

© Multiodix. All rights reserved. The source is published for reference only.
