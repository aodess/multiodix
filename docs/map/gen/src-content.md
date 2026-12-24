<!-- Сгенерировано tools/map/gen.mjs. Руками не править: запусти `node tools/map/gen.mjs`. -->
# src/content — узлов: 4

Назад: [карта проекта](../../MAP.md). Найти один файл: `grep -A6 '^### <путь>' docs/map/gen/src-content.md`.

### src/content/apps.ts · средний
Все приложения сайта: карточка, страница, идентификаторы в магазинах, метки статуса, страницы тестировщиков. Новое приложение добавляется здесь.
- берёт из: components/FeatureIcon.tsx, lib/i18n.ts
- **задевает (кто использует):** components/AppPage.tsx, components/AppScreen.tsx, components/HomePage.tsx, components/LegalPage.tsx, components/TesterPage.tsx, content/official.tsx

### src/content/official.tsx · малый
Official English text about sign-in and Google user data.
- берёт из: content/apps.ts, lib/site.ts
- **задевает (кто использует):** components/AppPage.tsx

### src/content/showcase.ts · малый
Landing pages and Telegram bots shown on the home page.
- берёт из: lib/i18n.ts
- **задевает (кто использует):** app/sitemap.ts, components/BotCard.tsx, components/BotPage.tsx, components/BotPhone.tsx, components/HomePage.tsx

### src/content/tech-icons.ts · малый
Technologies on the home page orbit: names, brand colours and descriptions (English on every language, owner 22.12.2026).
- **задевает (кто использует):** components/TechCarousel.tsx
