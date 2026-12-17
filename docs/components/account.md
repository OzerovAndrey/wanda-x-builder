# Account

_Рівень: **Organism** · Figma-сторінка: `Account` · Файл `3MbdWPLOGBjBj92Y3EnPYN`_

Панель «Мій акаунт» (бічна шторка): баланс, сповіщення, програма лояльності, меню, Quick pay.

## `Account`

Node `78065:174908` · варіантів: **1** · базовий розмір 360×1062

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Menu | slot | Sidebar/Item-пункти |  |

**Вкладені компоненти:** Account/Balance, Account/Notification, Account/Loyalty program, Quick pay, Sidebar/Item ×9, Divider, Button

**Токени (Theme):** `overlay`, `sidebar/bg`, ~~`blur/overlay`~~ _(deprecated у GitLab)_, ~~`menu/block/*`~~ _(deprecated у GitLab)_, ~~`menu/color/*`~~ _(deprecated у GitLab)_

**Типографіка:** heading/md, text/smStrong

## `Account/Balance`

Node `46825:367392` · варіантів: **2** · базовий розмір 256×108

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Open | variant | False · True (деталі балансу) | False |

**Вкладені компоненти:** Button ×2 (Deposit, деталі)

## `Account/Notification`

Node `78090:382455` · варіантів: **1** · базовий розмір 256×120

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Timer | boolean |  | false |

**Вкладені компоненти:** Image/Single, Tooltip, Button

## `Account/Loyalty program`

Node `67131:28339` · варіантів: **1** · базовий розмір 256×123

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Bonus | boolean |  | true |

**Вкладені компоненти:** Progress/Default, Divider, Thumb/Default, Tooltip

## Використання

Відкривається з Header (аватар/баланс) як Drawer праворуч на мобільних і десктопі.

## У коді (пропозиція API)

```tsx
<AccountDrawer open onClose user balance loyalty notifications menu />
```
