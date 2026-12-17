# 00. Глосарій

| Термін | Значення |
|---|---|
| **ДС (дизайн-система)** | Набір токенів, компонентів і правил, з яких будуються всі продукти |
| **Токен** | Іменоване значення дизайну (колір, відступ, радіус, шрифт). У Figma це Variable, у коді CSS-змінна |
| **Колекція Product** | Бренд-шар токенів. Моди MB, SC, BB, XON = бренди |
| **Колекція Theme** | Компонентний шар токенів (`btn/*`, `input/*` …). Моди Default / Inverse. Значення є аліасами на Product |
| **Бренд** | Мод колекції Product. Перемикається атрибутом `data-brand` |
| **MB** | Mr.Bet (mr.bet) |
| **SC** | SpinCity (6spincity.global) |
| **BB** | Bruce Bet (4brucebet.club) |
| **XON** | Xon (xon.bet) |
| **Тема (Default / Inverse)** | Мод колекції Theme. Inverse призначений для інвертованих блоків або екранів |
| **Atom / Molecule / Organism** | Рівні Atomic Design: найпростіші елементи, їхні комбінації та великі блоки інтерфейсу |
| **Variant** | Variant-властивість Figma (напр. `Size: lg/md/sm`). У коді це enum-пропс |
| **Slot** | Місце в компоненті для довільного вмісту. У коді це `children` або іменований слот |
| **Instance swap** | Підміна вкладеного компонента (найчастіше іконки). У коді це ReactNode-пропс |
| **Breakpoint** | Ширина екрана, на якій змінюється лейаут: 3xs 320 … 3xl 1920 |
| **Layout** | Каркас сторінки (Header, Sidebar або TabBar, Main Area, Footer) для конкретного breakpoint |
| **Section** | Блок сторінки: Heading + контент + Navigator |
| **Block** | Елемент, що кладеться в Section: карусель Thumb, картка, банер, таблиця |
| **Component library** | Код компонентів (React) |
| **Docs portal / Playground** | Сайт-документація з живими прикладами (як Storybook) |
| **Page builder** | Візуальний конструктор сторінок із компонентів ДС |
| **Code Connect** | Зв'язок Figma-компонента з його кодом |
| **ADR** | Architecture Decision Record: короткий запис прийнятого рішення та його причин |
