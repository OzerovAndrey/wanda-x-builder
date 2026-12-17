# Navigation

_Рівень: **Molecule** · Figma-сторінка: `Navigation` · Файл `3MbdWPLOGBjBj92Y3EnPYN`_

Горизонтальна навігація-«пігулки» з прокруткою (категорії).

## `Navigation`

Node `67415:182038` · варіантів: **3** · базовий розмір 328×76

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Breakpoint | variant | 3xs · sm · lg | 3xs |
| Items | slot | Navigation/Item |  |
| Prev / Next | boolean | стрілки прокрутки | false / true |

**Вкладені компоненти:** Navigation/Item ×7

## `Navigation/Item`

Node `67330:88046` · варіантів: **3** · базовий розмір 87×32

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| State | variant | Default · Hover · Active | Default |
| Icon | boolean |  | true |
| ↳ 💠 | instance swap | іконка (Dynamic Icons) |  |

**Токени (Theme):** `navigation/item/borderRadius`, `navigation/item/bg/<state>`, `navigation/item/color/<state>`

**Типографіка:** text/mdStrong

## Використання

Home, Gamehall (категорії ігор). 56 Navigation/Item на Home.

## У коді (пропозиція API)

```tsx
<CategoryNav items={[{icon,label,href}]} active="slots" />
```
