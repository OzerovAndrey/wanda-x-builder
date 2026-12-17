# Menu

_Рівень: **Atom** · Figma-сторінка: `Menu` · Файл `3MbdWPLOGBjBj92Y3EnPYN`_

Вертикальне меню навігації: пункти, підпункти та контейнер.

## `Menu/Item`

Node `78859:389` · варіантів: **4** · базовий розмір 249×48

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| State | variant | Default · Hover · Selected · Open | Default |
| ⬅️ Icon | boolean |  | true |
| Icon ➡️ | boolean | chevron (розкриття) | false |
| ↳ 💠 | instance swap | іконка |  |
| Counter | boolean | Badge/Counter | false |
| Badge | boolean | Badge/Default | false |
| Label | boolean |  | true |
| Items | slot | підпункти (Menu/Subitem) при Open |  |

**Вкладені компоненти:** Badge/Counter, Badge/Default

**Токени (Theme):** `menu/item/borderRadius`, `menu/item/iconSize`, `menu/item/label/default|hover|selected`, `menu/item/icon/*`, `menu/item/bg/hover|selected` (~~`menu/item/bg/default`~~ deprecated); старі ~~`menu/item/text/*`~~ перейменовано на `label`, стан ~~`active`~~ → `selected`; ~~`menu/color|banner|block/*`~~ deprecated

**Типографіка:** text/md

## `Menu/Subitem`

Node `78859:340` · варіантів: **2** · базовий розмір 100×32

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| State | variant | Default · Selected | Default |
| Badge | boolean | Badge/Counter | false |

**Типографіка:** text/sm

## `Menu`

Node `78892:291573` · варіантів: **1** · базовий розмір 235×96

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Items | slot | Menu/Item |  |

## Використання

Sidebar Desktop/Mobile (3 меню: Games, Activities, Others), Account.

## У коді (пропозиція API)

```tsx
<Menu>
  <MenuItem icon={<Casino/>} counter={3} selected>Live casino</MenuItem>
  <MenuItem icon={...} items={[...]}>Others</MenuItem>
</Menu>
```
