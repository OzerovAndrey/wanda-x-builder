# Section

_Рівень: **Organism** · Figma-сторінка: `Section` · Файл `3MbdWPLOGBjBj92Y3EnPYN`_

Секція сторінки: Heading + контент-слот + Navigator, з опційним градієнтним фоном.

## `Section`

Node `78117:335001` · варіантів: **2** · базовий розмір 1096×323

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Breakpoint | variant | xl · 3xs | xl |
| Layout | slot | контент (карусель, сітка карток) |  |
| ↳ 💠 | slot | фон/декор |  |
| Back | boolean | градієнтний фон | true |

**Вкладені компоненти:** Heading, Navigator

**Токени (Theme):** `section/gap/*`, `section/paddingV/*`, `layout/paddingH/*`, фон ~~`core/brandPreset/forGradients/primary/start|end`~~ _(deprecated у GitLab)_ (потрібна заміна з `cstm/*`)

## Використання

Основний блок, яким наповнюється Main Area. У конструкторі це одиниця, яку додають на сторінку.

## У коді (пропозиція API)

```tsx
<Section heading={<SectionHeading title="Top games"/>} background>
  <Carousel>{thumbs}</Carousel>
</Section>
```
