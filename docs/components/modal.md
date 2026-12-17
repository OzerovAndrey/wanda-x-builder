# Modal

_Рівень: **Molecule** · Figma-сторінка: `Modal` · Файл `3MbdWPLOGBjBj92Y3EnPYN`_

Модальне вікно: стандартне з хедером/тілом/футером і кастомне з бічною панеллю. Друге за частотою використання (196 інстансів на сторінках).

## `Modal/Default`

Node `79637:25109` · варіантів: **20** · базовий розмір 320×640 (3xs)

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Breakpoint | variant | xl · 2xs · 3xs | 3xs |
| Size | variant | — · sm · md · lg | — |
| Centered | variant | False · True | False |
| Max. height | variant | False · True | False |
| Header | boolean | ↳ Title, ↳ Overline, ↳ Description, ↳ Title row, ↳ Sub-layout, ↳ Decor | true |
| ⬆️ Hero | boolean | зображення зверху | false |
| ⬆️ Banner / ⬅️ Banner | boolean | банер зверху або зліва (xl) | false |
| 🏞️ Back | boolean | фонове зображення | false |
| 💠 Body | slot | вміст |  |
| Footer | boolean | ↳ Footer [sticky] | false |
| Closable | boolean | хрестик | true |
| ↳ ⬅️/⬆️/⬇️ Slot | boolean | додаткові слоти хедера | false |

**Вкладені компоненти:** Image/Multi, Button (Text sm — закриття)

**Токени (Theme):** `modal/size/*`, `modal/padding*/<bp>`, `modal/header/*`, `modal/body/*`, `modal/footer/*`, `modal/bg`, `modal/br`, `modal/borderRadius`, `overlay`

**Типографіка:** heading/lg (Title), text/md

## `Modal/Custom`

Node `81254:23288` · варіантів: **3** · базовий розмір 320×640

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Breakpoint | variant | xl · 3xs | 3xs |
| Max. Height | variant | False · True | False |
| Header | boolean |  | true |
| Sidebar | boolean | бічне меню (Profile) | true |
| 💠 Body | slot |  |  |

**Токени (Theme):** `modal/custom/*`

## Використання

Майже всі сторінки: Authorization, Cashbox, Deals, Profile (Modal/Custom ×38), Lootboxes, Shop, Wheel of Fortune, Modals.

## У коді (пропозиція API)

```tsx
<Modal size="md" centered hero={...} overline title description footer={<ActionBar/>} stickyFooter closable onClose>
  {body}
</Modal>
```

## Правила

- На 3xs–2xs модалка повноекранна/знизу (bottom sheet), на xl — по центру.
- Фокус-трап, Esc закриває (якщо Closable), блокування скролу сторінки.
