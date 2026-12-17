# Thumb

_Рівень: **Molecule** · Figma-сторінка: `Thumb.` · Файл `3MbdWPLOGBjBj92Y3EnPYN`_

Мініатюри ігор і провайдерів. Головний «цеглинковий» елемент каруселей (433 Thumb/Default на Home).

## `Thumb/Default`

Node `46535:3315` · варіантів: **4** · базовий розмір 136×136

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| State | variant | Default · Hover · Unavailable · Placeholder | Default |
| New | boolean | бейдж New | false |
| Tournament | boolean | бейдж Tournament | false |
| ⬆️ Game | boolean | назва гри зверху | false |
| ⬇️ Game/Provider | boolean | ↳ Game, ↳ Provider, ↳ Logo | false |
| ↳ 💠 | instance swap | лого провайдера |  |

**Вкладені компоненти:** Image/Single, Badge/Default ×2, лого провайдера

**Токени (Theme):** `thumb/general/borderRadius`, `thumb/*`, `thumbGames/*`

**Типографіка:** text/smStrong

## `Thumb/Simple`

Node `79583:6580` · варіантів: **3**

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| State | variant | Default · Unavailable · Placeholder | Default |
| … | boolean | як у Default |  |

## `Thumb/Provider`

Node `79546:81688` · варіантів: **2**

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Breakpoint | variant | 2xl · 3xs | 3xs |
| Progress | boolean |  | false |

**Вкладені компоненти:** лого, Button (Accent sm)

## `Thumb/Random`

Node `79539:77322` · варіантів: **8**

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| State | variant | Default · Hover · Unavailable · Placeholder | Default |
| Breakpoint | variant | md · 3xs | 3xs |
| New / Tournament | boolean |  | false |

## `Thumb/Button`

Node `79539:81619` · варіантів: **1**

**Анатомія:** Плитка «Show more» з іконкою

**Токени (Theme):** `thumbGames/showMore/*`

## Використання

Каруселі ігор у Section, Gamehall, Search, Providers, 404, Ingame, Card / Winning-now, Card \Thumb collection.

## У коді (пропозиція API)

```tsx
<GameThumb image name provider badges={['new']} state="default" onClick />
<ProviderThumb logo onClick />
```

## Правила

- Hover показує оверлей з кнопкою Play.
- Placeholder — скелетон під час завантаження.
