Попередня структура Table.

# Table

_Рівень: **Molecule** · Figma-сторінка: `Table.` · Файл `3MbdWPLOGBjBj92Y3EnPYN`_

Таблиці: базова, лідерборд та історія (розкривні рядки). Найбільша родина molecules (10 наборів).

## `Table`

Node `79220:4707` · варіантів: **4** · базовий розмір 676×198

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Variant | variant | Default · Filled | Default |
| Size | variant | md · sm | md |
| Show head | boolean |  | true |
| Head / Rows | slot |  |  |

**Вкладені компоненти:** Table/Head/Cell, Table/Cell, Divider

## `Table/Leaderboard`

Node `79075:3926` · варіантів: **2**

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Variant | variant | Default · Filled | Default |
| Show head | boolean |  | true |

**Вкладені компоненти:** Table/Head/Cell, Table/Leaderboard/Row

## `Table/Leaderboard/Row`

Node `79075:3526` · варіантів: **6**

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Variant | variant | Filled · Stripe · Default | Filled |
| State | variant | Default · Selected (поточний гравець) | Default |

## `Table/History`

Node `79215:294208` · варіантів: **2**

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Variant | variant | Default · Filled | Default |
| Show head | boolean |  | true |
| Chevron space | boolean |  | true |

## `Table/History/Row`

Node `79215:4246` · варіантів: **6**

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Variant | variant | Default · Filled | Default |
| State | variant | Default · Hover · Open | Default |
| Chevron | boolean |  | true |

## `Table/Cell`

Node `79056:3444` · варіантів: **4**

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Size | variant | md · sm | md |
| Align | variant | Left · Right | Left |
| Label / Description | boolean |  | true / false |
| ⬅️ Icon / Icon ➡️ / Image | boolean | + instance swap | false |
| Status | boolean | Status (sm) | false |
| Bullet | boolean |  | false |
| Slot | boolean |  | false |

**Вкладені компоненти:** Table/Index, Image/Single, Status

## `Table/Head/Cell`

Node `79056:3449` · варіантів: **2**

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Position | variant | Left · Right | Left |

## `Table/Index`

Node `30276:434400` · варіантів: **4**

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Size | variant | md · sm | md |
| Active | variant | False · True | False |

## `Table/Cell [T]`

Node `88635:10145` · варіантів: **21**

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Variant | variant | Default · Header | Header |
| Size | variant | lg · md · sm | lg |
| Position | variant | Start · Center · End | Center |
| Align | variant | Left · Right | Left |
| Background / Divided / Index / Arrow / Status / Image / Icon / Slot | boolean |  |  |

**Анатомія:** Нова версія клітинки (з фоном і рамкою)

## `Table/Cell/Background`

Node `88939:184046` · варіантів: **4**

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Variant | variant | Default · Stripped · Hover · Highlighted | Default |
| Divider | boolean |  | true |

## Використання

Турніри/лотереї (лідерборд), Race card, Hall of fame, історія транзакцій/ставок, Loyalty.

## У коді (пропозиція API)

```tsx
<Table variant="filled" size="md" columns={[...]} rows={[...]} />
<Leaderboard rows currentPlayerId />
<HistoryTable rows renderDetails />
```

## Правила

- Table/Cell [T] і Table/Cell/Background — новіша версія; уточнити в команди, яка з двох актуальна.
- У GitLab повернуто група `table/bullet/*` (для індексу/позиції). Старий `table/position/*` не використовуємо.
- На мобільних — горизонтальний скрол або картковий режим.

## Відкриті питання

- Чи замінює Table/Cell [T] старий Table/Cell?
