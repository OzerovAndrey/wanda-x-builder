# Status

_Рівень: **Atom** · Figma-сторінка: `Status` · Файл `3MbdWPLOGBjBj92Y3EnPYN`_

Мітка статусу: текст, слабкий або сильний фон, з індикатором чи іконкою.

## `Status`

Node `47052:2374` · варіантів: **48** · базовий розмір 44×20

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Variant | variant | Default · Accent 1 · Accent 2 · Accent 3 · Success · Warning · Danger · Info | Default |
| Style | variant | Text · Weak · Strong | Text |
| Size | variant | md · sm | md |
| Indicator | boolean | кольорова крапка | false |
| Icon | boolean |  | false |
| ↳ 💠 | instance swap |  |  |
| Label | boolean |  | true |

**Токени (Theme):** `status/gap/*`, `status/paddingH/*`, `status/size/*`, `status/iconSize/*`, `status/borderRadius`, `status/indicatorSize`, `status/<variant>/color|bg/<style>`

**Типографіка:** text/mdStrong

## Використання

Achievements, Card / Welcome bonus, Card / Achievement Rewards, Table/Cell (статус транзакції).

## У коді (пропозиція API)

```tsx
<Status variant="success" style="weak" size="sm" indicator>Completed</Status>
```
