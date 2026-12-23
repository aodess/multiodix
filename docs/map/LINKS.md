# multiodix.com — связи с другими проектами

Назад: [карта проекта](../MAP.md). Список проектов и общие готовые решения: `aodess/corridor` → `README.md`. Чужие проекты — только читать, открывать сразу указанный файл.

## Что сайт берёт у других
| Что | Откуда | Точка |
|---|---|---|
| Описание приложения для карточки | проект приложения | у ZeHoze — `aodess/depo` → `docs/STORE.md`; у остальных — их карточки магазинов и входные документы |
| Значок приложения | проект приложения | значок из его `assets/` → `public/img/<id>.webp|png`, 256×256 |
| Политика, условия, поддержка приложений со своим сервером | сервер приложения | Dating Games — `datinggames.multiodix.com/privacy|support`; ZeHoze — `zehoze.multiodix.com/privacy|terms|support`; WorldTalk (тестировщики) — `worldtalk.multiodix.com/testers.html` |
| Условия CHUYOU с актуальными ценами (подтягиваются при каждой сборке) | сервер CHUYOU | `scripts/fetch-legal.mjs` → `src/content/legal/chuyou-terms.html` |
| Кабинет управления `public/cabinet/` | проект «Экосистема» на мосту | `/data/projects/ecosystem/` → `build.py --site` → `site_patch.py` |
| Статус «приложение вышло» | App Store и Google Play | `scripts/store-status.mjs` (при каждой сборке) |
| Приём заявок тестировщиков | DZVIN (`aodess/dzvin`) | `server/server.js` → `TESTER_APPS` |
| Страница переноса профиля ZigZug из Telegram в приложение | ZigZug (`aodess/zigzug-app`, `aodess/zigzug`) | тексты и идентификаторы — `src/content/zigzug-transfer.json` |

## Что зависит от сайта снаружи
- **Магазины.** В карточках App Store и Google Play стоят адреса политик и поддержки на этом сайте (`/chuyou/privacy/`, `/worldtalk/privacy/`, `/dzvin/privacy/`, `/ride/privacy/` и страницы поддержки). Эти адреса менять нельзя.
- **Проверка Google.** Раздел о данных Google на страницах приложений (`src/content/official.tsx`) — текст, который проверяет Google; менять только вместе с настройками входа приложения.
- **Коридор.** Рабочими считаются проекты, которые стоят на этом сайте. Добавил или убрал карточку приложения, лендинга или бота (`apps.ts`, `showcase.ts`) — поправь список в `aodess/corridor` → `README.md`.
- **Почта и контакты.** `support@multiodix.com` и Telegram поддержки из `src/lib/site.ts` стоят во всех приложениях; смена здесь = смена везде.
