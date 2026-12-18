# 02. Звірка токенів GitLab ↔ документація Wanda-X Builder

_Дата: 2026-12-17 · Джерело: локальний клон `ys/design/wanda-x` (гілка `design/menu`, коміт `cf43fea` від 14.12, на 10 комітів попереду `origin/main` від 11.12) · Порівнювалось з: `wanda-x-builder` main (`docs/01-figma-ds-audit.md`, `docs/components/*`, `RULES.md`, `docs/00-glossary.md`, skill) · Режим: тільки читання, у GitLab-клоні нічого не змінено_

## 1. Що збігається

- Колекції/групи: **Product** (моди MB · SC · BB · XON) і **Theme** (Default · Inverse). Figma collection id `80959:47` / `80959:48`.
- Кількість: Product = `map` 325 + `custom` 104 = **429** (365 color) — точно як в аудиті. Theme = `alias` 167 + `component` 1228 = 1395 = **1279 змінних + 116 стилів** — теж збігається.
- Усі 4 бренди мають ідентичний набір шляхів (різняться лише значення). Добре для коду.
- Компонентні токени, які згадані в доках, здебільшого існують: **233 посилання OK**. `layout/paddingH`, `section/gap|paddingV`, `btn/<variant>/bg/start|end/<state>`, `cstm/card/bg/*`, `*/paddingH|V` — на місці.
- Текстові стилі: `text/{xs,sm,md,lg}{,Strong,Stronger}` (12) + `heading/{xs…3xl}` (7) — як в аудиті.

## 2. Розбіжності (важливі)

### 2.1 Архітектура Product інша, ніж описано
Доки кажуть: примітиви `core/brand60/30/10`, `core/grey`, `core/content`, `core/validation`, плюс `override/*`.
Насправді в GitLab:
- `<brand>/core.json` — лише **13 «насінних» кольорів на мод**: `default.{bg,fg,disabled,accent1-3,success,warning,danger,info,gold,silver,bronze}` і те саме для `inverse.*` (set має статус `source`, у Figma не експортується).
- `<brand>/map.json` — шкали, згенеровані **модифікаторами Tokens Studio** (lighten/darken, hsl/lch; 221 токен на бренд): `bg.default.100…`, `accent1.default.200…600`, `accent1.default.on500.primary`, `…alpha.100/200` тощо.
- **Усі `core.*` (brand60/30/10, grey, content, validation, brandPreset, white, borderRadius) — `$deprecated`**: 159–161 з 325 токенів map.
- `<brand>/custom.json` — нова група **`cstm.*`** (54); **усі 50 `override.*` — deprecated**.

→ Наслідок для Builder: токени з модифікаторами Figma «запікає» сама, а в коді їх треба рахувати (`@tokens-studio/sd-transforms`, як це вже робить фронт `wl-front-react-ys`). Ручне перенесення hex не підходить.

### 2.2 Семантичний (alias) шар змінився
- Новий шар тексту **`tt.*`** (`tt.primary/secondary/tertiary/disabled`, `tt.accent1-3`, `tt.onAccent1.weak|strong` …) замінює `text.default.*`, `text.brand.*`, `text.static.*`, `icon.default|static|brand.*`, `background.1…5`, `background.slate*`, `fill.*` — **усе це deprecated** (66 в `default/alias`, 32 в `inverse/alias`).
- Приклад ланцюжка в аудиті `text/default/primary → core/content/a90` **застарів обома кінцями**. Актуальний: `tt.primary → fg.default.100 → (модифікатор від) default.fg`.

### 2.3 Default/Inverse — це не «темна за замовчуванням»
У кожному бренді є токен `default.theme` / `inverse.theme`:

| Бренд | Default | Inverse | Шрифт text / heading | вага heading |
|---|---|---|---|---|
| MB | **Light** | Dark | Inter / **MrBet** | 900 |
| SC | **Light** | Dark | Fira Sans / Fira Sans | 700 |
| BB | Dark | Dark | Open Sans / Open Sans | 700 |
| XON | Dark | Dark | Inter / **Xon_028** | 900 |

→ RULES §5 «Темна тема за замовчуванням» хибне для MB і SC. Відкрите питання аудиту «Inverse — світла чи інвертовані блоки?» тепер має відповідь: залежить від бренду.

### 2.4 Посилання в доках на застарілі токени
| Документ | Застаріле (deprecated) |
|---|---|
| 01-figma-ds-audit | `core/content`, `core/content/a90`, `core/grey`, `core/validation`, `override/*`, `text/default/primary` |
| RULES | `override/*` (у §2.1) |
| button | `btn/tertiaryInvert`, `btn/textInvert` (+ `btn/neutralInvert`) |
| chip | `chips/inverted/*` |
| datepicker | `datepicker/weeks|months|selects` |
| dropdown | `dropdown/item/border/<state>` |
| header, layout | `maxWidth/content` |
| link | `link/static/*` |
| list | `list/bullet/*` |
| timer | `timer/color/*` |
| slider-and-banner | `override/slider/start|end` |
| account, sidebar | `menu/block/*`, `menu/color/*`, `menu/banner/*`, `blur/overlay`, `background/overlay` |

