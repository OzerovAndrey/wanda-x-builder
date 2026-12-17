import { useLayoutEffect, useState } from 'react';
import { readVar } from '../lib/tokens';
import { t as tr } from '../lib/i18n';
import { DocPage } from './DocPage';

/**
 * Colors in the Ant Design manner: one column per palette, each step a full-width band
 * with a plain label. Every band is painted with the real token variable; the label never
 * shows token names (they live in the component info panels for developers).
 */
type Step = { label: string; v: string }; // v = CSS variable name without --
type Palette = { name: string; note: string; steps: Step[] };

const scale = (base: string, theme: string, steps: string[], label: string): Step[] =>
  steps.map((s) => ({ label: `${label}-${s}`, v: `${base}-${theme}-${s}` }));

type Group = { id: string; title: string; desc: string; items: Palette[] };

function palettes(theme: 'default' | 'inverse'): Group[] {
  const t = theme;
  return [
    {
      id: 'brand',
      title: tr('Brand palettes', 'Палітри бренду'),
      desc: tr('Accent colours the brand builds its buttons, links and highlights from. Every brand has its own values.', 'Акцентні кольори, з яких бренд будує свої кнопки, посилання й виділення. Кожен бренд має власні значення.'),
      items: [
        { name: 'Accent 1', note: tr('Main accent, CTA', 'Головний акцент, CTA'), steps: scale('accent1', t, ['200', '300', '400', '500', '600'], 'accent1') },
        { name: 'Accent 2', note: tr('Second accent', 'Другий акцент'), steps: scale('accent2', t, ['200', '300', '400', '500', '600'], 'accent2') },
        { name: 'Accent 3', note: tr('Third accent', 'Третій акцент'), steps: scale('accent3', t, ['300', '500', '600'], 'accent3') },
      ],
    },
    {
      id: 'neutral',
      title: tr('Neutral colours', 'Нейтральні кольори'),
      desc: tr('Surfaces and content. They decide whether a theme looks light or dark.', 'Поверхні й контент. Саме вони визначають, світлий чи темний вигляд має тема.'),
      items: [
        { name: tr('Background', 'Фон'), note: tr('Neutral surfaces', 'Нейтральні поверхні'), steps: scale('bg', t, ['100', '200', '300', '400', '500'], 'bg') },
        { name: tr('Content', 'Контент'), note: tr('From primary to disabled', 'Від основного до неактивного'), steps: scale('fg', t, ['100', '200', '300', '400'], 'fg') },
      ],
    },
    {
      id: 'functional',
      title: tr('Functional colours', 'Функціональні кольори'),
      desc: tr('Show state: success, warning, error or info. Bright red is only for critical things.', 'Передають стан: успіх, увагу, помилку чи інформацію. Яскравий червоний використовуємо лише для критичного.'),
      items: [
        { name: 'Success', note: tr('Success', 'Успіх'), steps: scale('success', t, ['300', '500', '600'], 'success') },
        { name: 'Warning', note: tr('Warning', 'Увага'), steps: scale('warning', t, ['300', '500', '600'], 'warning') },
        { name: 'Danger', note: tr('Error, important', 'Помилка, важливе'), steps: scale('danger', t, ['300', '500', '600'], 'danger') },
        { name: 'Info', note: tr('Info', 'Інформація'), steps: scale('info', t, ['300', '500', '600'], 'info') },
      ],
    },
    {
      id: 'usage',
      title: tr('Usage', 'Застосування'),
      desc: tr('Ready-made interface colours. Use these in designs and code, not the palette values above.', 'Готові кольори для інтерфейсу. У макетах і коді беремо саме їх, а не значення з палітр вище.'),
      items: [
        {
          name: tr('Text', 'Текст'),
          note: tr('Text and icon colours', 'Кольори тексту та іконок'),
          steps: [
            { label: tr('Primary', 'Основний'), v: 'tt-primary' },
            { label: tr('Secondary', 'Другорядний'), v: 'tt-secondary' },
            { label: tr('Tertiary', 'Третинний'), v: 'tt-tertiary' },
            { label: tr('Disabled', 'Неактивний'), v: 'tt-disabled' },
            { label: tr('Link', 'Посилання'), v: 'tt-link' },
          ],
        },
        {
          name: tr('Backgrounds', 'Фони'),
          note: tr('Cards, blocks, surfaces', 'Картки, блоки, підкладки'),
          steps: [
            { label: tr('Background 1', 'Фон 1'), v: 'bg-neutral-100' },
            { label: tr('Background 2', 'Фон 2'), v: 'bg-neutral-200' },
            { label: tr('Background 3', 'Фон 3'), v: 'bg-neutral-300' },
            { label: tr('Background 4', 'Фон 4'), v: 'bg-neutral-400' },
            { label: tr('Background 5', 'Фон 5'), v: 'bg-neutral-500' },
          ],
        },
        {
          name: tr('Borders', 'Обведення'),
          note: tr('Outlines and dividers', 'Рамки та розділювачі'),
          steps: [
            { label: tr('Primary', 'Основне'), v: 'br-primary' },
            { label: tr('Secondary', 'Другорядне'), v: 'br-secondary' },
            { label: tr('Disabled', 'Неактивне'), v: 'br-disabled' },
            { label: tr('Accent', 'Акцентне'), v: 'br-accent1' },
          ],
        },
        {
          name: tr('Page', 'Сторінка'),
          note: tr('Site section backgrounds', 'Фони розділів сайту'),
          steps: [
            { label: tr('Page', 'Сторінка'), v: `cstm-layout-bg-${t}` },
            { label: tr('Header', 'Хедер'), v: `cstm-header-bg-${t}` },
            { label: tr('Sidebar', 'Сайдбар'), v: `cstm-sidebar-bg-${t}` },
            { label: tr('Footer', 'Футер'), v: `cstm-footer-bg-${t}` },
            { label: tr('Card', 'Картка'), v: `cstm-card-bg-${t}` },
          ],
        },
      ],
    },
  ];
}

