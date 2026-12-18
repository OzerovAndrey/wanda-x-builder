# Wanda-X · перевірка 18.12.2026

> Початковий аудит спрощених демо. У [новому перегляді](figma-variants.md) геометрія береться з експорту шарів.

Перевірено зв’язки 101 запису каталогу та Spinner. Порівняння першого набору з початковим прев’ю Builder (Mr.Bet, Default, EN). Розміри в px округлено. Виміряно перший елемент сцени, який може включати обгортку, відкриту панель або інший текст. Збіг розміру не підтверджує збіг стилів. Це не перевірка кожної комбінації станів.

Найперше слід перевірити композицію Account, Modal, Layout, Footer і Sidebar. У Cards, Footer, Header і Layout назва одного запису може охоплювати кілька різних макетів.

| Компонент | Figma | Builder | Дочірні шари першого варіанта Figma |
|---|---|---|---|
| [Accordion](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=33405-879002) | 320×48 | 308×44 | Wrapper, Arrow |
| [Badge](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=46851-515) | 14×14 | 14×14 | Label |
| [Button](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=27590-27154) | 82×40 | 99×40 | Wrapper, Arrow, Badge/Counter |
| [Checkbox](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=78315-499124) | 53×20 | 52×20 | Control, Label |
| [Chip](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=46859-45827) | 60×32 | 75×32 | ⬅️ Icon, Label, Object, Icon ➡️, Badge/Counter, Wrapper |
| [Divider](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=78008-324202) | 80×1 | 80×1 | ⬅️ Line, Label, Line ➡️ |
| [Dropdown](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=77787-316988) | 40×40 | 176×212 | Trigger, Origin |
| [Empty](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=78315-449009) | 288×172 | 308×150 |      ↳ 💠, Wrapper, Button |
| [Image](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=77815-182) | 160×160 | 160×160 |  |
| [Input](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=78201-1158) | 240×48 | 252×48 | Field, Helper |
| [Link](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=29703-172586) | 28×18 | 76×20 | Label |
| [List](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=47820-58472) | 60×20 | 100×60 | Indicator, Label |
| [Menu](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=78859-389) | 249×48 | 210×37 | Icon, Wrapper, Icon |
| [Navigator](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=78112-227231) | 48×8 | 64×8 | Slot |
| [Progress](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=79804-4510) | 200×20 | 200×20 | Label, Track, Value |
| [Radio](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=78315-499199) | 53×20 | 52×20 | Control, Label |
| [Scrollbar](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=79774-18) | 4×88 | 238×126 |  |
| [Segmented](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=78970-888) | 154×40 | 206×40 | Items |
| [Spinner](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=47531-173652) | 24×24 | 24×24 | Vector |
| [Status](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=47052-2374) | 44×20 | 98×32 | Indicator, Icon, Label |
| [Switch](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=78315-499274) | 77×24 | 76×24 | Control, Label |
| [Timer](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=77857-445144) | 69×20 | 136×20 | Label, Wrapper |
| [Tooltip](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=27803-186739) | 40×40 | 148×84 | Trigger, Wrapper |
| [Datepicker](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=78766-184) | 36×36 | 252×234 | Label |
| [Quick pay](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=28031-69022) | 256×112 | 308×112 | Wrapper, Button |
| [Heading](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=67251-370203) | 1096×38 | 268×32 | Wrapper,      ↳ 💠 , Button |
| [Navigation](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=67415-182038) | 328×76 | 204×37 | Wrapper, Items |
| [Notification](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=79448-3428) | 304×57 | 308×48 | Wrapper, Wrapper, Close |
| [Modal](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=79637-25109) | 320×640 | 308×88 |      ↳ 💠, Wrapper |
| [Slider/Banner.](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=78127-161267) | 800×340 | 420×202 | Image/Multi, Overlay, Image/Single, Container, Navigator |
| [Table.](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=79220-4707) | 676×198 | 364×200 | Head, Rows |
| [Tabs](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=77999-315447) | 200×40 | 204×37 | Items |
| [Thumb.](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=46535-3315) | 136×136 | 148×125 | Image/Single, Wrapper, Wrapper |
| [Account](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=78065-174908) | 360×1062 | 308×124 | Wrapper |
| [Balance details](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=49367-47288) | 256×423 | 308×136 | Wrapper, Wrapper, Divider, Wrapper, Divider, Wrapper, Divider, Wrapper |
| [Cards](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=77857-470964) | 362×332 | 308×214 | Image/Bg, Image/Single, Bonus conten, Icons |
| [Footer](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=50658-101633) | 320×2627 | 308×198 | Footer/App banner, Footer/Help banner, Wrapper, Wrapper, Accordion, Wrapper, Divider, Wrapper, Divider, Wrapper |
| [Header](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=78373-240189) | 320×56 | 171×60 | Logo, Wrapper |
| [Layout](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=78298-354097) | 320×2915 | 308×246 | TabBar, Header/3xs, Main Area, Footer/3xs |
| [Sidebar](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=66988-241428) | 80×879 | 56×156 | Wrapper, Divider, Menu, Button, Dropdown |
| [Section](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=78117-335001) | 1096×323 | 308×184 |      ↳ 💠, Heading, Layout, Navigator |
| [Tabbar](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=46941-882007) | 320×84 | 178×54 | Wrapper |

## Розбіжності з таблицями каталогу

Порівняння точних назв без крайніх пробілів і початкових значень boolean та variant. Службові слоти та скорочені назви можуть бути свідомо приховані.

