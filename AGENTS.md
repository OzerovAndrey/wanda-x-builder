# Wanda-X Builder

Робочий репозиторій — GitHub OzerovAndrey/wanda-x-builder. GitLab і Figma тільки для читання.
Після клонування виконай `npm ci`. Для розробки — `npm run dev`, для перевірки — `npm run build`.
Працюй в окремій гілці й відкривай PR. Не редагуй `tokens/` вручну або результати збірки в `src/generated/` і `dist/`.

## Де працювати

- Новий компонент: перевір опис у `docs/components/`, Figma та доступні токени. Реалізація живе в `src/components/<Name>/`, пісочниця в `src/pages/<Name>Page.tsx`.
- Порядок сторінок Figma задає `src/lib/groups.ts`. Перегляд Components використовує `src/figma/Inspector.tsx` для прев’ю й властивостей та `src/pages/TokenRelations.tsx` для токенів вибраного варіанта. Збірка включає всі активні групи токенів.
- Каталог: назви й описи беруться з `docs/components/README.md`, таблиці з файлів компонентів. Після змін Markdown запусти `npm run catalog`. Категорії в `src/lib/groups.ts`, англійські підписи в `src/pages/Components.tsx`.
- Оболонка: `src/App.tsx`, `src/app.css`, `src/lib/i18n.ts`. Ресурси: `docs/libraries.md` та `docs/icons.md`.
- Перед PR перевір обидві мови, чотири бренди, обидві теми, клавіатуру й відповідність макету. Онови `CHANGELOG.md`.

Спершу прочитай `RULES.md` у корені репозиторію. Деталі конкретного компонента лежать у `docs/components/<name>.md`. Завантажуй тільки потрібні файли.

**Будь-яка зміна інтерфейсу Builder (нова сторінка, компонент, пісочниця) має відповідати `docs/ui-guidelines.md`.** Прочитай цей файл перед роботою над оболонкою.

## Швидка карта

- **Figma**: `3MbdWPLOGBjBj92Y3EnPYN`. Сторінки ATOMS (23), MOLECULES (10), ORGANISMS (9), PAGES (37). ~70 наборів, ~800 варіантів.
- **Токени**: GitLab `git.slygods.com/ys/design/wanda-x` (`origin/main`), ТІЛЬКИ ЧИТАННЯ. Product (бренди MB Mr.Bet / SC SpinCity / BB Bruce Bet / XON Xon): `core` seed → `map` шкали → `cstm`. Theme (Default/Inverse): `alias` (`tt/*`, `bg/*`, `br/*`, `fg/*`) → `component`. Default = Light у MB/SC, Dark у BB/XON.
- **Deprecated** (`core/*`, `override/*`, `text/*`, `icon/*`, `background/*`, `fill/*`, ≈245 component) не використовувати. Перелік змін: `docs/02-gitlab-tokens-reconciliation.md`.
- **Breakpoints**: 3xs 320 · 2xs 360 · xs 412 · sm 640 · md 768 · lg 1024 · xl 1096 · 2xl 1288 · 3xl 1920. Sidebar з xl, TabBar нижче.
- **Збирання сторінки**: `Layout/<bp>` → слот `Main Area` → `Section` (Heading + Layout-слот + Navigator) → блоки (Thumb-каруселі, Cards, Slider, Table).

## Як працювати

### Малювати у Figma
1. `create_session` на файлі, далі `search_design_system`.
2. Беремо інстанс реального компонента (`importComponentSetByKeyAsync` / `getMainComponentAsync().createInstance()`), налаштовуємо через `setProperties`.
3. Для повної сторінки вставляємо інстанс `Layout/<bp>` і кладемо Section-и в `Main Area`.
4. Ручне малювання допустиме лише як крайній випадок. Тоді кольори й розміри тільки через змінні Theme.

### Писати код
1. Компонент читає лише CSS-змінні Theme (`--btn-accent-bg-start-default`).
2. Мапінг пропсів: variant → enum, boolean → boolean/наявність, instance swap → ReactNode, slot → children, State → CSS-стан (див. RULES §3).
3. Кожен компонент має доку, схему пропсів і stories: усі варіанти × 4 бренди × 2 теми.

### Документувати
- Шаблон файлу компонента: заголовок → рівень/сторінка → призначення → набори (Node, варіанти, таблиця властивостей, анатомія, вкладені, токени, типографіка) → використання → API у коді → правила → відкриті питання.
- Новий компонент: новий файл і рядок у `docs/components/README.md`.

## Часті помилки
- Посилатися на `core/*`, `override/*` або інший deprecated-токен замість Theme/`tt/*`.
- Вважати, що тема за замовчуванням темна (у MB і SC вона світла).
- Називати стан `active` замість `selected`.
- Робити Hover або Disabled пропсом.
- Хардкодити відступи секцій замість `section/*` і `layout/paddingH/*`.
- Писати в GitLab `wanda-x`. Він тільки для читання.
