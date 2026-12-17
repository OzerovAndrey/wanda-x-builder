# Heading

_Рівень: **Molecule** · Figma-сторінка: `Heading` · Файл `3MbdWPLOGBjBj92Y3EnPYN`_

Заголовок секції з навігацією каруселі та кнопкою «All».

## `Heading`

Node `67251:370203` · варіантів: **4** · базовий розмір 1096×38

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Variant | variant | Primary · Secondary | Primary |
| Breakpoint | variant | xl · 3xs | xl |
| ⬅️ Icon | boolean | іконка перед заголовком | true |
| Counter | boolean | кількість елементів | false |
| Info | boolean | info-іконка | false |
| Amount | boolean |  | false |
| Filter | boolean | кнопка фільтра | false |
| Arrows | boolean | prev/next | true |
| All | boolean | кнопка «All» | true |
| Slot | boolean | довільний елемент | false |

**Вкладені компоненти:** Button (Secondary sm) ×2

**Токени (Theme):** `heading/primary|secondary/*`, `heading/iconSize/*`

**Типографіка:** heading/2xl (xl)

## Використання

Над кожною каруселлю у Section (53 інстанси на Home).

## У коді (пропозиція API)

```tsx
<SectionHeading title="Top games" icon={...} counter={172} onPrev onNext allHref="/games" />
```
