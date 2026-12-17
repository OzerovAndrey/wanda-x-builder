# Accordion

_Рівень: **Atom** · Figma-сторінка: `Accordion` · Файл `3MbdWPLOGBjBj92Y3EnPYN`_

Розкривний рядок із заголовком і прихованим контентом. Використовується у FAQ, правилах, футері (мобільні списки посилань).

## `Accordion`

Node `33405:879002` · варіантів: **6** · базовий розмір 320×48

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| State | variant | Closed · Mixed · Opened | Closed |
| Heading | variant | False · True (заголовок стилем heading) | False |
| Image | boolean | іконка/зображення зліва | false |
| Caption | boolean | підпис праворуч (напр. «+25%») | false |
| Layout | slot | контент, що розкривається |  |
| ↳ 💠 | slot | довільний елемент у рядку |  |

**Анатомія:** Wrapper (title + caption) + Arrow (chevron-down)

**Вкладені компоненти:** chevron-down

**Токени (Theme):** `accordion/gap`, `accordion/paddingH|V`, `accordion/borderRadius`, `accordion/borderWidth`, `accordion/bg`, `accordion/br`, `accordion/title`, `accordion/slot/size`, caption → `tt/success`

**Типографіка:** text/lgStronger (заголовок), text/smStrong (caption)

## Використання

Сторінки FAQ/Rules, Footer (3xs–lg: блоки посилань згорнуті в акордеон).

## У коді (пропозиція API)

```tsx
<Accordion title="Title" caption="+25%" heading={false} defaultOpen={false}>
  {children}
</Accordion>
```

## Правила

- Стан Mixed = частково відкритий (у групі); у коді керується зовнішнім станом групи.
- Стрілка повертається на 180° при Opened, анімація висоти контенту.
