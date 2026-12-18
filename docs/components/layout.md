# Layout

_Рівень: **Organism** · Figma-сторінка: `Layout` · Файл `3MbdWPLOGBjBj92Y3EnPYN`_

Каркас сторінки для кожного breakpoint зі слотом Main Area. Основа для конструктора сторінок.

## `Layout/3xs · 2xs · xs · sm · md · lg · xl · 2xl · 3xl`

Node `78298:354097 · 77897:519039 · 77897:519045 · 77897:519051 · 77897:519057 · 78298:353447 · 47218:326963 · 77897:318694 · 77897:322536` · варіантів: **9** · базовий розмір 320 · 360 · 412 · 640 · 768 · 1024 · 1096 · 1288 · 1920

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Main Area | slot | контент сторінки (Section-и) |  |
| Footer | boolean |  | true |
| TabBar | boolean | тільки 3xs–lg | true |

**Анатомія:** 3xs–lg: TabBar + Header + Main Area + Footer (вертикально). xl–3xl: Sidebar/Desktop + Wrapper (Header + Main Area + Footer) горизонтально.

**Токени (Theme):** `layout/bg`, `layout/paddingH/xs|md|lg`; ~~`maxWidth/content`~~ _(deprecated у GitLab)_, `cstm/layout/*`

## Використання

Кожна сторінка продукту починається з Layout. Найчастіші: 3xs (50 інстансів) і xl (46) — дизайн робиться парами mobile/desktop.

## У коді (пропозиція API)

```tsx
<AppLayout>  {/* сам обирає Header/Sidebar/TabBar/Footer за шириною */}
  <Section .../>
</AppLayout>
```

## Правила

- Breakpoints: 3xs 320, 2xs 360, xs 412, sm 640, md 768, lg 1024, xl 1096, 2xl 1288, 3xl 1920.
- Sidebar з'являється з xl; нижче — TabBar знизу.
- Ширина контенту: у Figma `maxWidth/content`, у GitLab цей токен deprecated. Заміну треба уточнити в дизайнерів.
- Відступи в токенах мають лише три розміри (`layout/paddingH` xs/md/lg, `section/*` xs/lg). Мапінг breakpoint → розмір див. у [RULES §4](../../RULES.md).
