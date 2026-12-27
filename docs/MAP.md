# multiodix.com — карта проекта (читать первой, вместо поиска по репозиторию)

Сайт компании Multiodix: приложения, лендинги, Telegram-боты, услуги, политики. Next.js, статическая сборка, 24 языка.
Репозиторий `aodess/multiodix` (открытый). Общий вход во все проекты («коридор»): `aodess/corridor` → `README.md`.

## 0. Как идти по карте (экономия)
1. Этот файл → раздел 3 «что меняю → куда идти» → **один** узел из `docs/map/gen/` → только нужные файлы.
2. Перед правкой файла: `grep -A6 '^### <путь>' docs/map/gen/<узел>.md` — строка «задевает».
3. Журнал `docs/JOURNAL.md` (48 КБ) целиком не читать: `grep -n '^- [0-9][0-9]\.[0-9][0-9]\.' docs/JOURNAL.md | head -8`, затем одна запись через `sed -n`. Новые записи — в начало.
4. Не читать целиком: `src/locales/*` (24 файла по 280 строк), `src/content/legal/*`, `src/client/site.js` (800+ строк — только `grep`), `package-lock.json`.
5. После добавления, удаления или переименования файлов кода: `node tools/map/gen.mjs` (проверка без записи: `--check`).

## 1. Сейчас (срез 22.12.2026)
- Ветка одна — `main`. **Любой push в `main` = выкладка на живой сайт** (GitHub Pages, около двух минут; кэш Cloudflare до 10 минут). Плюс ежедневная пересборка в 04:23 UTC.
- Коммит только с документами — с пометкой `[skip ci]` в сообщении: выкладка не запускается.
- Перед push с кодом: `npm run typecheck` и `npm run build` в `/tmp` (сборка должна дойти до строки `finish-build`). После выкладки — открыть страницу и посмотреть глазами.
- Репозиторий открытый: секретов нет и быть не должно; имени владельца на сайте и в текстах нет.
- Приложения на сайте: CHUYOU, WorldTalk, DZVIN, CHUYOU Ride, Dating Games, ZeHoze (на проверке Apple). Таблица статусов — в `CLAUDE.md`; сам статус «в магазине» сайт проверяет при сборке.

## 2. Дерево → узлы
| Папка | Что там | Узел карты |
|---|---|---|
| `src/app/` | страницы: `(en)/` — английские в корне, `[lang]/` — те же для 23 языков; `sitemap.ts`, `robots.ts`, `globals.css` | [gen/src-app.md](map/gen/src-app.md) |
| `src/components/` | блоки страниц (собираются в HTML при сборке) | [gen/src-components.md](map/gen/src-components.md) |
| `src/content/` | данные: приложения, лендинги и боты, тексты политик, официальный текст о данных Google | [gen/src-content.md](map/gen/src-content.md) |
| `src/client/` | `site.js` — весь код, который работает в браузере | [gen/src-client.md](map/gen/src-client.md) |
| `src/lib/` | языки, подстановка текстов, шрифты, метаданные, настройки сайта, темы | [gen/src-lib.md](map/gen/src-lib.md) |
| `src/locales/` | тексты: один JSON на язык | — |
| `scripts/` | шаги сборки: политики, статус магазинов, шрифты, доводка страниц | [gen/scripts.md](map/gen/scripts.md) |
| `public/` | значки, картинки, шрифты, значки магазинов | — |
| `docs/` | карта, журнал, поиск | [map/DOCS.md](map/DOCS.md) |

