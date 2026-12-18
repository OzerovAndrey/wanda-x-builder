# Wanda-X Builder

Онлайн-платформа на основі мультибрендової дизайн-системи **Wanda-X**. Тут можна переглядати компоненти, бачити їхню поведінку в кожному бренді та збирати з них нові продукти.

> Статус: тестовий етап, для внутрішньої команди.
>
> Бренди: MB (Mr.Bet), SC (SpinCity), BB (Bruce Bet), XON (Xon).
>
> Тестовий сайт: https://ozerovandrey.github.io/wanda-x-builder/
>
> Відкрити [каталог компонентів](https://ozerovandrey.github.io/wanda-x-builder/#components). За замовчуванням відкривається огляд. Усі 42 сторінки мають пісочниці. Групи й порядок відповідають ATOMS, MOLECULES та ORGANISMS у Figma. Складені приклади використовують локальні демодані та спрощені слоти. Зміна властивості оновлює JSX, окремі складені варіанти ще не мають повної візуальної реалізації. Конструктор сторінок заплановано на наступний етап.

## Запуск локально

```bash
npm ci           # Node.js 22, версії з package-lock.json
npm run catalog  # оновити лише довідник після змін Markdown
npm run dev      # генерує токени і запускає Vite
npm run build    # збірка в dist/
```

Код: `src/components/` (компоненти), `src/pages/` (сторінки Builder), `scripts/build-tokens.mjs` (токени → CSS), `tokens/` (знімок з GitLab, див. [tokens/SOURCE.md](tokens/SOURCE.md)). Деплой на GitHub Pages робить `.github/workflows/deploy.yml` після кожного merge в `main`.

## Що це за продукт

Wanda-X Builder складається з трьох шарів:

1. **Бібліотека компонентів** (component library). Компоненти Figma, перенесені в React + TypeScript, із токенами й темами брендів.
2. **Документаційний портал і пісочниця** (docs + playground). Перегляд кожного компонента з перемиканням бренду, теми, варіантів і станів.
3. **Візуальний конструктор** (page builder). Збирання сторінок за схемою Layout → Section → Blocks.

## Як читати документацію

| Файл | Що всередині |
|---|---|
| [RULES.md](RULES.md) | Обов'язкові правила: токени, компоненти, лейаути, стиль, доступність, робота з репозиторіями |
| [docs/00-glossary.md](docs/00-glossary.md) | Терміни |
| [docs/01-figma-ds-audit.md](docs/01-figma-ds-audit.md) | Аудит Figma-файлу Wanda-X |
| [docs/02-gitlab-tokens-reconciliation.md](docs/02-gitlab-tokens-reconciliation.md) | Звірка токенів Figma ↔ GitLab |
| [docs/components/](docs/components/README.md) | Опис кожного компонента |
| [docs/decisions/](docs/decisions/) | Журнал архітектурних рішень (ADR) |
| [AGENTS.md](AGENTS.md) | Карта коду й порядок роботи з компонентами |
| [docs/ui-guidelines.md](docs/ui-guidelines.md) | Правила інтерфейсу Builder |
| [CHANGELOG.md](CHANGELOG.md) | Хронологія змін |

Після деплою GitHub Pages може показувати попередню збірку до 10 хвилин. Для перевірки відкрийте `?v=<короткий SHA>#components` після завершення публікації Pages.

## Джерела

- Figma: файл «WandaX» (`3MbdWPLOGBjBj92Y3EnPYN`)
- Токени: GitLab `ys/design/wanda-x`. **Тільки читання.**
