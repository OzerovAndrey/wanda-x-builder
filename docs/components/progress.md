# Progress

_Рівень: **Atom** · Figma-сторінка: `Progress` · Файл `3MbdWPLOGBjBj92Y3EnPYN`_

Індикатори прогресу: лінійний, круговий і сегментований.

## `Progress/Default`

Node `79804:4510` · варіантів: **4** · базовий розмір 200×20 (md), 200×14 (sm)

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Variant | variant | Primary · Secondary | Primary |
| Size | variant | md · sm | md |
| Label | boolean |  | true |
| Value | boolean | «0/0» | true |

**Токени (Theme):** `progress/gap`, `progress/height/*`, `progress/borderRadius`, `progress/track`, `progress/indicator/primaryStart|End`, `progress/color`

**Типографіка:** text/mdStrong для md, text/xsStrong для sm.

Label, Track і Value в одному рядку з проміжком 8 px. Free space у макеті залишає 48 px праворуч. Повзунок Percent замінює цей відступ динамічним значенням.

## `Progress/Circle`

Node `79803:70` · варіантів: **4** · базовий розмір 48×48

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Variant | variant | Primary · Secondary | Primary |
| Size | variant | md · sm | md |
| Label | boolean | «00%» по центру | true |
| Slot | boolean | слот у центрі, у Builder приклад з ініціалами | false |

**Токени (Theme):** `progress/circle/*`, `progress/track`, `progress/indicator/*`

## `Progress/Segmented`

Node `87142:7209` · варіантів: **2** · базовий розмір 40×10

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Inline | variant | True · False | False |
| Items | slot | Progress/Segmented/Item |  |

## `Progress/Segmented/Item`

Node `79803:61` · варіантів: **6** · базовий розмір 16×10

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Variant | variant | Primary · Secondary · Track | Track |
| Size | variant | md · sm | md |

## Використання

Бонуси (wager), Loyalty, Account/Loyalty program, Notification/Onboarding, Ingame, Strip.

## У коді (пропозиція API)

```tsx
<Progress value={850} max={2000} label="Points" showValue />
<ProgressCircle value={0.4} size="md">{avatar}</ProgressCircle>
<ProgressSegmented steps={5} current={2} />
```
