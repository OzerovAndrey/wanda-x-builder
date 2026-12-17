# Image

_Рівень: **Atom** · Figma-сторінка: `Image` · Файл `3MbdWPLOGBjBj92Y3EnPYN`_

Контейнер зображення: одиночне (квадрат) або дворівневе (фон + передній план). Найчастіший інстанс у макетах.

## `Image/Single`

Node `77815:182` · варіантів: **4** · базовий розмір 160×160

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Type | variant | Default · only Shop | Default |
| Slot | variant | True · False | False |
| ↳ Container | slot | довільне зображення |  |

## `Image/Multi`

Node `77815:189` · варіантів: **4** · базовий розмір 207×88

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Position | variant | Center · Right | Center |
| Slot | variant | False · True | False |
| Back | slot | фонове зображення |  |
| Front | boolean | передній об'єкт | true |
| ↳ Container | slot |  |  |

**Анатомія:** Back · Front

## Використання

532 інстанси на Home. Thumb, банери, Slider, картки бонусів, Modal hero. Зображення приходять з бібліотек Images Library / Providers.

## У коді (пропозиція API)

```tsx
<Image src="..." ratio="1:1" />
<ImageLayered back="..." front="..." position="right" />
```

## Правила

- У коді — <img> з lazy-loading, srcset, object-fit: cover.
- Front — PNG із прозорістю поверх Back.
