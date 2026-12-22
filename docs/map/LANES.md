# multiodix.com — дорожки для нескольких агентов сразу

Назад: [карта проекта](../MAP.md).

## Правило
Ветка одна — `main`, и push в неё сразу выкладывает сайт. Поэтому: один агент = одна дорожка = короткая ветка `feat/<метка>-<тема>` в рабочей копии `/tmp`
(`git clone --depth 1 https://github.com/aodess/multiodix /tmp/mx-<тема>`), проверка сборки там же, и сразу в `main` (`git fetch && git rebase origin/main && git push origin HEAD:main`).
Ветки не держать дольше одной задачи: словари меняются почти каждой правкой.

## Дорожки и их файлы
| Дорожка | Свои файлы (правит свободно) |
|---|---|
| **приложения** · `apps` | `src/content/apps.ts`, `src/content/store-status.json`, `src/components/AppPage.tsx`, `AppScreen.tsx`, `StoreBadges.tsx`, `TesterPage.tsx`, `FeatureIcon.tsx`, страницы приложений в `src/app/(en)/` и `src/app/[lang]/`, `public/img/*.webp|png` |
| **главная** · `home` | `src/components/HomePage.tsx`, `TechCarousel.tsx`, `TechLogo.tsx`, `src/content/showcase.ts`, `tech-icons.ts`, `tech-copy.ts`, `public/img/landings/`, `public/img/bots/` |
| **вид** · `look` | `src/app/globals.css`, `src/client/site.js`, `src/lib/themes.ts`, `src/lib/fonts.ts`, `scripts/build-fonts.py`, `public/fonts/`, `SiteTools.tsx`, `SiteHeader.tsx`, `SiteFooter.tsx`, `Logo.tsx`, `RootShell.tsx` |
| **тексты** · `texts` | `src/locales/*.json`, `src/lib/locales.ts`, `src/lib/i18n.ts`, `src/lib/lang-detect.ts`, `LanguageSwitcher.tsx` |
| **политики** · `legal` | `src/components/InfoPages.tsx`, `LegalPage.tsx`, `DocPage.tsx`, `src/content/legal/`, `src/content/official.tsx`, `scripts/fetch-legal.mjs` |
| **услуги** · `services` | `src/components/ServicesPage.tsx`, `src/app/*/services/` |
| **поиск** · `seo` | `src/app/sitemap.ts`, `src/app/robots.ts`, `src/lib/metadata.ts`, `scripts/finish-build.mjs`, `docs/SEARCH.md` |
| **ZigZug** · `zigzug` | `src/components/ZigzugTransfer.tsx`, `src/content/zigzug-transfer.json`, `src/app/(en)/zigzug/` |
| **карта** · `map` | `docs/MAP.md`, `docs/map/**`, `tools/map/**` |

Новый файл относится к дорожке по теме; добавив файл, дописать его в строку своей дорожки.

## Общие файлы — их задевают все дорожки
| Файл | Почему общий | Как править |
|---|---|---|
| `src/locales/*.json` (24 файла) | почти каждая правка содержания добавляет ключи | новые ключи — рядом с родственными, одной темой за коммит; сразу во все 24 файла; после — проверка словарей (команда — в карте, строка «Текст на сайте») |
| `src/content/apps.ts` | приложения, карточки, статусы, тестировщики | одну запись приложения правит один агент; тип `AppId` и `GLOW` — только добавлять |
| `src/components/InfoPages.tsx` | список политик приложений `APP_POLICIES` пополняет дорожка `apps`, остальное — дорожка `legal` | в `APP_POLICIES` только добавлять строку |
| `src/app/globals.css` | все стили сайта | свой блок — в конец своего раздела; цвета только переменными тем |
| `src/client/site.js` | весь браузерный код | новая функция — отдельным блоком; существующее поведение не менять без дорожки `look` |
| `CLAUDE.md` | правила владельца и таблица приложений | только строка таблицы или правило по слову владельца; журнал сюда не писать |
| `docs/JOURNAL.md` | пишут все | новая запись — в начало; чужие записи не трогать |

## Порядок, чтобы не столкнуться
1. Начало: `git fetch origin && git log origin/main --oneline -8` — что выложили другие.
2. Перед правкой файла — его строка «задевает» в `docs/map/gen/`.
3. Конец: `git fetch && git rebase origin/main` → `npm run typecheck` → `npm run build` → `node tools/map/gen.mjs` → запись в начало `docs/JOURNAL.md` → **один** коммит с кодом и журналом → push → открыть страницу на сайте. Журнал отдельным последним коммитом с `[skip ci]` не отправлять: выкладка кода тогда может не запуститься.
4. Конфликт в словаре: взять ключи обеих сторон; файл должен остаться правильным JSON. Никогда не брать файл целиком «свой» или «чужой».
5. Конфликт по смыслу: главнее последнее слово владельца (`CLAUDE.md`, журнал); если его нет — один вопрос владельцу в чат.
6. Конфликт в `docs/map/gen/` — не решать руками: `node tools/map/gen.mjs`.
