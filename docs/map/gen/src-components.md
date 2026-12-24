<!-- Сгенерировано tools/map/gen.mjs. Руками не править: запусти `node tools/map/gen.mjs`. -->
# src/components — узлов: 21

Назад: [карта проекта](../../MAP.md). Найти один файл: `grep -A6 '^### <путь>' docs/map/gen/src-components.md`.

### src/components/AppPage.tsx · малый
App Store category of the apps that are already published (as Apple lists them).
- берёт из: components/AppScreen.tsx, components/FeatureIcon.tsx, components/SiteFooter.tsx, components/SiteHeader.tsx, components/StoreBadges.tsx, content/apps.ts, content/official.tsx, lib/i18n.ts, lib/site.ts
- **задевает (кто использует):** app/(en)/*, app/[lang]/*

### src/components/AppScreen.tsx · малый
Animated phone screen for an app page. Pure CSS animation, no video download.
- берёт из: content/apps.ts, lib/site.ts
- **задевает (кто использует):** components/AppPage.tsx

### src/components/BotCard.tsx · малый
What the window of a bot shows on the home page; the small page of the bot (BotPage.tsx) shows the same.
- берёт из: components/BotPhone.tsx, content/showcase.ts, lib/i18n.ts, lib/site.ts
- **задевает (кто использует):** components/BotPage.tsx, components/HomePage.tsx

### src/components/BotPage.tsx · малый
_(нет описания: добавь первую строку-комментарий в файл или запись в tools/map/notes.json)_
- берёт из: components/BotCard.tsx, components/SiteFooter.tsx, components/SiteHeader.tsx, content/showcase.ts, lib/i18n.ts, lib/metadata.ts
- **задевает (кто использует):** app/(en)/*, app/[lang]/*

### src/components/BotPhone.tsx · малый
One message: `me` is the visitor; `t` is the bot's own text (Telegram HTML), `kb` its buttons; video has sound, `loop` is a silent clip.
- берёт из: content/showcase.ts, lib/i18n.ts, lib/site.ts
- **задевает (кто использует):** components/BotCard.tsx

### src/components/DocPage.tsx · малый
The page the arrow in the header leads to: the app the document belongs to.
- берёт из: components/SiteFooter.tsx, components/SiteHeader.tsx, lib/i18n.ts
- **задевает (кто использует):** app/(en)/*

### src/components/FeatureIcon.tsx · малый
Значки для карточек «Что внутри» на странице приложения (набор имён — в начале файла).
- **задевает (кто использует):** components/AppPage.tsx, components/HomePage.tsx, components/ServicesPage.tsx, content/apps.ts

### src/components/HomePage.tsx · средний
"How we build" cards, in selling order: what you get, where, how, how fast, then languages and privacy.
- берёт из: components/BotCard.tsx, components/FeatureIcon.tsx, components/SiteFooter.tsx, components/SiteHeader.tsx, components/StoreBadges.tsx, components/TechCarousel.tsx, content/apps.ts, content/showcase.ts, lib/fonts.ts, lib/i18n.ts, lib/site.ts
- **задевает (кто использует):** app/(en)/*, app/[lang]/*

### src/components/InfoPages.tsx · малый
The date the texts of the policy and the accessibility statement were last changed.
- берёт из: components/SiteFooter.tsx, components/SiteHeader.tsx, lib/i18n.ts, lib/site.ts
- **задевает (кто использует):** app/(en)/*, app/[lang]/*

### src/components/LanguageSwitcher.tsx · малый
Меню выбора языка в шапке.
- берёт из: lib/locales.ts, lib/site.ts
- **задевает (кто использует):** components/SiteHeader.tsx

### src/components/LegalPage.tsx · малый
Privacy policy page. The policy text is the canonical English and Russian version.
- берёт из: components/SiteFooter.tsx, components/SiteHeader.tsx, content/apps.ts, lib/i18n.ts
- **задевает (кто использует):** app/(en)/*

### src/components/Logo.tsx · малый
Логотип Multiodix.
- **задевает (кто использует):** components/SiteHeader.tsx

### src/components/RootShell.tsx · малый
One spelling for every language of the site that does not use Latin letters: ru, uk, he, ar, fa, el, zh, ja, ko, hi, th. The other 13 languages write "Multiodix" as it is.
- берёт из: components/SiteTools.tsx, lib/fonts.ts, lib/i18n.ts, lib/lang-detect.ts, lib/site.ts, lib/themes.ts
- **задевает (кто использует):** app/(en)/*, app/[lang]/*

### src/components/ServicesPage.tsx · малый
What the team builds: one section each, with the usual timeline. The keys are sv.<id>.h / .p / .time.
- берёт из: components/FeatureIcon.tsx, components/SiteFooter.tsx, components/SiteHeader.tsx, lib/i18n.ts, lib/site.ts
- **задевает (кто использует):** app/(en)/*, app/[lang]/*

### src/components/SiteFooter.tsx · малый
Подвал: права, политика, доступность, почта.
- берёт из: lib/i18n.ts, lib/site.ts
- **задевает (кто использует):** app/(en)/*, components/AppPage.tsx, components/BotPage.tsx, components/DocPage.tsx, components/HomePage.tsx, components/InfoPages.tsx, components/LegalPage.tsx, components/ServicesPage.tsx, components/TesterPage.tsx

### src/components/SiteHeader.tsx · малый
Шапка: логотип, разделы, выбор языка.
- берёт из: components/LanguageSwitcher.tsx, components/Logo.tsx, lib/i18n.ts, lib/site.ts
- **задевает (кто использует):** app/(en)/*, components/AppPage.tsx, components/BotPage.tsx, components/DocPage.tsx, components/HomePage.tsx, components/InfoPages.tsx, components/LegalPage.tsx, components/ServicesPage.tsx, components/TesterPage.tsx, components/ZigzugTransfer.tsx

### src/components/SiteTools.tsx · малый
Two small helpers present on every page; their behaviour is in src/client/site.js.
- берёт из: lib/i18n.ts, lib/themes.ts
- **задевает (кто использует):** components/RootShell.tsx

### src/components/StoreBadges.tsx · малый
Official App Store and Google Play badges.
- берёт из: lib/i18n.ts, lib/site.ts
- **задевает (кто использует):** components/AppPage.tsx, components/HomePage.tsx

### src/components/TechCarousel.tsx · малый
Technology orbit on the home page: static HTML; the planet, the rings and dragging run in site.js (data-tech-orbit).
- берёт из: content/tech-icons.ts, lib/site.ts
- **задевает (кто использует):** components/HomePage.tsx

### src/components/TesterPage.tsx · малый
"Become a tester" for Android: three steps, each a link (Google group, the Play test, the download).
- берёт из: components/SiteFooter.tsx, components/SiteHeader.tsx, content/apps.ts, lib/i18n.ts, lib/site.ts
- **задевает (кто использует):** app/(en)/*, app/[lang]/*

### src/components/ZigzugTransfer.tsx · малый
Страница переноса аккаунта ZigZug из Telegram в приложение.
- берёт из: components/SiteHeader.tsx, lib/i18n.ts, lib/site.ts
- **задевает (кто использует):** app/(en)/*
