<!-- Сгенерировано tools/map/gen.mjs. Руками не править: запусти `node tools/map/gen.mjs`. -->
# src/app — узлов: 4

Назад: [карта проекта](../../MAP.md). Найти один файл: `grep -A6 '^### <путь>' docs/map/gen/src-app.md`.

### src/app/(en)/* · 29 файлов
Английские страницы в корне сайта: главная, страницы приложений (chuyou, worldtalk, dzvin, ride, dating-games, zehoze, universe), услуги, политика, доступность, страницы ZigZug. Каждая страница — короткий файл, который вызывает компонент из src/components.
- экран: `/(en)/*`
- берёт из: components/AppPage.tsx, components/BotPage.tsx, components/DocPage.tsx, components/HomePage.tsx, components/InfoPages.tsx, components/LegalPage.tsx, components/RootShell.tsx, components/ServicesPage.tsx, components/SiteFooter.tsx, components/SiteHeader.tsx, components/TesterPage.tsx, components/ZigzugTransfer.tsx, lib/i18n.ts, lib/metadata.ts, lib/site.ts

### src/app/[lang]/* · 15 файлов
Те же страницы для остальных 23 языков (адрес /<язык>/…). Новая страница добавляется парой: в (en) и в [lang].
- экран: `/:lang/*`
- берёт из: components/AppPage.tsx, components/BotPage.tsx, components/HomePage.tsx, components/InfoPages.tsx, components/RootShell.tsx, components/ServicesPage.tsx, components/TesterPage.tsx, lib/i18n.ts, lib/metadata.ts

### src/app/robots.ts · малый
Файл robots.txt: что можно индексировать поисковикам.
- экран: `/robots`
- берёт из: lib/site.ts

### src/app/sitemap.ts · малый
Карта сайта для поисковиков: все страницы на всех языках, собирается сама из папок страниц.
- экран: `/sitemap`
- берёт из: content/showcase.ts, lib/i18n.ts, lib/site.ts
