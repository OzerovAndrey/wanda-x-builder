# Input

_Рівень: **Atom** · Figma-сторінка: `Input` · Файл `3MbdWPLOGBjBj92Y3EnPYN`_

Текстові поля: однорядкове з префіксом/суфіксом і багаторядкове.

## `Input`

Node `78201:1158` · варіантів: **6** · базовий розмір 240×48

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| State | variant | Default · Hover · Active · Filled · Error · Disabled | Default |
| Label | boolean |  | true |
| Placeholder | boolean |  | true |
| Helper | boolean | підказка/помилка знизу | false |
| Chips | boolean | чипи всередині поля | false |
| Prefix | boolean | ↳ Text (напр. «+380») / ↳ Icon / ↳ Arrow (селект країни) | false |
| Suffix | boolean | ↳ Clear / ↳ Button / ↳ 💠 | false |
| ↳ 💠 Component | instance swap |  |  |

**Вкладені компоненти:** Button (sm), chevron-down, close, іконки

**Токени (Theme):** `input/height`, `input/gap`, `input/paddingH|V`, `input/borderRadius`, `input/borderWidth`, `input/bg/<state>`, `input/br/<state>`, `input/label/*`, `input/placeholder/*`, `input/helper/*`, `input/iconSize`

**Типографіка:** text/lg (значення), text/md (label), text/sm (helper)

## `TextArea`

Node `79337:85827` · варіантів: **6** · базовий розмір 240×80

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| State | variant | як у Input | Default |
| Label | boolean |  | true |
| Helper | boolean |  | false |

**Токени (Theme):** ті самі `input/*`

## Використання

Authorization, Data refinement, Cashbox, промокод у Card / Bonus, Survey.

## У коді (пропозиція API)

```tsx
<Input label="Phone" prefix="+380" suffix={<ClearButton/>} helper="..." error disabled />
<TextArea label="..." rows={4} />
```

## Правила

- Label всередині поля (floating label): при Filled/Active зменшується.
- Error змінює рамку та колір helper; helper = текст помилки.