/** True for very light colours (composited over the white card): their label uses tt.primary instead of white. */
function isLight(color: string) {
  if (!color) return false;
  const ctx = document.createElement('canvas').getContext('2d')!;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, 1, 1);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 > 0.85;
}

function Column({ p }: { p: Palette }) {
  const [vals, setVals] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState('');
  useLayoutEffect(() => {
    setVals(Object.fromEntries(p.steps.map((s) => [s.v, readVar(s.v)])));
  }, [p]);
  const copy = (hex: string) => {
    navigator.clipboard?.writeText(hex).then(() => {
      setCopied(hex);
      setTimeout(() => setCopied(''), 1200);
    }, () => {});
  };
  return (
    <div className="pal">
      <div className="pal__head">
        <div className="pal__name">{p.name}</div>
        <div className="pal__note">{p.note}</div>
      </div>
      <div className="pal__bands">
        {p.steps.map((s) => {
          const hex = vals[s.v] ?? '';
          return (
            <button
              key={s.v}
              className={`pal__band${/^#f{3}(f{3})?$/i.test(hex) ? ' pal__band--light' : ''}`}
              style={{ background: `var(--${s.v})`, color: isLight(hex) ? 'var(--tt-primary)' : undefined }}
              onClick={() => copy(hex)}
              title={tr('Copy colour', 'Скопіювати колір')}
            >
              <span>{s.label}</span>
              <span className="pal__hex">{copied === hex && hex ? tr('Copied', 'Скопійовано') : hex}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Colors() {
  const theme = (document.documentElement.dataset.theme as 'default' | 'inverse') || 'default';
  return (
    <DocPage
      title={tr('Colors', 'Кольори')}
      intro={tr('Wanda-X colour system for the active brand and theme. Click a colour to copy it.', 'Кольорова система Wanda-X для активного бренду й теми. Натисніть на колір, щоб скопіювати його.')}
      sections={palettes(theme).map((g) => ({
        id: g.id,
        title: g.title,
        desc: g.desc,
        children: <div className="pals canvas">{g.items.map((p) => <Column key={p.name} p={p} />)}</div>,
      }))}
    />
  );
}
