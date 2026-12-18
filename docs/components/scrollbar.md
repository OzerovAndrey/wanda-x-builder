# Scrollbar

_Рівень: **Atom** · Figma-сторінка: `Scrollbar` · Файл `3MbdWPLOGBjBj92Y3EnPYN`_

Кастомний скролбар.

## `Scrollbar`

Node `79774:18` · варіантів: **8** · базовий розмір 4×88

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Variant | variant | Default · Transparent | Default |
| State | variant | Default · Hover | Default |
| Horizontal | variant | False · True | False |

**Токени (Theme):** `scroll/size`, `scroll/borderRadius`, `scroll/fill/default|transparent` (окремого hover-токена в GitLab немає)

## Використання

Dropdown, Modal, Sidebar.

## У коді (пропозиція API)

```tsx
/* CSS: ::-webkit-scrollbar + scrollbar-color, або Radix ScrollArea */
```

## Правила

- Реалізувати через CSS, не окремим React-компонентом, якщо не потрібна кастомна поведінка.
