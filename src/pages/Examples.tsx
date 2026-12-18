import { useState, type ReactNode } from 'react';
import { t } from '../lib/i18n';
import { BRANDS, type TokenInfo } from '../lib/tokens';
import { Canvas, TokenTable } from './parts';
import { Live } from '../components/Live/Live';
import { initial, choices, setsFor, type Entry, type SetInfo, type Values } from '../components/Live/model';

export function Example({
  title,
  note,
  children,
  apply,
}: {
  title: string;
  note: string;
  children: ReactNode;
  apply?: () => void;
}) {
  return (
    <article className="demo-card">
      <Canvas className="demo-surface">{children}</Canvas>
      <div className="demo-caption">
        <h3>{title}</h3>
        <p>{note}</p>
        {apply && (
          <button type="button" onClick={apply}>
            {t('Try in playground', 'Відкрити в пісочниці')} ↑
          </button>
        )}
      </div>
    </article>
  );
}

export function Examples({ children }: { children: ReactNode }) {
  return (
    <section className="demo-section">
      <h2>{t('Examples', 'Приклади')}</h2>
      <div className="demo-grid">{children}</div>
    </section>
  );
}

export function ReferenceInfo({
  set,
  tokens,
  children,
}: {
  set: SetInfo;
  tokens: TokenInfo[];
  children: ReactNode;
}) {
  const [expanded, toggle] = useState(false);
  return (
    <>
      <section className="demo-section">
        <h2>{t('Properties', 'Властивості')}</h2>
        <div className="catalog-table">
          <table className="ttable">
            <thead>
              <tr>
                {[
                  t('Property', 'Властивість'),
                  t('Type', 'Тип'),
                  t('Values', 'Значення'),
                  t('Default', 'Типово'),
                ].map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {set.rows.map((r, i) => (
                <tr key={i}>
                  {r.map((v, j) => (
                    <td key={j}>{v || '—'}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {set.node && (
          <a
            className="figma-source"
            target="_blank"
            rel="noreferrer"
            href={
              'https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=' + set.node.replace(':', '-')
            }
          >
            {set.title} · Figma ↗
          </a>
        )}
      </section>
      <section className="demo-section">
        <h2>{t('Brand comparison', 'Порівняння брендів')}</h2>
        <div className="demo-brands">
          {BRANDS.map((b) => (
            <article key={b.id}>
              <h3>{b.name}</h3>
              {['default', 'inverse'].map((th) => (
                <Canvas key={th} data-brand={b.id} data-theme={th} className="compare-preview">
                  <small>{th === 'default' ? 'Default' : 'Inverse'}</small>
                  {children}
                </Canvas>
              ))}
            </article>
          ))}
        </div>
      </section>
      {tokens.length > 0 && (
        <details className="demo-tokens" onToggle={(e) => toggle(e.currentTarget.open)}>
          <summary>{t('Design tokens', 'Токени дизайну')}</summary>
          {expanded && <TokenTable tokens={tokens} />}
        </details>
      )}
    </>
  );
}

type Preset = [string, string, number, Values];
function presets(id: string): Preset[] {
  switch (id) {
    case 'badge':
      return [
        ['Count unread messages', 'Кількість непрочитаних повідомлень', 0, { Text: '12', Size: 'lg' }],
        ['Signal an update without a number', 'Нова подія без лічильника', 1, {}],
        ['Label a new offer', 'Мітка нової пропозиції', 2, { Text: t('New', 'Нове'), Variant: 'Accent1' }],
        [
          'Highlight a limited offer',
          'Пропозиція з обмеженим часом',
          2,
          { Text: t('Ends in', 'До кінця'), Timer: 'true', Variant: 'Attention' },
        ],
      ];
    case 'image':
      return [
        ['Square artwork, 160 × 160', 'Квадратне зображення, 160 × 160', 0, {}],
        ['Shop artwork, 235 × 160', 'Зображення для магазину, 235 × 160', 0, { Type: 'only Shop' }],
        ['Centered foreground, 88 × 88 on 207 × 88', 'Передній шар 88 × 88 по центру фону 207 × 88', 1, {}],
        ['Leave the left side clear for text', 'Вільний простір для тексту ліворуч', 1, { Position: 'Right' }],
      ];
    case 'input':
      return [
        ['Ask for an email address', 'Запит електронної адреси', 0, { Helper: 'true' }],
        ['Explain a validation error', 'Пояснення помилки введення', 0, { State: 'Error', Helper: 'true' }],
        ['Show a saved value', 'Збережене значення', 0, { State: 'Filled' }],
        ['Collect a longer message', 'Введення довгого повідомлення', 1, { Text: t('Message', 'Повідомлення') }],
      ];
    case 'progress':
      return [
        ['Show how much is complete', 'Частка виконаного завдання', 0, { Percent: '35' }],
        [
          'Compact secondary indicator',
          'Компактний додатковий індикатор',
          0,
          { Size: 'sm', Variant: 'Secondary', Percent: '70' },
        ],
        ['Fit a percentage into a compact space', 'Відсоток у компактному вигляді', 1, { Percent: '75' }],
        ['Divide a task into steps', 'Поділ завдання на етапи', 2, { Items: 'Primary, Primary, Track, Track' }],
      ];
    case 'notification':
      return [
        ['Confirm a change', 'Підтвердження зміни', 0, { Description: 'true' }],
        [
          'Offer a next step after an error',
          'Наступна дія після помилки',
          0,
          { Variant: 'Danger', Text: t('Could not save', 'Не вдалося зберегти'), Actions: 'true' },
        ],
      ];
    case 'accordion':
      return [
        ['Keep supporting details hidden', 'Згорнутий опис', 0, { State: 'Closed' }],
        ['Reveal the answer and icon', 'Розгорнута відповідь з іконкою', 0, { State: 'Opened', Image: 'true' }],
      ];
    case 'switch':
    case 'checkbox':
    case 'radio':
      return [
        ['Off by default', 'Вимкнено за замовчуванням', 0, { Text: t('Notifications', 'Сповіщення') }],
        ['Current selection', 'Поточний вибір', 0, { Checked: 'True', Text: t('Notifications', 'Сповіщення') }],
        [
          'Unavailable option',
          'Недоступний варіант',
          0,
          { State: 'Disabled', Text: t('Notifications', 'Сповіщення') },
        ],
      ];
    default:
      return [];
  }
}

export function LiveExamples({
  entry,
  number,
  apply,
}: {
  entry: Entry;
  number: number;
  apply: (i: number, v: Values) => void;
}) {
  const sets = setsFor(entry);
  const set = sets[number];
  const cards = presets(entry.id);
  if (!cards.length) {
    const row = set.rows.find((r) => choices(r).length > 1) || set.rows.find((r) => r[1] === 'boolean');
    if (row) {
      const opts = row[1] === 'boolean' ? ['false', 'true'] : choices(row);
      for (const value of opts)
        cards.push([row[0] + ' · ' + value, row[0] + ' · ' + value, number, { [row[0]]: value }]);
    }
    if (!row || cards.length < 3)
      for (const [i, s] of sets.entries()) {
        if (i !== number || !row) cards.push(['Default settings', 'Типові налаштування', i, {}]);
        if (cards.length >= 4) break;
      }
  }
  return (
    <Examples>
      {cards.map(([en, uk, i, patch], j) => {
        const target = sets[i],
          values = { ...initial(target), ...patch };
        const variants = entry.id === 'badge' && j < 3 ? choices(target.rows[0]) : [];
        return (
          <Example key={target.title + j + en} title={target.title} note={t(en, uk)} apply={() => apply(i, patch)}>
            {variants.length ? (
              variants.map((v, k) => (
                <Live
                  key={v}
                  id="badge"
                  part={target.title}
                  values={{ ...values, Variant: v, ...(i === 0 ? { Text: ['12', '3', '99+'][k] } : {}) }}
                />
              ))
            ) : (
              <Live id={entry.id} part={target.title} values={values} />
            )}
          </Example>
        );
      })}
    </Examples>
  );
}
