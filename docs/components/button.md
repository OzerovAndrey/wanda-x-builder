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

**Токени (Theme):** `btn/height/<size>`, `btn/paddingH/<size>`, `btn/gap/<size>`, `btn/borderRadius/<size>`, `btn/iconSize/<size>`, `btn/<variant>/bg/start|end/<state>`, `btn/<variant>/br/<state>`, `btn/<variant>/color/<state>`; є також `btn/accent/contrast/*`, `btn/neutral`; ~~`btn/textInvert`, `btn/tertiaryInvert`, `btn/neutralInvert`~~ _(deprecated у GitLab)_

**Типографіка:** btn/<size> (fontWeight/btn)

## Використання

Скрізь: Header, Modal, Empty, Notification, картки, банери, Quick pay, Datepicker. Accent = головна дія (CTA), Primary = вторинна важлива, Secondary = нейтральна, Text/Link = третинні, Static = на зображеннях/банерах.

## У коді (пропозиція API)

```tsx
<Button variant="accent" size="md" startIcon={<Plus/>} endIcon={...} badge={3} arrow iconOnly={false} disabled={false}>Deposit</Button>
```

## Правила

- Hover/Active/Disabled — CSS-стани (:hover, :active, [disabled]), не пропси.
- Фон — градієнт start→end + тінь-ефект `btn/<variant>/boxShadow/<state>`.
- На екрані один Accent CTA на блок.
- Текст кнопки — дієслово дії («Deposit», «Play»), не «Submit».
