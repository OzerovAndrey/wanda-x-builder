# Footer

_Рівень: **Organism** · Figma-сторінка: `Footer` · Файл `3MbdWPLOGBjBj92Y3EnPYN`_

Підвал сайту: банери застосунку й підтримки, посилання, провайдери, платіжки, сертифікати, ліцензійний текст.

## `Footer/3xs · sm · md · lg · xl`

Node `50658:101633 · 78298:358382 · 78298:371899 · 78298:358805 · 46916:338730` · варіантів: **5** · базовий розмір 320 / 640 / 768 / 1024 / 1096

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Banner | boolean | показати App/Help банери | true |

**Вкладені компоненти:** Footer/App banner, Footer/Help banner, Link ×23, Accordion, Divider ×3, Navigator, Button ×11, лого провайдерів (Providers Library), платіжки (Payment Methods), сертифікати

**Токени (Theme):** `footer/bg`, `footer/border`, `footer/top/borderWidth`, `footer/color/primary|secondary`, `footer/blockLogo`, `footer/logoHeight` (новий)

**Типографіка:** heading/md, text/sm

## `Footer/App banner`

Node `78161:591177` · варіантів: **2**

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Size | variant | lg · sm | lg |

**Вкладені компоненти:** Button (accent/contrast) ×2

## `Footer/Help banner`

Node `78167:2187` · варіантів: **2**

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Size | variant | lg · sm | lg |

**Вкладені компоненти:** Button, Link

## Використання

Частина Layout на кожному breakpoint. На 3xs–md блоки посилань згорнуті в Accordion.

## У коді (пропозиція API)

```tsx
<Footer breakpoint="auto" showBanners links providers payments certificates legalText />
```

## Правила

- У коді один адаптивний Footer, а не 5 окремих: breakpoint визначає CSS-сітка.
- Списки провайдерів/платіжок — дані з CMS/API, не хардкод.
