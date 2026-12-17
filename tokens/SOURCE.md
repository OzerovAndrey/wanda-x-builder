# Звідки токени

Ця папка є **знімком** токенів з GitLab `ys/design/wanda-x` (Tokens Studio). Вручну тут нічого не правимо.

- Коміт GitLab: `1dc1f73` (main, 2026-12-17 14:34 UTC, «Merge branch 'staging' into 'main'»)
- Скопійовано: `$metadata.json`, `$themes.json`, `{mb,sc,bb,xon}/{core,map,custom}.json`, `{default,inverse}/{alias,component}.json`
- Не скопійовано: `default/component-1.json` (невідстежуваний старий експорт у локальному клоні)

## Як оновити

1. Оновити локальний клон GitLab (`git pull --ff-only`, у GitLab нічого не пишемо).
2. Скопіювати ті самі файли сюди і змінити коміт вище.
3. `npm run tokens` згенерує `src/generated/tokens.css` (CSS-змінні для 4 брендів × 2 тем) і `catalog.json`.

## Як генеруються CSS-змінні

`scripts/build-tokens.mjs` → Style Dictionary 5 + `@tokens-studio/sd-transforms` (рахує модифікатори lighten/darken/mix/alpha, як фронт `wl-front-react-ys`).
Для кожної пари бренд × тема набір: `<brand>/core` (тільки як джерело) + `<brand>/map` + `<brand>/custom` + `default/alias` + `default/component` (+ `inverse/alias` і `inverse/component` для Inverse).
Селектор: `[data-brand="mb|sc|bb|xon"][data-theme="default|inverse"]`. Назва: `btn.accent.bg.default` → `--btn-accent-bg-default`.

У CSS **не потрапляють**: токени з `$deprecated`, групи `core.*` і `override.*`, компонентні токени тих компонентів, яких ще немає в Builder.
