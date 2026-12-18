# Datepicker

_Рівень: **Molecule** · Figma-сторінка: `Datepicker` · Файл `3MbdWPLOGBjBj92Y3EnPYN`_

Календар вибору дати або діапазону.

## `Datepicker`

Node `78766:266` · варіантів: **1** · базовий розмір 252×320

**Анатомія:** Заголовок (2 Dropdown: місяць, рік) · сітка днів (42 Datepicker/Item) · Button

**Вкладені компоненти:** Dropdown ×2, Datepicker/Item ×42, Button (Primary)

**Токени (Theme):** `datepicker/*`, `datepicker/item/*`, ~~`datepicker/weeks|months|selects`~~ _(deprecated у GitLab)_

## `Datepicker/Item`

Node `78766:184` · варіантів: **13** · базовий розмір 36×36

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Variant | variant | Date · Week day | Date |
| State | variant | Default · Hover · Current · Disabled | Default |
| Selected | variant | False · True | False |
| Position | variant | — · Start · Mid · End (діапазон) | — |

**Токени (Theme):** `datepicker/item/size`, `datepicker/item/color/*`, `datepicker/item/selected/bg/*`, `datepicker/item/br/current`

**Типографіка:** text/md

## Використання

Calendar, фільтри історії транзакцій, Data refinement (дата народження).

## У коді (пропозиція API)

```tsx
<Datepicker mode="range" value onChange min max />
```