## 3. Что меняю → куда идти
| Задача | Файлы |
|---|---|
| Добавить приложение | `src/content/apps.ts` (тип `AppId`, запись в `APPS`, цвет в `GLOW`); пара страниц `src/app/(en)/<адрес>/page.tsx` и `src/app/[lang]/<адрес>/page.tsx` (образец — `zehoze`); ключи `<id>.tag, desc, h1, s1–s3, f1t…f4d` во всех 24 файлах `src/locales/`; значок `public/img/<id>.webp` и `.png` 256×256; фон экрана `.screen-<id>` в `src/app/globals.css`; строка в `APP_POLICIES` (`src/components/InfoPages.tsx`); экран телефона — общий, со звуковой волной (`src/components/AppScreen.tsx`; не подходит по смыслу — своя ветка, как у `zehoze`); название страницы в списке `tools/map/notes.json`; строка в таблице `CLAUDE.md` и в срезе (раздел 1); блок проекта в коридоре. Карта сайта и метки магазинов обновятся сами. Тестировщики Android — отдельной строкой ниже, только когда в Google Play заведён закрытый тест |
| Лендинг или бот на главной | `src/content/showcase.ts`, картинка в `public/img/landings/` (webp 640×640, до 80 КБ) или `public/img/bots/`; заменить картинку — положить файл под тем же именем, код не трогать. Текст карточки — ключ из поля `desc` в `showcase.ts` (например `b.mc`), значение — в 24 словарях; названий ботов и лендингов в словарях нет |
| Текст на сайте | найти ключ: `grep -n '<слово>' src/locales/ru.json`; все языки: `grep -n '"<ключ>"' src/locales/*.json`. Меняется смысл — править все 24 файла; правится формулировка одного языка — только его файл. Новый ключ — сразу во все 24, рядом с родственными. Проверка словарей: `node -e "const fs=require('fs'),d='src/locales/';const n=fs.readdirSync(d).map(f=>Object.keys(JSON.parse(fs.readFileSync(d+f))).length);console.log(new Set(n).size===1?'ok: '+n.length+' файлов по '+n[0]+' ключей':n)"` |
| Метки «в магазине / на проверке / скоро» | статус магазинов — сам: `scripts/store-status.mjs` → `src/content/store-status.json`; «на проверке» — флаг `review` в `apps.ts`; вид значков — `src/components/StoreBadges.tsx` |
| Страница приложения | `src/components/AppPage.tsx`; экран телефона — `AppScreen.tsx`; значки «Что внутри» — `FeatureIcon.tsx`; раздел о данных Google — `src/content/official.tsx` (флаг `google` в `apps.ts`) |
| Главная | `src/components/HomePage.tsx` |
| Шкура сайта — еле заметная живая вселенная за всеми страницами | видео `public/bg/universe.mp4` и кадр `universe.jpg`; когда и где показывать — `site.js` («The skin of the site»); вид и яркость — `.skin` в `globals.css` (`.skin.on{opacity}`); переснять — скрипт на мосту `/data/projects/ecosystem/bgvideo/` |
| 3D-платформа — вселенная-игра на весь экран: вход с чёрной дыры первого экрана и с плашки в блоке «Кабинеты управления с ИИ» (главная), кнопка в карточке ИИ на «Услугах» | слова `cab.enter` (маленькая надпись под чёрным шаром), `cab.site3d` (плашка ниже), `cab.h`, `cab.p`, `cab.view` во всех 24 `src/locales/`; разметка — `HomePage.tsx`: ссылка `.hole` в `.hero` с надписью `.tap3d` (стрелочка и слова), нижняя плашка `Plate3D`, блок `#cabinet`; на «Услугах» — `ServicesPage.tsx` (`cab-link`, открывает `/cabinet/` в новой вкладке); вид надписи, плашки и ссылки — `globals.css` (`grep -n 'p3d\|\.hole\|\.tap3d\|\.dive'`). Любая ссылка с `data-cab`: по нажатию `site.js` («The 3D platform») сначала «втягивает» — чёрный шар `.dive` растёт из дыры на весь экран (`dive`, 0,54 с; при «без анимации» пропускается), потом открывает слой `.cab-game` с рамкой `/cabinet/?lang=…&embed=1` на весь экран (полный экран браузера, на iPhone — слой поверх страницы), включает звук этим же нажатием (`window.__mxAudio`), закрывает по `mx:close` от крестика, по «Назад» и Esc, шлёт `mx:vis:0/1`. Сама вселенная — готовые файлы `public/cabinet/` (3D, 24 языка, цифры выдуманные), руками не править: собираются на мосту `build.py --site` (`/data/projects/ecosystem/README.md`): показ на 70 секунд: 10 с полёта издалека через большой интернет и минута про нашу систему (сам идёт дальше через 3 с после руки), нейросетевой вид наших объектов (формы, оболочки, отростки), полоса показа внизу, облачко у объекта (сворачивается через 4 с), подсказка жестами в начале, финал с отлётом и сингулярностью, чёрная дыра, проходы, сфера Multiodix и общая библиотека, дальний космос (чужие галактики, дата-центры, деньги, блокчейн, даркнет, трубы, «это вы»), приближение к точке — `src/site/show.js`; крестик и четыре кнопки (показ, музыка, подписи, вся система) — `src/site/layer.js`; вид — `layer.css`; слова — `ui.json`; картинка — `poster.mjs`. Шрифты берёт из `public/fonts/*-v2.woff2`: сменилась версия — пересобрать |
| Приложение Multiodix — вселенная как отдельное приложение и подключение своих миров по API | карточка и страница `/universe/` — `src/content/apps.ts` (id `universe`), слова `universe.*` в `src/locales/`; кнопка «Открыть в браузере» под значками магазинов — поле `web` в `apps.ts`, слово `btn.web`, нырок из чёрной дыры перед переходом — `data-dive` в `src/client/site.js`; веб-версия приложения `public/app/` — готовая сборка из `aodess/multiodix-app` (`npx expo export -p web`, копия `dist/` + `index.html` в `worlds/`, `connect/`, `settings/`); справочник миров и формула пространства — `aodess/multiodix-universe` (`api/`, живой адрес api.multiodix.com, Cloudflare) |
| Планета с технологиями на главной | добавить или убрать плашку, цвет, порядок — `src/content/tech-icons.ts` (число плашек делится на 3) и значок `<symbol>` в `public/img/tech.svg` (потом `TECH_SPRITE` `?v=` +1); размеры и вид — `src/app/globals.css` (`grep -n 'tech-'`); вращение, палец, наклон — `src/client/site.js` (`grep -n 'Technology orbit'`), планета — `createTechGlobe` там же; разметка — `src/components/TechCarousel.tsx`. На другие страницы не влияет |
| Плашка первого экрана и кнопка «Разработка» в тексте | `hero.kicker` (строка), `hero.tags` (услуги через вертикальную черту), кнопка — `sv.nav` в `HomePage.tsx` (класс `inl`); подписи «часть наших проектов» под разделами — `apps.note`, `landings.note`, `bots.note` (класс `sec-note`) |
| Язычок доступности (справа; на иврите, арабском и фарси — слева) | разметка — `SiteTools.tsx` (`.a11y-edge` прячет невидимую часть, чтобы страница не расширялась вбок), вид — `globals.css` (`grep -n a11y-tab`) |
| Табличка «Мы запоминаем язык и настройки» внизу | тексты `ck.text`, `ck.ok`, `ck.more` во всех 24 `src/locales/*.json`; разметка — `src/components/SiteTools.tsx`; показ и память (`mx-note`) — `src/client/site.js`; вид — `#note` в `src/app/globals.css`. Согласие не спрашивает: хранится только нужное сайту. Появится статистика или куки — нужны кнопка отказа и новая политика (`pp.site.p`) |
| Поведение в браузере: анимации, меню, карусели | только `src/client/site.js` (`grep -n '<data-атрибут или класс>' src/client/site.js`). Компоненты с `"use client"` не добавлять |
| Цвета и темы | переменные тем в `src/app/globals.css`, список тем `src/lib/themes.ts`, панель доступности `src/components/SiteTools.tsx`. Новый цвет — переменной во все 6 тем |
| Шрифты | `src/lib/fonts.ts`, `scripts/build-fonts.py`, `public/fonts/` |
| Языки: новый язык, направление письма, автоопределение | `src/lib/locales.ts`, `src/locales/<код>.json`, `src/lib/fonts.ts` (`PRELOAD`), `src/lib/lang-detect.ts`, меню — `LanguageSwitcher.tsx` |
| Политики, условия, поддержка | общая политика и доступность — `src/components/InfoPages.tsx`; политика приложения — `LegalPage.tsx`; простые страницы — `DocPage.tsx` + `src/content/legal/*.html`; что подтягивается само — `scripts/fetch-legal.mjs` |
| Услуги и сроки | `src/components/ServicesPage.tsx`, ключи `sv.*` |
| Тестировщики Android | кнопку «Стать тестировщиком» рисует `src/components/HomePage.tsx`, пока приложения нет в Google Play и для него есть запись в `TESTER_PAGES` или `EXTERNAL_TESTER_PAGES` (`apps.ts`); страница — `src/components/TesterPage.tsx` и пара `<адрес>/testers/page.tsx`; приём заявок — список `TESTER_APPS` в проекте DZVIN (`docs/map/LINKS.md`) |
| Перенос аккаунта ZigZug | `src/components/ZigzugTransfer.tsx`, `src/content/zigzug-transfer.json`, `src/app/(en)/zigzug/` |
| Поиск и индексация | `src/app/sitemap.ts`, `src/app/robots.ts`, `src/lib/metadata.ts`, `scripts/finish-build.mjs`; правила и консоли — `docs/SEARCH.md` |
| Шапка «орбита» (знак слева, кнопки справа, планеты-разделы, комета, язычок «назад») | разметка — `SiteHeader.tsx` (список планет `PLANETS`; кнопки верхнего ряда — `.hacts`: язык `LanguageSwitcher.tsx`, «Новости технологий» → канал `NEWS_CHANNEL` в `src/lib/site.ts`; новую кнопку — туда же классом `hchip`; куда ведёт язычок назад — `back`); подписи `nav.*` в 24 словарях (короткая на телефоне — `nav.news.s`); вид — `globals.css` («header: a planet's horizon», высота — `--h-all`, `--h-row`; сложенная дуга — `--e1`, `--d1`: от верхних углов, названия под планетами, стрелка «наверх» `.htop` / `nav.top`); движение — `site.js` («Orbit header»); возврат в ту же точку главной — `site.js` («Back to the very point», ссылки с `data-home`/`data-back`). Шапка одна на всех страницах, в том числе в политиках и поддержке |
| Картинка первого экрана (чёрная дыра с кольцами, слова, искры к планетам шапки) | `src/client/site.js` («Hero animation»): чёрная дыра — `makeHole` (диск и шар рисуются один раз) и кусок «the black hole» в `draw` (там же кольца, падающие в дыру); надпись под шаром: её место, отход от текста на узком экране (`--fs`) и приглушение приветствий за ней — `placeCap`; кольцо у шара — в `draw`; кольца — `RINGS`, места слов — `SLOTS`, слова — `WORDS`, сколько держится слово — `WORD_SECONDS`; изгиб общий с шапкой — `EDGE`, `SAG`. Поверх дыры лежит ссылка `.hole` (вход в 3D-платформу): её место — переменные `--hx`, `--hy`, `--hr`, которые ставит `resize()`; запасные значения и узкий экран компьютера (861–1160 px) — `globals.css` рядом с `.hole` |
| Шапка, подвал, контакты | `SiteHeader.tsx`, `SiteFooter.tsx`, `src/lib/site.ts` |
| Скорость и сборка | `scripts/finish-build.mjs`, `next.config.ts`, `README.md` → «Speed rules» |

Задачи нет в таблице — после работы добавить строку.

## 4. Где что живёт снаружи
- Выкладка: GitHub Pages из `main` (`.github/workflows/pages.yml`), перед ней Cloudflare (зона `multiodix.com`). Railway не используется.
- Ключей и нейросетей у сайта нет. Настройки сборки: `SITE_URL`, `BASE_PATH` (не секреты).
- Почта поддержки и Telegram — константы в `src/lib/site.ts`.

## 5. Несколько агентов сразу → [map/LANES.md](map/LANES.md)
## 6. Связи с другими проектами → [map/LINKS.md](map/LINKS.md)
## 7. Правила, которые нельзя забыть (полный список — `CLAUDE.md`)
- Ничего не убирать и не менять сверх задачи без слова владельца.
- Всё, что добавляется для одного языка, добавляется для всех 24.
- На сайте только компания Multiodix; метки «Production» и «Pre-production» — английские на всех языках.
- Шрифты не должны прыгать, сайт не должен тормозить: браузерный код — только в `site.js`.
- Запись о каждой работе — в начало `docs/JOURNAL.md`; в `CLAUDE.md` журнал не писать.
- Срез «Сейчас» и таблицу приложений правит тот, кто добавил или изменил приложение.
- Новый файл кода начинается строкой-комментарием «что он делает». Страницы-обёртки в `src/app/` комментария не требуют: они описаны одной строкой на папку в `tools/map/notes.json`.
