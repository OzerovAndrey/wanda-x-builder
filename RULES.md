# RULES — правила дизайн-системи Wanda-X і Wanda-X Builder

Єдиний звід правил для дизайнерів, розробників і AI-агентів. Якщо правило тут суперечить макету, питання піднімається до команди ДС. Мовчки обходити правило не можна.

## 1. Джерела правди

| Що | Де | Доступ |
|---|---|---|
| Компоненти, варіанти, композиція | Figma «WandaX» `3MbdWPLOGBjBj92Y3EnPYN` | читання |
| **Актуальні токени** | GitLab `git.slygods.com/ys/design/wanda-x` | **тільки читання. Ніяких комітів, гілок, MR** |
| Документація та код Builder | GitHub `OzerovAndrey/wanda-x-builder` | робочий репозиторій |

Токени в Builder тільки імпортуються з GitLab. Вручну їх не правимо. Якщо значення у Figma і GitLab розходяться, правим вважається GitLab, а розбіжність записується в `docs/decisions/`.

## 2. Токени

1. Шари токенів (Tokens Studio, GitLab `ys/design/wanda-x`):
   - **Product** (бренд, моди MB · SC · BB · XON): `core` (13 насінних кольорів на мод, тільки джерело) → `map` (шкали, які генерують модифікатори: `bg/default/100…`, `accent1/default/200…600`, `…alpha/*`) → `cstm/*` (кастомні значення бренду).
   - **Theme** (моди Default · Inverse): `alias` (семантика: `tt/*` для тексту, `bg/*`, `br/*`, `fg/*`) → `component` (`btn/*`, `input/*`, `modal/*`…).
   - **Deprecated не використовуємо:** `core/*` (brand60/30/10, grey, content, validation, brandPreset, white), `override/*`, `text/*`, `icon/*`, `background/*`, `fill/*` та інші з позначкою `$deprecated` (≈245 у component).
2. Компонент використовує **тільки Theme-токени** свого простору (`btn/*` для Button). На `core/*` напряму він не посилається. Колір тексту береться з `tt/*`. Винятки, які вже є у Figma (Footer, TabBar, Account/Notification), позначені як борг.
3. У коді токен стає CSS-змінною: `btn/accent/bg/start/default` → `--btn-accent-bg-start-default`.
4. Бренд перемикається через `data-brand="mb|sc|bb|xon"` на `<html>`, тема через `data-theme="default|inverse"`. Ці атрибути можна вкладати: inverse-блок усередині сторінки.
5. Hex, px і назви шрифтів у компонентах не хардкодимо. Усе береться через змінні.
6. Токени з модифікаторами (lighten/darken, alpha) рахуються в білді через `@tokens-studio/sd-transforms`, як у фронті `wl-front-react-ys`. Вручну hex з Figma не переносимо.
7. Стан `active` у нових токенах замінюється на `selected`. У коді пропс називається `selected`.

### Бренди

| Код | Бренд | Default | Inverse | Шрифт text / heading | Вага heading |
|---|---|---|---|---|---|
| MB | Mr.Bet | Light | Dark | Inter / MrBet | 900 |
| SC | SpinCity | Light | Dark | Fira Sans / Fira Sans | 700 |
| BB | Bruce Bet | Dark | Dark | Open Sans / Open Sans | 700 |
| XON | Xon | Dark | Dark | Inter / Xon_028 | 900 |

Радіуси однакові для всіх брендів (4/8/12/16/24/full). Бренди відрізняються кольорами та шрифтами, а не формою.

## 3. Компоненти

1. **Інстанс, а не імітація.** Якщо елемент існує в ДС, використовується він. Перемальовувати його не можна.
2. Figma-властивості мапляться на пропси:
   - `Variant`, `Size` та інші variant-властивості → enum-пропс у camelCase (`variant="accent"`);
   - boolean → boolean-пропс або наявність контенту (`startIcon`);
   - instance swap → `ReactNode`-пропс;
   - slot → `children` або іменований слот;
   - `State` (Hover/Active/Focus/Disabled) → **CSS-стан**, не пропс. Винятки: `selected`, `checked`, `open`, `error`.
