# 01. Аудит дизайн-системи Wanda-X у Figma

_Дата: 2026-12-17 · Джерело: Figma-файл «WandaX» (`3MbdWPLOGBjBj92Y3EnPYN`) · Статус: перший прохід, тільки читання_

## 1. Структура файлу

Файл побудований за Atomic Design:

| Рівень | Сторінок | Компоненти (набори варіантів) |
|---|---|---|
| ATOMS | 23 | Accordion, Badge (Counter/Indicator/Default), Button, Checkbox, Chip, Divider, Dropdown, Empty, Image (Single/Multi), Input/TextArea, Link, List, Menu, Navigator, Progress (Default/Circle/Segmented), Radio (+Card), Scrollbar, Segmented, Spinner, Status, Switch, Timer, Tooltip |
| MOLECULES | 10 | Datepicker, Quick pay, Heading, Navigation, Notification, Modal (Default/Custom), Slider/Banner, Table (10 наборів), Tabs, Thumb (Default/Simple/Provider/Random) |
| ORGANISMS | 9 | Account, Balance details, Cards (19 наборів), Footer, Header (6 розмірів), Layout, Sidebar, Section, Tabbar |
| PAGES | 37 | Home, Gamehall, Tournaments, Lottery, Shop, Loyalty, Cashbox, Profile, Authorization, 403/404/500 тощо. Позначка 💚 = готова сторінка, 💜 = під питанням |

Разом приблизно **70 наборів компонентів і близько 800 варіантів**. Найбільші: Button (144), Badge/Default (84), Status (48), Timer (24), Table/Cell [T] (21), Modal/Default (20).

Підключені бібліотеки: WandaX (сам файл), Static Icons, Dynamic Icons 2.0, Flags, Images, Payment Methods, Providers.

## 2. Токени та мультибрендинг

Дві колекції змінних Figma:

| Колекція | Змінних | Моди | Роль |
|---|---|---|---|
| **Product** | 429 (365 color, 59 number, 5 string) | **MB, SC, BB, XON**: 4 бренди | Бренд-шар: примітиви (`core/brand60/30/10`, `core/grey`, `core/content`, `core/validation`), шрифти, розміри шрифтів і line-height, радіуси, семантика (`fg`, `bg`, `accent1-3`, `success/warning/danger/info`, у кожної є default та inverse) та `override/*` для окремих компонентів бренду |
| **Theme** | 1279 (800 color, 478 number) | **Default, Inverse** | Компонентний шар: `btn/*`, `input/*`, `tabs/item/*`, `table/*`, `modal/*`, `spacing`, `layout/paddingH`, `section/gap`… Майже всі (823) значення є аліасами на Product |

> **Оновлено після звірки з GitLab (2026-12-17).** Опис Product вище відповідає тому, що видно у Figma, але в джерелі правди (GitLab) архітектура інша. Актуальна картина:
>
> - `<brand>/core.json`: 13 «насінних» кольорів на мод (`default.{bg,fg,disabled,accent1-3,success,warning,danger,info,gold,silver,bronze}` + те саме для `inverse`).
> - `<brand>/map.json`: шкали, згенеровані модифікаторами Tokens Studio (`bg.default.100…`, `accent1.default.200…600`, `…alpha.*`). **Усі `core/*` (brand60/30/10, grey, content, validation, brandPreset, white) — deprecated.**
> - `<brand>/custom.json`: група `cstm/*`. **Усі `override/*` — deprecated.**
> - Theme: новий семантичний шар `tt/*` (текст) поряд з `bg/*`, `br/*`, `fg/*`; старі `text/*`, `icon/*`, `background/*`, `fill/*` — deprecated.
>
> Актуальний ланцюжок: `tt/primary` → `fg/default/100` → модифікатор від `default.fg` бренду. Детально: [02-gitlab-tokens-reconciliation.md](02-gitlab-tokens-reconciliation.md).

Отже, **бренд = мод колекції Product**, а **Default/Inverse = мод колекції Theme**. Що саме означає Default, залежить від бренду: MB і SC світлі, BB і XON темні (див. RULES §2). У коді це лягає на CSS-змінні: `[data-brand="sc"]` × `[data-theme="inverse"]`.

Стилі: 22 текстові (`heading/3xl…xs`, `text/lg…` з варіантами Strong/Stronger), 33 ефекти (`boxShadow/*` і окремі тіні компонентів), 64 стилі заливки.

## 3. Компоненти: як влаштовані властивості (приклад Button)

- Variant: Accent / Primary / Secondary / Text / Link / Static
- Size: lg / md / sm
- State: Default / Hover / Active / Disabled (у коді це CSS-стани, а не пропси)
- Only Icon: True/False
- Boolean: лівий значок, правий значок, Badge, Arrow, Label; instance swap для іконок

Висновок для коду: Figma-властивості майже один в один переходять у пропси React (`variant`, `size`, `iconOnly`, `startIcon`, `endIcon`, `badge`). Стани Hover/Active/Disabled стають CSS-станами та `disabled`.

## 4. Лейаути та breakpoint'и

Сторінка Layout містить 9 компонентів-каркасів із **нативним Figma-слотом `Main Area`**:

| Breakpoint | Ширина | Каркас |
|---|---|---|
| 3xs | 320 | TabBar + Header/3xs + Main Area + Footer/3xs |
| 2xs | 360 | TabBar + Header/2xs + Main Area + Footer/3xs |
| xs | 412 | те саме |
| sm | 640 | + Footer/sm |
| md | 768 | + Footer/md |
| lg | 1024 | + Footer/lg |
| xl | 1096 | **Sidebar/Desktop** + Wrapper (горизонтально) |
| 2xl | 1288 | Sidebar + Wrapper |
| 3xl | 1920 | Sidebar + Wrapper |

До lg включно навігація мобільна (TabBar знизу), з xl з'являється бічна панель Sidebar.
Сторінки збираються так: Layout/<bp> → у слот кладуться Section (Heading + контент + Navigator) → у секціях лежать картки, каруселі Thumb, банери.

На сторінці Home понад 3 600 інстансів. Найчастіше трапляються Image, Thumb/Default, Button, Link, Navigation/Item, Heading, Divider, TabBar/Item, Navigator, Card/Sport, Card/Winning-now, Timer. Це і є «будівельні блоки» для майбутнього конструктора.

## 5. Що це означає для продукту

1. Токени вже мають правильну двошарову архітектуру (бренд → компонент). Їх можна експортувати автоматично, без ручного перенесення.
2. Слот `Main Area` і секції це готова модель для конструктора: **Layout → Sections → Blocks**.
3. Пропси компонентів чисті й послідовні, тому їх можна описати схемою, а з неї генерувати панель налаштувань у пісочниці та конструкторі.

## 6. Відкриті питання до команди

- ~~Що означають MB, SC, BB, XON?~~ Відповідь: MB = Mr.Bet, SC = SpinCity, BB = Bruce Bet, XON = Xon (див. глосарій). Чи будуть нові бренди — відкрито.
- ~~Inverse: світла тема чи інвертовані блоки?~~ Відповідь із GitLab: залежить від бренду (MB/SC: Default = Light, Inverse = Dark; BB/XON: обидва Dark).
- ~~Token Studio чи Figma Variables?~~ Відповідь: Tokens Studio, джерело правди — GitLab `ys/design/wanda-x`.
- Іконки (Static / Dynamic 2.0): чи є SVG-експорт, хто його підтримує?
- Сторінки 💜 (Races, Strip): включати в перший реліз?
- ~~Хто цільовий користувач конструктора?~~ Відповідь: поки що лише внутрішня команда.
