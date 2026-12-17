# Header

_Рівень: **Organism** · Figma-сторінка: `Header` · Файл `3MbdWPLOGBjBj92Y3EnPYN`_

Верхня панель: лого, навігація, баланс, кнопки входу/реєстрації або профілю.

## `Header/3xs · 2xs`

Node `78373:240189 · 78373:240324` · варіантів: **2** · базовий розмір 320 / 360 × 56

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Authorized | variant | True · False | True |

**Вкладені компоненти:** Logo, Header/Balance, Header/Welcome bonus, Button

## `Header/xl · 2xl`

Node `78373:240190 · 78373:240191` · варіантів: **2** · базовий розмір 1012 / 1288 × 72

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Authorized | variant | True · False | True |

**Вкладені компоненти:** Logo, Tabs/Navigation (2xl), Dropdown ×2, Button ×4 (Accent lg, Secondary), Header/Welcome bonus

**Токени (Theme):** `header/bg`; ~~`maxWidth/content`~~ _(deprecated у GitLab)_

## `Header/Balance`

Node `67180:139090` · варіантів: **3**

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| State | variant | Default · Hover | Default |
| Size | variant | md · sm | md |
| 💠 Arrow | instance swap |  |  |

**Токени (Theme):** `header/balance/borderRadius`, `bg/neutral/alpha/100`

## `Header/Welcome bonus`

Node `34231:877829` · варіантів: **2**

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Size | variant | md · sm | md |

**Вкладені компоненти:** іконка bonus-buy + Badge/Default

## Використання

У кожному Layout. 3xs → Header/3xs; 2xs–lg → Header/2xs; xl → Header/xl; 2xl–3xl → Header/2xl.

## У коді (пропозиція API)

```tsx
<Header authorized balance={{currency:'€',amount:0}} onLogin onRegister onDeposit welcomeBonus />
```

## Правила

- Висота 56 (мобільні) / 72 (xl+).
- Неавторизований: Login (Secondary) + Register (Accent).

## Відкриті питання

- Header/2xs має властивості з назвами «Property 1/2» — варто перейменувати на Authorized.
