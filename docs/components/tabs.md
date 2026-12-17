# Tabs

_Рівень: **Molecule** · Figma-сторінка: `Tabs` · Файл `3MbdWPLOGBjBj92Y3EnPYN`_

Вкладки з підкресленням або навігаційні вкладки.

## `Tabs`

Node `77999:315447` · варіантів: **2** · базовий розмір 200×40

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Variant | variant | Default · Navigation | Default |
| Items | slot | Tabs/Item/* |  |

## `Tabs/Item/Default`

Node `46834:368349` · варіантів: **8**

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| State | variant | Default · Hover · Selected · Disabled | Default |
| Size | variant | lg · md | md |
| Icon | boolean |  | false |
| Badge | boolean | Badge/Counter | false |

**Типографіка:** text/mdStrong

## `Tabs/Item/Navigation`

Node `77999:315583` · варіантів: **8**

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| State | variant | Default · Hover · Selected · Disabled | Default |
| Size | variant | lg · md | md |
| ⬅️ Icon / Icon ➡️ | boolean |  | false |
| Badge | boolean |  | false |

**Типографіка:** text/lgStrong

## Використання

Профіль, Header/2xl (навігація), бонуси, історія.

## У коді (пропозиція API)

```tsx
<Tabs variant="default" value onValueChange>
  <Tab value="a" icon badge={3}>Label</Tab>
</Tabs>
```

## Правила

- Токени (GitLab main, 2026-12-17) переписано: спільні параметри на рівні `tabs/item/*`: `size/md|lg`, `gap`, `paddingH/md|lg`, `indicator`, `color/default|hover|selected|disabled`.
- `tabs/item/navigation/*`: `bg/default|hover|selected|disabled` (замість старого `fill/*`), новий `borderRadius`. Групи `normal/content` і `border/*` прибрано.
- Стан `Selected` у коді: пропс/атрибут `selected` (не `active`).
