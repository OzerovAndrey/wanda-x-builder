# Empty

_Рівень: **Atom** · Figma-сторінка: `Empty` · Файл `3MbdWPLOGBjBj92Y3EnPYN`_

Порожній стан: зображення, заголовок, опис і кнопка дії.

## `Empty`

Node `78315:449009` · варіантів: **4** · базовий розмір 288×172

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Card | variant | False · True (у картці з фоном) | False |
| Breakpoint | variant | 3xs · xl | 3xs |
| Image | boolean |  | true |
| ↳ 💠 | slot | ілюстрація |  |
| Title | boolean |  | true |
| Description | boolean |  | true |
| Button | boolean | CTA | false |

**Вкладені компоненти:** Button (Accent lg)

**Токени (Theme):** `empty/gap`, `empty/textGap`, `empty/imageHeight`, `empty/color`, `empty/paddingH|V`

**Типографіка:** heading/xs, text/md

## Використання

Порожні списки бонусів, повідомлень, пошуку; Game not found.

## У коді (пропозиція API)

```tsx
<Empty image={...} title="..." description="..." action={<Button/>} card />
```
