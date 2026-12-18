# Timer

_Рівень: **Atom** · Figma-сторінка: `Timer` · Файл `3MbdWPLOGBjBj92Y3EnPYN`_

Зворотний відлік (дні/години/хвилини/секунди) або дата.

## `Timer`

Node `77857:445144` · варіантів: **24** · базовий розмір 69×20

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Size | variant | md · sm · xs | md |
| Date | variant | False · True (показ дати замість відліку) | False |
| Background | variant | True · False (клітинки з фоном) | False |
| Highlighted | variant | False · True (акцент, мало часу) | False |
| Label | boolean | «Ends in:» | false |
| Day / Hour / Minute / Second | boolean | які одиниці показувати | Hour, Minute |
| Unit | boolean | підписи d/h/m/s | true |
| Splitter | boolean | двокрапки | false |

**Токени (Theme):** `timer/gap`, ~~`timer/color/*`~~ _(deprecated у GitLab)_, `labelTimer`; label → `tt/secondary`, цифри → `tt/primary`

**Типографіка:** text/md, text/mdStronger

## Використання

Badge/Default (таймер), картки турнірів/лотерей, Campaign, Race card, Home.

## У коді (пропозиція API)

```tsx
<Timer endsAt={date} units={['d','h','m']} size="md" label="Ends in:" background highlighted />
```

## Правила

- Оновлення раз на секунду тільки якщо показані секунди; інакше раз на хвилину.
