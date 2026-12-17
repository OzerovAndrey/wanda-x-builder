# List

_Рівень: **Atom** · Figma-сторінка: `List` · Файл `3MbdWPLOGBjBj92Y3EnPYN`_

Пункт маркованого або нумерованого списку.

## `List`

Node `47820:58472` · варіантів: **2** · базовий розмір 60×20

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Ordered | variant | True · False | False |

**Анатомія:** Indicator (• або номер) · Label

**Токени (Theme):** `list/gap`, ~~`list/bullet/*`~~ _(deprecated у GitLab)_, маркер → `tt/accent2`, текст → `tt/primary`

**Типографіка:** text/mdStronger (маркер), text/md

## Використання

Правила бонусів, Ingame (18 інстансів).

## У коді (пропозиція API)

```tsx
<List ordered><ListItem>Label</ListItem></List>
```
