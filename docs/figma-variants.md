# Варіанти Wanda-X

У каталозі 43 сторінки, 129 наборів і 716 прев’ю. Звірено перелік сторінок WandaX і структуру Table у Figma Desktop. Шари взято з попереднього експорту. Banner і Slider розділено. Попередні приклади таблиць збережено в [архіві](components/archive/table.md).

Основний перегляд і мініатюри використовують збережений експорт видимих шарів. Властивості перемикають реальні комбінації. Якщо обрана комбінація відсутня, зберігаємо максимум інших вибраних властивостей. Посилання Figma веде на поточний вузол. Масштаб 1:1 показує вихідні розміри у CSS-пікселях.

## Обмеження

- Дані оновлюються під час експорту. На сайті немає ключів доступу до Figma.
- Картинки замінені заповнювачами. Компонент Image використовує наявний заповнювач. Електронні адреси й довгі номери з прикладів замінені під час пакування.
- Зафіксовано геометрію видимих шарів, без автоматичного перерахунку Auto Layout при редагуванні тексту. Приховані слоти й довільна заміна вкладених компонентів не експортуються. У вкладці демо окремі властивості та поведінка змодельовані вручну.
- Для фарб використано першу заливку та обведення. Маски, змішані стилі тексту, градієнти й ефекти можуть відрізнятися. Відповідники застарілих кольорів у Scene.tsx є наближенням. Локальні режими Default та Inverse враховуються окремо від теми сторінки.
- Автотест перевіряє можливість вибору й рендеринг. Візуальна звірка з оригіналом потрібна окремо.

## Оновлення

1. У контексті Figma Plugin API викликати функцію exportWanda з scripts/read-figma.mjs. Другий аргумент — масив об’єктів з id сторінки Builder та node компонента або набору. Поточний список можна отримати локально так

```sh
node -e 'const {catalog}=require("./src/figma/catalog.json"); console.log(JSON.stringify(Object.entries(catalog).flatMap(([id,sets])=>sets.map(({node})=>({id,node})))))'
```

2. Зберегти кожне поле результату як окремий JSON-файл у чистому тимчасовому каталозі поза репозиторієм. Ключ поля є назвою файлу. Для великих відповідей зчитувати частинами й об’єднати перед парсингом. Перевірити текстові дані перед публікацією.
3. Виконати команди з кореня Builder

```sh
node scripts/pack-figma.mjs /path/to/export
npm run build
node scripts/check-figma.mjs
```

4. Звірити прев’ю, теми і посилання з оригіналами. Figma й робочий GitLab використовуються лише для читання.

## Check for updates in Builder

The **Check for updates** button in Components runs read-only checks from the browser. Figma uses the connection saved in Libraries or a temporary `file_content:read` token. The report compares component IDs, variant properties, dimensions and supported paints with the bundled catalog. The first complete scan also records browser-local fingerprints for detecting other Figma layer changes on subsequent scans.

Tokens are compared by set and token path against GitLab `ys/design/wanda-x` on `main`. If GitLab asks for credentials, use a project-scoped token with `read_api`. If the browser cannot reach GitLab, select a local export folder containing `$metadata.json`, `$themes.json` and the sets listed in `$metadata.json`. The dialog does not persist the credentials entered for the check or upload local export files.
