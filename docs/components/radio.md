# Radio

_Рівень: **Atom** · Figma-сторінка: `Radio` · Файл `3MbdWPLOGBjBj92Y3EnPYN`_

Перемикач одного варіанта з групи, простий і у вигляді картки.

## `Radio`

Node `78315:499199` · варіантів: **6** · базовий розмір 53×20

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| State | variant | Default · Hover · Disabled | Default |
| Checked | variant | False · True | False |
| Label | boolean |  | true |

**Токени (Theme):** `radio/gap`, `radio/size`, `radio/borderRadius`, `radio/borderWidth`, `radio/bg/*`, `radio/br/*`, `radio/checked/*`, `radio/indicator/*`

**Типографіка:** text/md

## `Radio/Card`

Node `82236:356040` · варіантів: **6** · базовий розмір 200×56

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| State | variant | Default · Hover · Disabled | Default |
| Checked | variant | False · True | False |
| ⬇️ Slot | boolean | контент під заголовком | false |
| Slot ➡️ | boolean | елемент справа (лого, сума) | false |
| ↳ 💠 | slot |  |  |

**Вкладені компоненти:** Radio

**Токени (Theme):** `radio/card/*`

**Типографіка:** text/lgStronger

## Використання

Cashbox (вибір методу оплати/бонусу), Survey.

## У коді (пропозиція API)

```tsx
<RadioGroup value onChange>
  <Radio value="a">Text</Radio>
  <RadioCard value="b" title="Label" right={<Logo/>}>{details}</RadioCard>
</RadioGroup>
```
