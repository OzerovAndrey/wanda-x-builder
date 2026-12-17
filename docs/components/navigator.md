# Navigator

_Рівень: **Atom** · Figma-сторінка: `Navigator` · Файл `3MbdWPLOGBjBj92Y3EnPYN`_

Пагінація-крапки для каруселей.

## `Navigator`

Node `78112:227231` · варіантів: **1** · базовий розмір 48×8

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Slot | slot | набір крапок (sm/md/lg, active) |  |

**Токени (Theme):** `navigator/gap`, `navigator/item/size/sm|md|lg`, `navigator/item/borderRadius`, `navigator/item/bg/default|active`

## Використання

Slider, Section (під каруселлю), Footer.

## У коді (пропозиція API)

```tsx
<Navigator count={5} active={2} onChange />
```

## Правила

- Активна крапка ширша (lg), сусідні — md, далекі — sm (ефект «згасання»).