### 2.5 Посилання на токени, яких немає
- menu: ~~`menu/item/label/<state>`~~ — після оновлення main (1dc1f73) цей шлях знову правильний: `menu.item.label.default|hover|selected`.
- scrollbar: `scroll/fill/hover` → є лише `default` і `transparent`.
- cards: `cstm/card/overlay/*` → не існує.
- audit/RULES: `core/brand60/30/10` і `fg/bg/accent1-3…` як «примітиви» → див. 2.1.

### 2.6 Інше
- Відступи лейауту: `layout.paddingH` має лише **xs / md / lg**, `section.gap` і `section.paddingV` — лише **xs / lg**. Breakpoint'ів (320…1920) у токенах немає, вони живуть тільки у Figma. Треба зафіксувати мапінг bp → розмір токена.
- Радіуси однакові у всіх брендах (4/8/12/16/24/full), тобто бренди відрізняються кольорами й шрифтами, не формою.

## 3. Проблеми в самому GitLab-репо (тільки для інформації дизайнерам, ми їх не правимо)
- Невідстежуваний файл `tokens/default/component-1.json` (не в `tokenSetOrder`, не в git): старий експорт, де `table.position.*` замість `table.bullet.*` (коміт `cf43fea` «restore table.bullet tokens» якраз це повернув). Якщо його випадково закомітити, буде дубль.
- `.claude/CLAUDE.md` і `.claude/docs/tokens-format.md` у GitLab застаріли: описують лише MB/XON і файли `{core,override}.json`, а зараз 4 бренди і `{core,map,custom}.json`.
- Друкарські/дубльовані групи: `achievements` і `achivments`, `notification` і `notifications`, `chip` і `chips`.
- Багато deprecated, які ще не видалені: ~210 на бренд, 290 у Theme.

## 3a. Оновлення після синхронізації з GitLab (main 720b1be → 1dc1f73, 22 коміти)

Локальна папка тепер на свіжому `main` (тільки fetch + fast-forward, у GitLab нічого не писали).

- **accent1** у `core.json`: MB `{default.accent1}` → `#E06840`, SC `{default.accent1}` → `#FF8454`, BB `#E71F37` → `#F65F71`, XON без змін.
- **tabs** переписано: спільні параметри винесено на рівень `tabs.item.*` (`size.md|lg`, `gap`, `paddingH.md|lg`, `indicator`, `color.default|hover|selected|disabled`); у `tabs.item.navigation` `fill.*` → `bg.default|hover|selected|disabled`, додано `borderRadius`; `normal.content|border.*` прибрано. → Оновити `docs/components/tabs.md`.
- **menu**: `item.text.*` → `item.label.*`, стан `active` → `selected` (icon, bg). `menu.color|banner|block.*`, `menu.item.bg.default` → deprecated.
- **Нове**: `sidebar.color`, `sidebar.banner.br|color|bg`, `table.bullet.*`, `footer.logoHeight`.
- **Deprecated**: +43 (було 202, стало 245 у component): ще `list.bullet.*`, `profileMenu.*`, частина `tabs.item.navigation.*`, `notification.sticky.bg`.
- Стан `active` поступово замінюється на `selected` — варто так і назвати пропс у коді.

## 4. Що означають MB / SC / BB / XON
Підтвердив Andrew (2026-12-17):

| Код | Бренд | Сайт |
|---|---|---|
| MB | Mr.Bet | https://mr.bet/ |
| SC | SpinCity | https://6spincity.global/ |
| BB | Bruce Bet | https://4brucebet.club/ |
| XON | Xon | https://xon.bet/en-ca |

У токенах це видно з назв шрифтів (`MrBet` у MB, `Xon_028` у XON). Загальний проєкт/фронт називається **YS** (`ys/front/wl-front-react-ys`).

## 5. Що пропоную оновити в wanda-x-builder (після згоди Andrew)
1. Переписати розділ 2 аудиту й RULES §2 під архітектуру `core(seed) → map(шкали) → cstm` + `alias (tt/bg/br/fg…) → component`.
2. Виправити RULES §5 (тема за замовчуванням залежить від бренду), додати таблицю брендів зі шрифтами.
3. Замінити deprecated і неіснуючі токени в 14 файлах компонентів.
4. Додати ADR `docs/decisions/001-tokens-source.md`: імпорт з GitLab `origin/main` через `sd-transforms`, deprecated не використовуємо.
5. Додати мапінг breakpoint → `xs/md/lg` для layout/section.
