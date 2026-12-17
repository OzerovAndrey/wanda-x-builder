# Cards

_Рівень: **Organism** · Figma-сторінка: `Cards` · Файл `3MbdWPLOGBjBj92Y3EnPYN`_

Родина продуктових карток (19 наборів + 10 окремих компонентів). Кожна картка — композиція атомів (Image, Badge, Button, Timer, Progress, Divider, Status) на градієнтному фоні.

## `Card / Bonus`

Node `77857:470964` · варіантів: **2** · базовий розмір 362×332

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Active | variant | False · True | False |
| Title | text |  | 100% + 50FS in Charming Queens |
| Subtitle / Discription / Labes | boolean |  | false |
| Image/Bg | boolean |  | true |
| Deposit | boolean | блок депозиту (Conten-block/timer) | true |
| One click | boolean | Conten-block/one click | false |
| Promocod | boolean | Input промокоду | false |

**Вкладені компоненти:** Image/Multi, Image/Single, Badge/Default ×3, Card/Bonus/Conten-block/*, Button ×3, Input

**Токени (Theme):** `deals/bonusCard/*`, `card/borderRadius`, фон `cstm/card/bg/gradientAccent/start|end`

## `Card / Bonuses mini`

Node `33957:567946` · варіантів: **3** · базовий розмір 288×194

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| State | variant | Default · Delete · Active | Default |

**Вкладені компоненти:** Image/Single, Progress/Default, Conten-block/one click, Button ×3, Input

**Токени (Theme):** `bonuses/*`

## `Card/Bonus/Conten-block/one click · timer`

Node `60210:117510 · 56727:288119` · варіантів: **1**

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| one click: Progress / Timer / Promocode / Additional text / Game | boolean |  | true |
| timer: Min Deposit / Left to deposit / Steps / Timer / ↳ Progress 1–3 | boolean |  | true |

**Токени (Theme):** `deals/bonusCard/contentBlock/*`

## `Card / Welcome bonus`

Node `62035:57875` · варіантів: **3** · базовий розмір 270×327

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Type | variant | done · Active · Locked | done |
| Btn Next | boolean | стрілка до наступного кроку | true |

**Вкладені компоненти:** Gradient/Welcome, Segmented, Image/Single ×2, Divider, Button, Status, Card / Welcome bonus / Arrow

**Токени (Theme):** `deals/welcomeBonusCard/*`

## `Card / Lottery-tournament (v1, v2)`

Node `67677:99456 · 88508:125752` · варіантів: **3** · базовий розмір 400×379 / 400×420

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Type | variant | finished · active · Soon | Soon |
| Title | text |  | Elite Challenge |
| Prize | text |  | $ 7 500 500 |
| Label | boolean | ↳ New · Finished · Tournament · Lottery · Race | false / true(v2) |
| Show status | boolean |  | false |

**Вкладені компоненти:** Image/Multi, Timer, Divider, Button ×2, Results, Badge/Default ×5

**Токени (Theme):** `lotteryTournament/*`, v2: `cstm/card/overlay/*` _(у GitLab такого шляху немає: уточнити в дизайнерів)_

## `Card / Lottery-tournament / Results`

Node `30252:139290` · варіантів: **4**

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Type | variant | Result · Сompleted · Status · Insufficient | Result |

**Токени (Theme):** `lotteryTournament/result/*`

## `Card/Lottery & Tournament/Tickets`

Node `68275:58294` · варіантів: **1** · базовий розмір 142×154

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Label | boolean |  | true |

**Вкладені компоненти:** Badge/Default, Image/Single, Gradient/Ticket

## `Race/Card`

Node `80686:41014` · варіантів: **3** · базовий розмір 388×440

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Type | variant | Opened · Soon · Default | Default |
| Label | boolean | ↳ Now, ↳ Finish | true |

**Вкладені компоненти:** Image/Multi, Badge/Default ×2, Chip ×3, Timer, Table/Leaderboard ×2, Button

**Токени (Theme):** `races/*`

## `Card / Winning-now`

Node `46924:384389` · варіантів: **2** · базовий розмір 142×206

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| State | variant | Default · Hover | Default |

**Вкладені компоненти:** Thumb/Default, Gradient/Winning-now

**Токени (Theme):** `homepage/winningNow/*`

## `Card / Lootbox`

Node `72754:87013` · варіантів: **2** · базовий розмір 325×431

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Sale | variant | False · True | True |
| labels | boolean |  | true |

**Вкладені компоненти:** Image/Multi, Image/Single ×4, Chip ×4, Divider, Button, Badge/Default ×2

**Токени (Theme):** `lootbox/*`

## `shop`

Node `67873:163682` · варіантів: **1** · базовий розмір 262×383

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Label / Prefix / Bucks / Sale | boolean |  | false/false/true/true |

**Вкладені компоненти:** Image/Multi, Image/Single, Divider, Button ×2, Badge/Default ×3

**Токени (Theme):** `shop/card/*`

## `Card / Sport`

Node `61576:193883` · варіантів: **2** · базовий розмір 136×164

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Size | variant | Lg · Xs | Lg |

**Токени (Theme):** `sport/card/*`

## `Card / Achievement · Card / Achievement Rewards`

Node `79460:270366 · 79571:36321` · варіантів: **4 · 3**

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Achievement State | variant | Default · Received · Progress · Get | Default |
| Rewards Status | variant | In progress · Done · Waiting | Waiting |
| Title | text |  |  |
| Rewards: Prize / Progress / Button / Show status / Icon right | boolean |  |  |

**Токени (Theme):** `achievements/card/*`, `achievements/rewardsCard/*`

## `VIP Club/Card`

Node `80510:16797` · варіантів: **3** · базовий розмір 296×465

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Type | variant | Completed · Current · Locked | Completed |
| Progress | boolean |  | true |

**Вкладені компоненти:** Image/Single, Progress/Default, Divider ×3, Button

**Токени (Theme):** `cstm/card/bg/gradientVip/*`

## `Card/News · News Video`

Node `30866:391415 · 31692:764382` · варіантів: **1**

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Label | boolean |  | true |

**Токени (Theme):** `news/card/*`

## `Card / Trusted · Card \Thumb collection · Card / Game previev`

Node `79358:293070 · 56598:490566 · 67978:56522` · варіантів: **1**

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Trusted: Label / Title / Description | text |  |  |
| Trusted: icon | instance swap |  |  |

**Вкладені компоненти:** Back/Special, Thumb/Default ×3 (collection), Button

## `Службові фони: Gradient/* · Back/Special`

Node `78890:52972 · 78890:34266 · 79048:751 · 79550:296208 · 79571:36573 · 79358:293009` · варіантів: **2–10**

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Reality | variant | False · True (реальне зображення чи градієнт) | False |
| Var (Back/Special) | variant | 01–05 | 01 |

**Токени (Theme):** `cstm/card/bg/gradientDefault|Accent|Special/*`

## Використання

Deals (Bonuses), Cashbox, Lottery, Tournaments, Races, Lootboxes, Shop, Achievements, Loyalty, News, Home (Winning-now ×20, Sport ×22, Trusted ×12, Thumb collection ×12).

## У коді (пропозиція API)

```tsx
<BonusCard title active deposit oneClick promocode />
<TournamentCard type="active" title prize labels={['tournament']} endsAt result />
<LootboxCard sale prizes price />
```

## Правила

- Фон картки — завжди градієнт із `cstm/card/bg/*`; не використовувати плоскі кольори.
- Картки є «блоками» конструктора: кожна має схему пропсів і демо-дані.
- Назви з помилками у Figma (Conten-block, Labes, Promocod, Discription, previev) у коді виправляємо, мапінг зберігаємо в Code Connect.

## Відкриті питання

- Card / Lottery-tournament v1 vs v2: яка версія актуальна?
- Card / Bonuses mini vs Card / Bonus: чи обидві в продукті?
