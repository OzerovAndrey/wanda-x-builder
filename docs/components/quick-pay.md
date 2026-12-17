# Quick pay

_Рівень: **Molecule** · Figma-сторінка: `Quick pay` · Файл `3MbdWPLOGBjBj92Y3EnPYN`_

Віджет швидкого депозиту збереженою карткою.

## `Quick pay`

Node `28031:69022` · варіантів: **5** · базовий розмір 256×112

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Variant | variant | Default · Validation · Success · Error · Processing | Default |

**Вкладені компоненти:** Divider, лого платіжки (Payment Methods), Button (Accent)

**Токени (Theme):** `quickPay/gap`, `quickPay/padding`, `quickPay/borderRadius`, `quickPay/height`, `quickPay/bg`, `quickPay/br`, `quickPay/item/*`

**Типографіка:** heading/lg (сума), text/xs (картка)

## Використання

Account (меню акаунта), Card/Bonus/Conten-block/one click.

## У коді (пропозиція API)

```tsx
<QuickPay amount={13300} currency="$" card={{brand:'mastercard',last4:'5122'}} status="default" onPay />
```
