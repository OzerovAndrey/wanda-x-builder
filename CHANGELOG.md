# Changelog

## 2026-12-18 — навігація
- Прибрано сторінку Images та її пункт у меню обома мовами.

## 2026-12-18 — структура репозиторію
- Інструкції перенесено в AGENTS.md. Меню й каталог використовують спільний реєстр пісочниць. Довідник можна оновити окремо через npm run catalog.

## 2026-12-18 — каталог і Divider
- Пошук за назвою й призначенням у семи категоріях. Таблиці властивостей формуються з docs/components під час збірки.
- Divider з інтерактивними властивостями, прикладом JSX та порівнянням брендів.

## 2026-12-17 — asset library select
- Бібліотеки асетів підключаються напряму з Figma: нічого не копіюється на сайт. Builder читає опубліковані компоненти бібліотеки у браузері через особистий токен Figma (зберігається лише в браузері). Dynamic — Icons 2.0 і Images — Library є в списку, будь-яку іншу можна підключити за посиланням. Файли 3D-іконок із сайту прибрано.
- Бібліотеки асетів у сайдбарі: «Підвантажити бібліотеку…» і список підвантажених з галочкою. Додано Dynamic — Icons 2.0 (170 3D-іконок, своя версія для кожного бренду) і сторінку Images. Вибір іконки в пісочниці бере іконки з усіх підвантажених бібліотек. Синхронізація: GitHub Action «Sync asset libraries from Figma».
- У сайдбарі є селект «Asset library». Поки доступна Static — Icons, а Dynamic — Icons 2.0 та Images — Library позначені «скоро». Вибір іконок у пісочниці бере іконки з обраної бібліотеки.

## 2026-12-17 — full-width layout restored
- Обмеження 1440px скасовано, макет знову на всю ширину.

## 2026-12-17 — UI guidelines, spacing values
- Усі правила інтерфейсу Builder зібрано в `docs/ui-guidelines.md`; посилання з RULES.md і скіла wanda-x.
- Значення відступів стоять одразу біля смужок.

## 2026-12-17 — EN/UK interface, select chevrons, brand names
- Builder UI is English by default with an EN/UK switch (saved in the browser).
- Select chevrons are custom and sit 16px from the edge, not flush; number field has more right padding.
- Brand switcher shows only full names (Mr.Bet, SpinCity, Bruce Bet, Xon).

## 2026-12-17 (звірка з GitLab)
- Додано `docs/02-gitlab-tokens-reconciliation.md` і ADR `docs/decisions/001-tokens-source.md`.
- RULES §2: нова архітектура токенів (core → map → cstm, alias `tt/*` → component), deprecated-групи, таблиця брендів зі шрифтами й темами; §4: мапінг breakpoint → розмір відступів; §5: тема за замовчуванням залежить від бренду.
- Аудит: оновлено розділ токенів і відповіді на відкриті питання.
- Компоненти: позначено deprecated і неіснуючі токени (14 файлів), переписано токени Tabs, оновлено Menu (label, selected), Sidebar, Footer, Table.
- Скіл: нові шари токенів і часті помилки.

## 2026-12-17
- Бібліотека іконок з Figma «Static — Icons»: компонент `<Icon name="…" />`, сторінка «Іконки» у Foundations (пошук, копіювання коду), пошуковий вибір іконки в пісочниці Button, стрілка кнопки тепер з бібліотеки. Синхронізація: `npm run icons:sync` або GitHub Action (потрібен секрет `FIGMA_TOKEN`). Перша повна синхронізація: 662 іконки.
- Фавікон і лого у вигляді літери X. Сторінки Foundations за структурою Ant Design: секції з описами і «На цій сторінці» справа; без технічних назв токенів.
- Сторінка «Кольори» у стилі Ant Design: колонки палітр зі смугами й простими назвами, без технічних назв токенів.
- Прибрано сторінку «Огляд» і підписи груп у сайдбарі, сайт відкривається одразу на Button.
- Оболонка Builder у легкому стилі: світлий фон, заокруглені картки, мʼякі тіні, пастельні акценти (орієнтири Material 3 і Ant Design). Компоненти Wanda-X лишаються на своїх токенах.
- Перший прототип Builder (Vite + React + TS): Foundations і компонент Button, перемикач брендів MB/SC/BB/XON і тем Default/Inverse. Деплой на GitHub Pages.
- Токени імпортуються знімком з GitLab (`tokens/`, коміт `1dc1f73`) і генеруються в CSS-змінні через Style Dictionary + sd-transforms. Deprecated не потрапляють у CSS.
- Зафіксовано назви брендів (MB/SC/BB/XON) і аудиторію (внутрішня команда).
- Створено базу знань: README, глосарій, аудит Figma-файлу Wanda-X.
- Описано 42 набори компонентів (atoms, molecules, organisms) у `docs/components/`.
- Додано `RULES.md` і інструкції з роботи з дизайн-системою.
