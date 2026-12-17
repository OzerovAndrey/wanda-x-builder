# RULES — правила дизайн-системи Wanda-X і Wanda-X Builder

Єдиний звід правил для дизайнерів, розробників і AI-агентів. Якщо правило тут суперечить макету, питання піднімається до команди ДС. Мовчки обходити правило не можна.

## 1. Джерела правди

| Що | Де | Доступ |
|---|---|---|
| Компоненти, варіанти, композиція | Figma «WandaX» `3MbdWPLOGBjBj92Y3EnPYN` | читання |
| **Актуальні токени** | GitLab `git.slygods.com/ys/design/wanda-x` | **тільки читання. Ніяких комітів, гілок, MR** |
| Документація та код Builder | GitHub `OzerovAndrey/wanda-x-builder` | робочий репозиторій |

Токени в Builder тільки імпортуються з GitLab. Вручну їх не правимо. Якщо значення у Figma і GitLab розходяться, правим вважається GitLab, а розбіжність записується в `docs/decisions/`.

## 2. Токени

1. Два шари:
   - **Product** (бренд). Моди MB · SC · BB · XON. Тут примітиви `core/*`, семантика `fg/bg/accent1-3/success/warning/danger/info`, шрифти, `override/*`.
   - **Theme** (компоненти). Моди Default · Inverse. ~1 300 токенів `btn/*`, `input/*`, `modal/*`… Майже всі вони є аліасами на Product.
2. Компонент використовує **тільки Theme-токени** свого простору (`btn/*` для Button). На `core/*` напряму він не посилається. Винятки, які вже є у Figma (Footer, TabBar, Account/Notification), позначені як борг.
3. У коді токен стає CSS-змінною: `btn/accent/bg/start/default` → `--btn-accent-bg-start-default`.
4. Бренд перемикається через `data-brand="mb|sc|bb|xon"` на `<html>`, тема через `data-theme="default|inverse"`. Ці атрибути можна вкладати: inverse-блок усередині сторінки.
5. Hex, px і назви шрифтів у компонентах не хардкодимо. Усе береться через змінні.

## 3. Компоненти

1. **Інстанс, а не імітація.** Якщо елемент існує в ДС, використовується він. Перемальовувати його не можна.
2. Figma-властивості мапляться на пропси:
   - `Variant`, `Size` та інші variant-властивості → enum-пропс у camelCase (`variant="accent"`);
   - boolean → boolean-пропс або наявність контенту (`startIcon`);
   - instance swap → `ReactNode`-пропс;
   - slot → `children` або іменований слот;
   - `State` (Hover/Active/Focus/Disabled) → **CSS-стан**, не пропс. Винятки: `selected`, `checked`, `open`, `error`.
3. Розміри: `lg · md · sm · xs`. За замовчуванням `md`.
4. Кольорові варіанти: `accent1 · accent2 · accent3 · success(positive) · warning(attention) · danger(important) · info · default`.
5. Назви з помилками у Figma (Discription, Labes, Conten-block, Promocod, previev, stiky) у коді пишемо правильно. Мапінг зберігаємо в Code Connect.
6. Кожен компонент у Builder має: доку (`docs/components/<name>.md`), схему пропсів (для пісочниці та конструктора), демо-дані, сторі з усіма варіантами × 4 бренди × 2 теми.

## 4. Лейаути та breakpoint'и

| bp | 3xs | 2xs | xs | sm | md | lg | xl | 2xl | 3xl |
|---|---|---|---|---|---|---|---|---|---|
| px | 320 | 360 | 412 | 640 | 768 | 1024 | 1096 | 1288 | 1920 |
| Навігація | TabBar | TabBar | TabBar | TabBar | TabBar | TabBar | Sidebar | Sidebar | Sidebar |
| Header | 3xs | 2xs | 2xs | 2xs | 2xs | 2xs | xl | 2xl | 2xl |

- Сторінка будується як **Layout → Section → Blocks**. Layout сам обирає Header, Sidebar або TabBar і Footer за шириною.
- `Main Area` приймає тільки Section-и (або повноекранні блоки на кшталт Hero/Slider).
- Section = Heading + контент (карусель / сітка / таблиця) + Navigator опційно.
- Відступи беруться з `layout/paddingH/*`, `section/gap/*` і `section/paddingV/*`. Довільних значень бути не може.
- Дизайн і перевірка завжди йдуть парою: мобільний (3xs) і десктоп (xl).

## 5. Стиль і контент

- Темна тема за замовчуванням. Яскравий червоний (`danger/important`) лише для критичних станів і лічильників.
- Один Accent CTA на блок. Текст кнопки описує дію: «Deposit», «Play now», «Claim bonus».
- Бейдж або лічильник з нулем не показуємо.
- Заголовки використовують `fontFamily/heading` (heading/*), текст використовує `fontFamily/default` (text/*).
- Фони карток задаються лише градієнтами з `cstm/card/bg/*`.
- **Інтерфейс самого Builder** (шапка, сайдбар, сторінки, пісочниця) будуємо строго за [`docs/ui-guidelines.md`](docs/ui-guidelines.md). Це обов'язково для кожної нової сторінки й кожного компонента.

## 6. Доступність

- Контраст тексту за WCAG AA. Для кожного бренду перевіряється автоматично в CI.
- Усі інтерактивні елементи працюють з клавіатури й мають видимий фокус.
- Modal, Dropdown і Tooltip отримують фокус-трап, закриваються по Esc і мають aria-атрибути (через Radix).
- Анімації поважають `prefers-reduced-motion`.

## 7. Робота з репозиторіями

- GitLab `wanda-x`: **тільки читання**. Ніяких push, гілок, MR і коментарів.
- GitHub `wanda-x-builder`: зміни йдуть через гілку та PR. Документація послідовна: `docs/NN-*.md`, рішення фіксуються в `docs/decisions/NNN-*.md`, хронологія в `CHANGELOG.md`.
- Будь-яка зміна токенів або компонентів у Figma оновлює відповідний `docs/components/*.md`.