| Вузол | Назви без точного збігу | Інший дефолт у Figma | Інша назва в каталозі |
|---|---|---|---|
| Dropdown · [Dropdown](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=77787-316988) | ↳ Slot, Body, ↳ Slot2, Body2, ↳ Slot3, Body3 | — | — |
| Dropdown · [Dropdown/Item](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=46786-80283) | ⬅️ Icon, Icon ➡️, ↳ 💠, ⬅️ Slot, Slot ➡️, ↳ 💠, ↳ 💠 | — | — |
| Input · [Input](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=78201-1158) | ↳ 💠, ↳ Clear, ↳ Button, ↳ Arrow, ↳ Text, ↳ Arrow, ↳ Icon | — | — |
| Progress · [Progress/Default](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=79804-4510) | Free space | — | — |
| Progress · [Progress/Circle](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=79803-70) | ↳ 💠 | — | — |
| Timer · [Timer](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=77857-445144) | Day, Hour, Second, Minute |  Splitter = true | — |
| Heading · [Heading](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=67251-370203) | ↳ 💠, ↳ 💠 | — | — |
| Navigation · [Navigation](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=67415-182038) | Prev, Next | — | — |
| Notification · [Notification/System](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=79448-3428) | ↳ 2️⃣ | — | — |
| Notification · [Notification/Default](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=79471-3759) | Button | — | — |
| Modal · [Modal/Default](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=79637-25109) | ↳ Title, ↳ 💠, ↳ 💠, ↳ ⬇️ Slot, ↳ ✨ Decor, ↳ Description, ↳ 💠 Labels, ↳ ⬅️ Slot, ↳ 💠, ↳ 💠, ↳ ⬆️ Slot, ↳ 💠, Footer [stiky], ↳ Overline, ↳ Sub-layout, ↳ 💠, ↳ 💠, ⬆️ Banner, ⬅️ Banner, ↳ Title row | — | — |
| Modal · [Modal/Custom](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=81254-23288) | ↳ 💠, ↳ 💠 | — | — |
| Slider/Banner. · [Banner](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=78647-15753) | ↳ Slot, ↳ Subtitle, ↳ Discription | — | — |
| Table. · [Table](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=79220-4707) | Head, Rows | — | — |
| Table. · [Table/Leaderboard](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=79075-3926) | Head, Rows | — | — |
| Table. · [Table/Leaderboard/Row](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=79075-3526) | Cells | — | — |
| Table. · [Table/History](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=79215-294208) | Head, Rows | — | — |
| Table. · [Table/History/Row](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=79215-4246) | Cells | — | — |
| Table. · [Table/Cell](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=79056-3444) | ⬅️ Icon, ↳ 💠 Icon left, Description, Image, ↳ 💠 Image, Icon ➡️, ↳ 💠 Icon right, Label, ↳ Slot | — | — |
| Table. · [Table/Cell [T]](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=88635-10145) | Icon, ↳ 💠, Description, Image, ↳ 💠, Label, Slot, ↳ 💠, Index, Divided, Background, ⬅️ Space, Space ➡️ | — | — |
| Tabs · [Tabs/Item/Default](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=46834-368349) | ↳ 💠 | — | — |
| Tabs · [Tabs/Item/Navigation](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=77999-315583) | ↳ 💠, ⬅️ Icon, Icon ➡️, ↳ 💠 | — | — |
| Thumb. · [Thumb/Default](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=46535-3315) | ↳ Provider, ↳ Game, ↳ Logo | — | — |
| Thumb. · [Thumb/Simple](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=79583-6580) | ⬇️ Game/Provider, ↳ Provider, New, Tournament, ↳ 💠, ↳ Game, ↳ Logo | — | — |
| Thumb. · [Thumb/Random](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=79539-77322) | New, Tournament | — | — |
| Cards · [Card / Bonus](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=77857-470964) | Labes, Subtitle, Discription | — | — |
| Cards · [Card/Bonus/Conten-block/one click](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=60210-117510) | Progress, Timer, Promocode, Additional text, Game | — | Card/Bonus/Conten-block/one click · timer |
| Cards · [Card / Lottery-tournament](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=67677-99456) | ↳ New, ↳ Finished, ↳ Tournament, ↳ Lottery, ↳ Race | Label = false | Card / Lottery-tournament (v1, v2) |
| Cards · [Race/Card](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=80686-41014) | ↳ Now, ↳ Finish | — | — |
| Cards · [shop](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=67873-163682) | Label, Prefix, Bucks, Sale | — | — |
| Cards · [Card / Achievement](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=79460-270366) | Status, State | — | Card / Achievement · Card / Achievement Rewards |
| Cards · [Card/News](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=30866-391415) | — | — | Card/News · News Video |
| Cards · [Card / Trusted](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=79358-293070) | icon, Label, Title, Description | — | Card / Trusted · Card \Thumb collection · Card / Game previev |
| Cards · [Gradient/Winning-now](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=78890-52972) | — | — | Службові фони: Gradient/* · Back/Special |
| Footer · [Footer/3xs](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=50658-101633) | — | — | Footer/3xs · sm · md · lg · xl |
| Header · [Header/3xs](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=78373-240189) | — | — | Header/3xs · 2xs |
| Header · [Header/xl](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=78373-240190) | — | — | Header/xl · 2xl |
| Layout · [Layout/3xs](https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=78298-354097) | — | — | Layout/3xs · 2xs · xs · sm · md · lg · xl · 2xl · 3xl |
