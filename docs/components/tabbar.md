# TabBar

_Рівень: **Organism** · Figma-сторінка: `Tabbar` · Файл `3MbdWPLOGBjBj92Y3EnPYN`_

Нижня мобільна навігація.

## `TabBar`

Node `46941:882007` · варіантів: **4** · базовий розмір 320×84

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Breakpoint | variant | lg · sm · xs · 3xs | 3xs |

**Вкладені компоненти:** TabBar/Item ×5 (menu, promo, register, help-center, search)

**Токени (Theme):** `tabBar/fill`, `tabBar/border`, `tabBar/general/borderRadius`, `tabBar/icon/*`, `tabBar/text/*`; тінь `tabBar/boxShadow`

**Типографіка:** text/xs

## `TabBar/Item`

Node `46941:862128` · варіантів: **6**

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Variant | variant | Item · Button · Button 2 (центральна CTA) | Item |
| Active | variant | True · False | False |
| Badge | boolean | Badge/Counter | true |
| 💠 Icon | instance swap |  |  |

## Використання

Layout 3xs–lg. Центральна кнопка (Button) — головна дія (Register/Deposit).

## У коді (пропозиція API)

```tsx
<TabBar items={[{icon,label,href,badge}]} cta={{icon,label,onClick}} />
```
