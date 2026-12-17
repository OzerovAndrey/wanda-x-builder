# Sidebar

_Рівень: **Organism** · Figma-сторінка: `Sidebar` · Файл `3MbdWPLOGBjBj92Y3EnPYN`_

Бічна навігація на десктопі (згортається) і мобільне меню-шторка.

## `Sidebar/Desktop`

Node `66988:241428` · варіантів: **4** · базовий розмір 80×879 (collapsed)

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Authorized | variant | True · False | False |
| Collapsed | variant | True · False | True |
| Menu | slot | Menu ×3 |  |

**Вкладені компоненти:** Sidebar/Banner, Menu ×3, Divider, Button ×2, Dropdown (мова)

**Токени (Theme):** `sidebar/bg`, `sidebar/color`, `sidebar/banner/bg|br|color` (нові); ~~`menu/banner/*`~~ _(deprecated у GitLab)_

**Типографіка:** text/xs (назви груп)

## `Sidebar/Mobile`

Node `46821:292132` · варіантів: **2** · базовий розмір 360×969

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Authorized | variant | False · True | False |
| Menu | slot |  |  |

**Вкладені компоненти:** Sidebar/Banner, Button ×4, Menu ×3, Dropdown

**Токени (Theme):** ~~`background/overlay`, `blur/overlay`~~ _(deprecated у GitLab)_

## `Sidebar/Banner`

Node `68044:230375` · варіантів: **2**

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Collapsed | variant | True · False | True |

## `Sidebar/Mini banner`

Node `66985:239657` · варіантів: **2**

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Collapsed | variant | True · False | True |

## Використання

Desktop — у Layout xl/2xl/3xl. Mobile — відкривається з TabBar (Menu).

## У коді (пропозиція API)

```tsx
<Sidebar collapsed onToggle authorized menus={[games, activities, others]} banner />
```
