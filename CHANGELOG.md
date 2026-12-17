# Changelog

## 2026-12-17
- Сторінка «Кольори» у стилі Ant Design: колонки палітр зі смугами й простими назвами, без технічних назв токенів.
- Прибрано сторінку «Огляд» і підписи груп у сайдбарі, сайт відкривається одразу на Button.
- Оболонка Builder у легкому стилі: світлий фон, заокруглені картки, мʼякі тіні, пастельні акценти (орієнтири Material 3 і Ant Design). Компоненти Wanda-X лишаються на своїх токенах.
- Перший прототип Builder (Vite + React + TS): Foundations і компонент Button, перемикач брендів MB/SC/BB/XON і тем Default/Inverse. Деплой на GitHub Pages.
- Токени імпортуються знімком з GitLab (`tokens/`, коміт `1dc1f73`) і генеруються в CSS-змінні через Style Dictionary + sd-transforms. Deprecated не потрапляють у CSS.
- Зафіксовано назви брендів (MB/SC/BB/XON) і аудиторію (внутрішня команда).
- Створено базу знань: README, глосарій, аудит Figma-файлу Wanda-X.
- Описано 42 набори компонентів (atoms, molecules, organisms) у `docs/components/`.
- Додано `RULES.md` і скіл `.claude/skills/wanda-x/SKILL.md`.
