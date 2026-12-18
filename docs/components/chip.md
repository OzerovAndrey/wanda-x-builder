# Chip

_Рівень: **Atom** · Figma-сторінка: `Chip` · Файл `3MbdWPLOGBjBj92Y3EnPYN`_

Компактний елемент-фільтр / тег із можливістю вибору та закриття.

## `Chip`

Node `46859:45827` · варіантів: **8** · базовий розмір 60×32

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| State | variant | Default · Hover · Selected · Disabled | Default |
| Size | variant | md · sm | md |
| ⬅️ Icon | boolean |  | false |
| ↳ 💠 | instance swap | іконка |  |
| Object | boolean | аватар/зображення-об'єкт | false |
| Counter | boolean | Badge/Counter | false |
| Timer | boolean | Badge/Default з таймером | false |
| Close | boolean | хрестик видалення | false |
| Label | boolean |  | true |

**Вкладені компоненти:** Badge/Counter, Badge/Default, іконки (close, prize-wof)

**Токени (Theme):** `chip/gap/*`, `chip/paddingH/*`, `chip/size/*`, `chip/borderRadius`, `chip/bg/<state>`, `chip/br/<state>`, `chip/color/<state>`, `chip/iconSize`, `chip/objectSize`; ~~`chips/inverted/*`~~ _(deprecated у GitLab)_

**Типографіка:** text/md

## Використання

Фільтри Gamehall, Lootbox (призи), Race card.

## У коді (пропозиція API)

```tsx
<Chip size="md" selected onClick icon={...} object={<Avatar/>} counter={4} onClose>Label</Chip>
```

## Правила

- Selected — для фільтрів (toggle), aria-pressed.
- Close видаляє чип; не поєднувати з Selected-поведінкою.
