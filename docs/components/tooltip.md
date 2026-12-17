# Tooltip

_Рівень: **Atom** · Figma-сторінка: `Tooltip` · Файл `3MbdWPLOGBjBj92Y3EnPYN`_

Підказка біля тригера.

## `Tooltip`

Node `27803:186739` · варіантів: **8** · базовий розмір 40×40

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Position | variant | 8 позицій (Top/Bottom × Left/Center/Right, Left/Right — Center) | Top — Left |
| Trigger | slot |  |  |
| Layout | slot | кастомний вміст |  |
| Show | boolean |  | true |
| Arrow | boolean |  | true |

**Токени (Theme):** `tooltip/bg`, `tooltip/paddingH|V`, `tooltip/color`, тінь `tooltip/boxShadow`

**Типографіка:** text/sm

## Використання

Account/Notification, Account/Loyalty program (info-іконки).

## У коді (пропозиція API)

```tsx
<Tooltip content="..." placement="top-start" arrow><InfoIcon/></Tooltip>
```
