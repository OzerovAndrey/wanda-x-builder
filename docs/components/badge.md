# Badge

_Рівень: **Atom** · Figma-сторінка: `Badge` · Файл `3MbdWPLOGBjBj92Y3EnPYN`_

Маленькі мітки: лічильник, крапка-індикатор і бейдж із текстом/іконкою/таймером.

## `Badge/Counter`

Node `46851:515` · варіантів: **6** · базовий розмір 14×14

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Variant | variant | Important · Accent 2 · Accent 3 | Important |
| Size | variant | lg · md | md |

**Токени (Theme):** `badge/counter/paddingH/*`, `badge/counter/size/*`, `badge/borderRadius`, `badge/counter/<variant>/bg|color`

**Типографіка:** text/xsStrong

## `Badge/Indicator`

Node `86293:14507` · варіантів: **3** · базовий розмір 8×8

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Variant | variant | Important · Accent 2 · Accent 3 | Important |

**Токени (Theme):** `badge/indicator/size`, `badge/indicator/bg/<variant>`

## `Badge/Default`

Node `46854:7959` · варіантів: **84** · базовий розмір 53×24

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Variant | variant | Accent1 · Accent2 · Accent3 · Positive · Attention · Important · Info | Accent1 |
| Size | variant | md · sm · xs | md |
| Shape | variant | Rounded · Square | Rounded |
| Only Icon | variant | False · True | False |
| Icon | boolean |  | false |
| ↳ 💠 | instance swap | іконка |  |
| Counter | boolean | число зліва | false |
| Timer | boolean | вбудований Timer | false |
| Label | boolean |  | true |

**Анатомія:** Counter · Icon · Label · Timer

**Вкладені компоненти:** Timer, іконки

**Токени (Theme):** `badge/gap/*`, `badge/paddingH/*`, `badge/size/*`, `badge/<variant>/bgStart|bgEnd|color` (градієнтний фон)

**Типографіка:** text/mdStronger, text/mdStrong

## Використання

Counter: у Button, Chip, Tabs, Menu, TabBar, Balance details. Default: мітки New/Tournament на Thumb, на картках турнірів/лотерей, Shop, News. Використовується на Campaign, Shop тощо.

## У коді (пропозиція API)

```tsx
<Badge variant="accent1" size="md" shape="rounded" icon={<Plus/>} timer={endsAt}>Label</Badge>
<BadgeCounter variant="important" size="md" count={2} />
<BadgeIndicator variant="important" />
```

## Правила

- Фон Badge/Default — лінійний градієнт bgStart→bgEnd.
- Counter не показувати при 0.
- Only Icon = квадратна/кругла форма без тексту.
