# Balance details

_Рівень: **Organism** · Figma-сторінка: `Balance details` · Файл `3MbdWPLOGBjBj92Y3EnPYN`_

Розгорнута інформація про баланси: реальний, бонусний, кешбек, лутбокси, виведення.

## `Balance details`

Node `49367:47288` · варіантів: **1** · базовий розмір 256×423

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Balance | boolean |  | true |
| Withdraw | boolean | блок виведення | true |

**Вкладені компоненти:** Badge/Counter, Divider ×3, Button (Secondary sm), іконки (wallet, bucks, cashback, lootbox, info, warning)

**Типографіка:** text/md, text/mdStronger, text/sm

## Використання

Поповер із Header/Balance та Account/Balance (Open=True).

## У коді (пропозиція API)

```tsx
<BalanceDetails real={549} bonus={549} cashback lootboxes onWithdraw />
```
