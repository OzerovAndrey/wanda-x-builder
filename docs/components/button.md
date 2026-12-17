# Button

_Рівень: **Atom** · Figma-сторінка: `Button` · Файл `3MbdWPLOGBjBj92Y3EnPYN`_

Основна кнопка дії. Найбільш використовуваний компонент (377 інстансів лише на Home).

## `Button`

Node `27590:27154` · варіантів: **144** · базовий розмір 82×40 (md)

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Variant | variant | Accent · Primary · Secondary · Text · Link · Static | Accent |
| Size | variant | lg · md · sm | md |
| State | variant | Default · Hover · Active · Disabled | Default |
| Only Icon | variant | False · True | False |
| ⬅️ Icon | boolean | іконка зліва | false |
| Icon ➡️ | boolean | іконка справа | false |
| ↳ 💠 | instance swap | іконки |  |
| Badge | boolean | Badge/Counter у куті | false |
| Arrow | boolean | chevron-down (для меню) | false |
| Label | boolean |  | true |

**Анатомія:** Wrapper (icon + label + icon) · Arrow · Badge/Counter

**Вкладені компоненти:** Badge/Counter, іконки

**Токени (Theme):** `btn/height/<size>`, `btn/paddingH/<size>`, `btn/gap/<size>`, `btn/borderRadius/<size>`, `btn/iconSize/<size>`, `btn/<variant>/bg/<state>` (градієнт зі `start|end`), `btn/<variant>/br/<state>`, `btn/<variant>/color/<state>`, `btn/<variant>/arrow/<state>`, `btn/<variant>/boxShadow/<state>`. Static = `btn/accent/contrast/*`. `btn/neutral/*` у Figma-варіантах не використовується.

**Deprecated (не використовуємо):** `btn/textInvert`, `btn/tertiaryInvert`, `btn/neutralInvert`, `btn/textPaddingH`, `btn/secondary/boxShadow`, `btn/accent/contrast/boxShadow`, `btn/text|link/bg|br/default|disabled`.

**Борг у GitLab:** живі токени `btn/borderRadius/*` і `btn/accent/contrast/bg/*` досі посилаються на deprecated `override.btn.*` (значення 9999 і білий). У Builder вони працюють, бо резолвляться в значення.

**Типографіка:** btn/<size> (fontWeight/btn)

## Використання

Скрізь: Header, Modal, Empty, Notification, картки, банери, Quick pay, Datepicker. Accent = головна дія (CTA), Primary = вторинна важлива, Secondary = нейтральна, Text/Link = третинні, Static = на зображеннях/банерах.

## У коді

Реалізація: `src/components/Button/Button.tsx` + `Button.css` (тільки CSS-змінні `--btn-*`, `--badge-*`).

Як перенесено з Figma (звірено з вузлом `77745:319213`):
- Структура: root (paddingH, stroke, fill, effect) → Wrapper (`btn/gap`) → іконка / label / іконка, далі Arrow і Badge/Counter.
- Fill покриває весь фрейм, stroke у Figma **inside** і малюється поверх fill. У CSS це `box-shadow: inset 0 0 0 borderWidth/default <btn/…/br>`, а не `border`. Інакше градієнт повторюється під бордером (видно смужку 1px зверху) і зсувається padding.
- `max-width: 420px`, Badge/Counter md: 14px (`badge/counter/size/md`), offset −5px.

```tsx
<Button variant="accent" size="md" startIcon={<Plus/>} endIcon={...} badge={3} arrow iconOnly={false} disabled={false}>Deposit</Button>
```

## Правила

- Hover/Active/Disabled — CSS-стани (:hover, :active, [disabled]), не пропси.
- Фон — градієнт start→end + тінь-ефект `btn/<variant>/boxShadow/<state>`.
- На екрані один Accent CTA на блок.
- Текст кнопки — дієслово дії («Deposit», «Play»), не «Submit».