3. Розміри: `lg · md · sm · xs`. За замовчуванням `md`.
4. Кольорові варіанти: `accent1 · accent2 · accent3 · success(positive) · warning(attention) · danger(important) · info · default`.
5. Назви з помилками у Figma (Discription, Labes, Conten-block, Promocod, previev, stiky) у коді пишемо правильно. Мапінг зберігаємо в Code Connect.
6. Кожен компонент у Builder має: доку (`docs/components/<name>.md`), схему пропсів (для пісочниці та конструктора), демо-дані, сторі з усіма варіантами × 4 бренди × 2 теми.

## 4. Лейаути та breakpoint'и

| bp | 3xs | 2xs | xs | sm | md | lg | xl | 2xl | 3xl |
|---|---|---|---|---|---|---|---|---|---|
| px | 320 | 360 | 412 | 640 | 768 | 1024 | 1096 | 1288 | 1920 |
| Навігація | TabBar | TabBar | TabBar | TabBar | TabBar | TabBar | Sidebar | Sidebar | Sidebar |
| Header | 3xs | 2xs | 2xs | 2xs | 2xs | 2xs | xl | 2xl | 2xl |

- Сторінка будується як **Layout → Section → Blocks**. Layout сам обирає Header, Sidebar або TabBar і Footer за шириною.
- `Main Area` приймає тільки Section-и (або повноекранні блоки на кшталт Hero/Slider).
- Section = Heading + контент (карусель / сітка / таблиця) + Navigator опційно.
- Відступи беруться з `layout/paddingH/*`, `section/gap/*` і `section/paddingV/*`. Довільних значень бути не може.
- У токенах лише три розміри відступів, а breakpoint'ів дев'ять. Робочий мапінг (підтвердити з дизайнерами): `layout/paddingH` xs → 3xs–sm, md → md–lg, lg → xl–3xl; `section/gap` і `section/paddingV` xs → 3xs–lg, lg → xl–3xl (як у Figma Section: Breakpoint 3xs / xl).
- Дизайн і перевірка завжди йдуть парою: мобільний (3xs) і десктоп (xl).

## 5. Стиль і контент

- Тема за замовчуванням залежить від бренду (див. §2 «Бренди»): MB і SC світлі, BB і XON темні. Яскравий червоний (`danger/important`) лише для критичних станів і лічильників.
- Один Accent CTA на блок. Текст кнопки описує дію: «Deposit», «Play now», «Claim bonus».
- Бейдж або лічильник з нулем не показуємо.
- Заголовки використовують `fontFamily/heading` (heading/*), текст використовує `fontFamily/default` (text/*).
- Фони карток задаються лише градієнтами з `cstm/card/bg/*`.
- **Інтерфейс самого Builder** (шапка, сайдбар, сторінки, пісочниця) будуємо строго за [`docs/ui-guidelines.md`](docs/ui-guidelines.md). Це обов'язково для кожної нової сторінки й кожного компонента.

## 6. Доступність

- Контраст тексту за WCAG AA. Для кожного бренду перевіряється автоматично в CI.
- Усі інтерактивні елементи працюють з клавіатури й мають видимий фокус.
- Modal, Dropdown і Tooltip отримують фокус-трап, закриваються по Esc і мають aria-атрибути (через Radix).
- Анімації поважають `prefers-reduced-motion`.

## 7. Робота з репозиторіями

- GitLab `wanda-x`: **тільки читання**. Ніяких push, гілок, MR і коментарів.
- GitHub `wanda-x-builder`: зміни йдуть через гілку та PR. Документація послідовна: `docs/NN-*.md`, рішення фіксуються в `docs/decisions/NNN-*.md`, хронологія в `CHANGELOG.md`.
- Будь-яка зміна токенів або компонентів у Figma оновлює відповідний `docs/components/*.md`.
