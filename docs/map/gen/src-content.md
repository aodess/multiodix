<!-- Сгенерировано tools/map/gen.mjs. Руками не править: запусти `node tools/map/gen.mjs`. -->
# src/content — узлов: 5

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
- **задевает (кто использует):** components/HomePage.tsx

### src/content/tech-copy.ts · малый
Подписи карточек технологий (английские на всех языках).
- **задевает (кто использует):** components/TechCarousel.tsx, content/tech-icons.ts

### src/content/tech-icons.ts · малый
Technologies and payment systems shown as small logo plates in the home hero (owner, 19.12.2026).
- берёт из: content/tech-copy.ts
- **задевает (кто использует):** components/TechCarousel.tsx, components/TechLogo.tsx
