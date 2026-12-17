# Dropdown

_Рівень: **Atom** · Figma-сторінка: `Dropdown` · Файл `3MbdWPLOGBjBj92Y3EnPYN`_

Випадаюче меню/поповер, прив'язаний до тригера, і пункти списку для нього.

## `Dropdown`

Node `77787:316988` · варіантів: **8** · базовий розмір 40×40

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Position | variant | Top/Bottom — Left/Center/Right · Left — Center · Right — Center | Top — Left |
| Trigger | slot | елемент, що відкриває |  |
| Show | boolean | видимість поповера | true |
| Popover | boolean | режим поповера | false |
| Header [sticky] | boolean | липкий заголовок | false |
| Body / Body2 / Body3 | slot | секції вмісту |  |

**Токени (Theme):** `dropdown/bg`, `dropdown/borderRadius`, `dropdown/paddingH|V`, `dropdown/header/paddingT|B`; тінь `dropdown/boxShadow`

## `Dropdown/Item`

Node `46786:80283` · варіантів: **3** · базовий розмір 240×48

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| State | variant | Default · Hover · Selected | Default |
| ⬅️ Icon / Icon ➡️ | boolean | іконки | false |
| ⬅️ Slot / Slot ➡️ | boolean | довільні елементи (аватар, прапор, Switch) | false |
| Caption | boolean | другий рядок | false |
| ↳ Container | slot |  |  |

**Токени (Theme):** `dropdown/item/gap`, `dropdown/item/paddingH|V`, `dropdown/item/borderRadius`, ~~`dropdown/item/border/<state>`~~ _(deprecated у GitLab)_, `dropdown/item/label`, `dropdown/item/caption`

**Типографіка:** text/mdStrong (label), text/md (caption)

## Використання

Header xl/2xl (мова, профіль), Sidebar, Datepicker (вибір місяця/року), Authorization (країна/код).

## У коді (пропозиція API)

```tsx
<Dropdown trigger={<Button/>} placement="bottom-start" header={...}>
  <DropdownItem icon={<Flag/>} caption="..." selected>Label</DropdownItem>
</Dropdown>
```

## Правила

- Позиціонування — через floating-ui/Radix Popover, 8 позицій як у Figma.
- Закриття по Esc і кліку поза; фокус-трап для клавіатури.
