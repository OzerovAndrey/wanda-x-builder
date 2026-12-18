# Image

_Рівень: **Atom** · Figma-сторінка: `Image` · Файл `3MbdWPLOGBjBj92Y3EnPYN`_

Контейнер зображення: одиночне (квадрат) або дворівневе (фон + передній план). Найчастіший інстанс у макетах.

## `Image/Single`

Node `77815:182` · варіантів: **4** · Default 160×160, only Shop 235×160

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

**Анатомія:** Back 207×88 · Front 88×88, по центру або праворуч. Slot=False показує заповнювач Figma. Slot=True використовує локальні файли для Back і Container. Порожні слоти прозорі.

## Використання

532 інстанси на Home. Thumb, банери, Slider, картки бонусів, Modal hero. Зображення приходять з бібліотек Images Library / Providers.

## У коді (пропозиція API)

```tsx
<Image kind="Single" type="Default" slot container={imageSrc} />
<Image kind="Multi" slot back={backSrc} container={imageSrc} position="Right" front />
```

## Правила

- У коді — <img> з lazy-loading, srcset, object-fit: cover.
- Front — PNG із прозорістю поверх Back.
