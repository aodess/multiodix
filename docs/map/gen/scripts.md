<!-- Сгенерировано tools/map/gen.mjs. Руками не править: запусти `node tools/map/gen.mjs`. -->
# scripts — узлов: 5

Назад: [карта проекта](../../MAP.md). Найти один файл: `grep -A6 '^### <путь>' docs/map/gen/scripts.md`.

### scripts/build-fonts.py · средний
Сборка своих файлов шрифтов в public/fonts из исходных (по одному файлу на группу языков).

### scripts/fetch-legal.mjs · малый
Before each build: copy the live CHUYOU terms (prices come from the app's admin panel) from the app server, so multiodix.com/chuyou/terms/ always shows the current numbers.

### scripts/finish-build.mjs · малый
Runs after `next build` (npm "postbuild"). Turns the exported pages into plain, self-contained HTML: 1. removes the framework's own scripts: the pages need none of them, all browser code of the site is the small inline script f…

### scripts/search-dates.mjs · малый
Honest "last changed" dates for search engines (runs after finish-build).

### scripts/store-status.mjs · малый
Before each build: ask the App Store and Google Play whether each app is already published, so a card switches to "Production" with a working store link on its own, the day the store releases it.
