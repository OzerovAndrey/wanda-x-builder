# Divider

_Рівень: **Atom** · Figma-сторінка: `Divider` · Файл `3MbdWPLOGBjBj92Y3EnPYN`_

Розділювальна лінія, горизонтальна або вертикальна, з опційним текстом посередині.

## `Divider`

Node `78008:324202` · варіантів: **4** · базовий розмір 80×1

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Variant | variant | Primary · Secondary | Primary |
| Vertical | variant | False · True | False |
| Label | boolean | текст по центру (напр. «or») | false |

**Токени (Theme):** `divider/primary|secondary`, label → `tt/secondary`

**Типографіка:** text/md

## Використання

Modal, Quick pay, Account, Footer, картки VIP/Shop/Lootbox, Table/History.

## У коді (пропозиція API)

```tsx
<Divider variant="primary" orientation="horizontal" label="or" />
```
