<!-- Сгенерировано tools/map/gen.mjs. Руками не править: запусти `node tools/map/gen.mjs`. -->
# src/lib — узлов: 7

Назад: [карта проекта](../../MAP.md). Найти один файл: `grep -A6 '^### <путь>' docs/map/gen/src-lib.md`.

### src/lib/fonts.ts · малый
Fonts of the site. The files in public/fonts/ are made by scripts/build-fonts.py: one file per font and language group, so a page needs two files (headings + text) and both are preloaded. Text is drawn once, already in its fina…
- берёт из: lib/locales.ts, lib/site.ts
- **задевает (кто использует):** components/HomePage.tsx, components/RootShell.tsx

### src/lib/i18n.ts · малый
Подстановка текстов по ключу и языку (работает только при сборке).
- берёт из: lib/locales.ts
- **задевает (кто использует):** 21 файлов — components ×15, app ×3, content ×2, lib ×1. ОБЩИЙ ФАЙЛ: править точечно, после — полный `npm run check`

### src/lib/lang-detect.ts · малый
Where the chosen language is remembered. The same key is written by src/client/site.js.
- берёт из: lib/locales.ts, lib/site.ts
- **задевает (кто использует):** components/RootShell.tsx

### src/lib/locales.ts · малый
The list of languages and helpers that need no texts.
- **задевает (кто использует):** components/LanguageSwitcher.tsx, lib/fonts.ts, lib/i18n.ts, lib/lang-detect.ts

### src/lib/metadata.ts · малый
Search title of an app page: name plus what the app is, in the page's language (the line already shown on the site).
- берёт из: lib/i18n.ts, lib/site.ts
- **задевает (кто использует):** app/(en)/*, app/[lang]/*, components/BotPage.tsx

### src/lib/site.ts · малый
Общие настройки сайта: имя, адрес, почта поддержки, Telegram, путь к файлам.
- **задевает (кто использует):** 21 файлов — components ×14, app ×3, lib ×3, content ×1. ОБЩИЙ ФАЙЛ: править точечно, после — полный `npm run check`

### src/lib/themes.ts · малый
Site colours offered in the accessibility panel (owner, 19.12.2026), from dark to light.
- **задевает (кто использует):** components/RootShell.tsx, components/SiteTools.tsx
