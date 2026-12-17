# Segmented

_Рівень: **Atom** · Figma-сторінка: `Segmented` · Файл `3MbdWPLOGBjBj92Y3EnPYN`_

Сегментований перемикач (таби-капсула).

## `Segmented`

Node `78970:888` · варіантів: **1** · базовий розмір 154×40

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Items | slot | Segmented/Item |  |

**Токени (Theme):** `segmented/paddingH|V`, `segmented/borderRadius`, `segmented/bg`, `segmented/item/bg/active`

## `Segmented/Item`

Node `78970:859` · варіантів: **9** · базовий розмір 74×34

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Size | variant | lg · md · sm | md |
| State | variant | Default · Hover · Active | Default |
| Icon | boolean |  | false |
| ↳ 💠 | instance swap |  |  |

**Токени (Theme):** `segmented/item/paddingH/*`, `segmented/item/size/*`, `segmented/item/borderRadius`, `segmented/item/color/<state>`, `segmented/iconSize/*`

**Типографіка:** text/lgStrong

## Використання

Card / Welcome bonus, перемикачі періодів (Hall of fame), фільтри.

## У коді (пропозиція API)

```tsx
<Segmented size="md" value onChange options={[{value:'a',label:'Day',icon}]} />
```
