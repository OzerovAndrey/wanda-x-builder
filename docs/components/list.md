# List

_Рівень: **Atom** · Figma-сторінка: `List` · Файл `3MbdWPLOGBjBj92Y3EnPYN`_

Пункт маркованого або нумерованого списку.

## `List`

Node `47820:58472` · варіантів: **4** · висота 20 px для md і 16 px для sm

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Ordered | variant | True · False | False |
| Size | variant | md · sm | md |

**Анатомія:** Indicator (• або номер) · Label

**Токени (Theme):** `list/gap`, ~~`list/bullet/*`~~ _(deprecated у GitLab)_, маркер → `tt/accent2`, текст → `tt/primary`

**Типографіка:** text/mdStronger (маркер), text/md

## Використання

Правила бонусів, Ingame (18 інстансів).

## У коді (пропозиція API)

```tsx
<List ordered><ListItem>Label</ListItem></List>
```
