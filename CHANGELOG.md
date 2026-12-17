# Changelog

## 2026-12-17 (звірка з GitLab)
- Додано `docs/02-gitlab-tokens-reconciliation.md` і ADR `docs/decisions/001-tokens-source.md`.
- RULES §2: нова архітектура токенів (core → map → cstm, alias `tt/*` → component), deprecated-групи, таблиця брендів зі шрифтами й темами; §4: мапінг breakpoint → розмір відступів; §5: тема за замовчуванням залежить від бренду.
- Аудит: оновлено розділ токенів і відповіді на відкриті питання.
- Компоненти: позначено deprecated і неіснуючі токени (14 файлів), переписано токени Tabs, оновлено Menu (label, selected), Sidebar, Footer, Table.
- Скіл: нові шари токенів і часті помилки.

## 2026-12-17
- Перший прототип Builder (Vite + React + TS): Foundations і компонент Button, перемикач брендів MB/SC/BB/XON і тем Default/Inverse. Деплой на GitHub Pages.
- Токени імпортуються знімком з GitLab (`tokens/`, коміт `1dc1f73`) і генеруються в CSS-змінні через Style Dictionary + sd-transforms. Deprecated не потрапляють у CSS.
- Зафіксовано назви брендів (MB/SC/BB/XON) і аудиторію (внутрішня команда).
- Створено базу знань: README, глосарій, аудит Figma-файлу Wanda-X.
- Описано 42 набори компонентів (atoms, molecules, organisms) у `docs/components/`.
- Додано `RULES.md` і скіл `.claude/skills/wanda-x/SKILL.md`.
