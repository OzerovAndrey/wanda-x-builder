# Checkbox

_Рівень: **Atom** · Figma-сторінка: `Checkbox` · Файл `3MbdWPLOGBjBj92Y3EnPYN`_

Прапорець вибору з підписом.

## `Checkbox`

Node `78315:499124` · варіантів: **8** · базовий розмір 53×20

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| State | variant | Default · Hover · Error · Disabled | Default |
| Checked | variant | False · True | False |

**Анатомія:** Control (квадрат + галочка) · Label

**Токени (Theme):** `checkbox/gap`, `checkbox/size`, `checkbox/borderRadius`, `checkbox/borderWidth`, `checkbox/bg/<state>`, `checkbox/br/<state>`, `checkbox/checked/*`, `checkbox/indicator/*`

**Типографіка:** text/md

## Використання

Форми авторизації, Wheel of Fortune, налаштування профілю.

## У коді (пропозиція API)

```tsx
<Checkbox checked onChange invalid disabled>Text</Checkbox>
```

## Правила

- Error = стан валідації (aria-invalid).
- Немає стану indeterminate у Figma — уточнити, чи потрібен.
