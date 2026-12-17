# Switch

_Рівень: **Atom** · Figma-сторінка: `Switch` · Файл `3MbdWPLOGBjBj92Y3EnPYN`_

Перемикач увімк./вимк.

## `Switch`

Node `78315:499274` · варіантів: **6** · базовий розмір 77×24

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| State | variant | Default · Hover · Disabled | Default |
| Checked | variant | False · True | False |
| Label | boolean |  | true |

**Токени (Theme):** `switch/gap`, `switch/padding`, `switch/borderRadius`, `switch/borderWidth`, `switch/bg/*`, `switch/br/*`, `switch/indicator/*`, `switch/checked/*`

**Типографіка:** text/md

## Використання

Профіль (налаштування), Dropdown/Item (слот).

## У коді (пропозиція API)

```tsx
<Switch checked onCheckedChange disabled>Text</Switch>
```

## Правила

- role=switch, анімація індикатора 150–200 мс.
