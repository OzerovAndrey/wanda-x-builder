# Slider and Banner

_Рівень: **Molecule** · Figma-сторінка: `Slider/Banner.` · Файл `3MbdWPLOGBjBj92Y3EnPYN`_

Промо-банери та головний слайдер.

## `Slider`

Node `78127:161267` · варіантів: **2** · базовий розмір 800×340

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| device | variant | xs · lg | lg |
| Title | text |  | Title |
| Discription | text |  | Discription |

**Вкладені компоненти:** Image/Multi, Image/Single, Button (Accent lg), Navigator

**Токени (Theme):** `slider/*` (padding, minHeight, frontSize, textBlock, color), фон ~~`override/slider/start|end`~~ _(deprecated у GitLab)_

**Типографіка:** heading/2xl, text/lg

## `Banner`

Node `78647:15753` · варіантів: **2** · базовий розмір 800×240

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| device | variant | xs · lg | lg |
| Title | text |  | Title |
| Content block | boolean | ↳ Subtitle, ↳ Discription | true |
| Under btn text | boolean |  | false |
| Slot | boolean |  | false |

**Токени (Theme):** `banner/*`, фон `slider/start|end`

**Типографіка:** heading/2xl, text/lgStrong, text/md, text/sm

## `Banner/BonusMini`

Node `86713:198890` · варіантів: **2** · базовий розмір 48×60

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Collapsed | variant | True · False | True |
| Description | boolean |  | true |

## `Banner/Bonus`

Node `83288:157629` · варіантів: **1** · базовий розмір 360×100

## `Banner/Modal/Bonus · AFK bonus · NoDeposit bonus`

Node `83288:205235 · 81249:290771 · 81249:290769` · варіантів: **1** · базовий розмір 360×124 / 360×264 / 320×101

## Використання

Hero-слайдер на Home (Slider ×4), промо в Sidebar і модалках бонусів.

## У коді (пропозиція API)

```tsx
<Slider slides={[{title,description,back,front,cta}]} autoplay />
<Banner title subtitle description cta device="lg" />
```
