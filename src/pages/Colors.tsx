import { useLayoutEffect, useState } from 'react';
import { readVar } from '../lib/tokens';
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
      title: 'Палітри бренду',
      desc: 'Акцентні кольори, з яких бренд будує свої кнопки, посилання й виділення. Кожен бренд має власні значення.',
      items: [
        { name: 'Accent 1', note: 'Головний акцент, CTA', steps: scale('accent1', t, ['200', '300', '400', '500', '600'], 'accent1') },
        { name: 'Accent 2', note: 'Другий акцент', steps: scale('accent2', t, ['200', '300', '400', '500', '600'], 'accent2') },
        { name: 'Accent 3', note: 'Третій акцент', steps: scale('accent3', t, ['300', '500', '600'], 'accent3') },
      ],
    },
    {
      id: 'neutral',
      title: 'Нейтральні кольори',
      desc: 'Поверхні й контент. Саме вони визначають, світлий чи темний вигляд має тема.',
      items: [
        { name: 'Фон', note: 'Нейтральні поверхні', steps: scale('bg', t, ['100', '200', '300', '400', '500'], 'bg') },
        { name: 'Контент', note: 'Від основного до неактивного', steps: scale('fg', t, ['100', '200', '300', '400'], 'fg') },
      ],
    },
    {
      id: 'functional',
      title: 'Функціональні кольори',
      desc: 'Передають стан: успіх, увагу, помилку чи інформацію. Яскравий червоний використовуємо лише для критичного.',
      items: [
        { name: 'Success', note: 'Успіх', steps: scale('success', t, ['300', '500', '600'], 'success') },
        { name: 'Warning', note: 'Увага', steps: scale('warning', t, ['300', '500', '600'], 'warning') },
        { name: 'Danger', note: 'Помилка, важливе', steps: scale('danger', t, ['300', '500', '600'], 'danger') },
        { name: 'Info', note: 'Інформація', steps: scale('info', t, ['300', '500', '600'], 'info') },
      ],
    },
    {
      id: 'usage',
      title: 'Застосування',
      desc: 'Готові кольори для інтерфейсу. У макетах і коді беремо саме їх, а не значення з палітр вище.',
      items: [
        {
          name: 'Текст',
          note: 'Кольори тексту та іконок',
          steps: [
            { label: 'Основний', v: 'tt-primary' },
            { label: 'Другорядний', v: 'tt-secondary' },
            { label: 'Третинний', v: 'tt-tertiary' },
            { label: 'Неактивний', v: 'tt-disabled' },
            { label: 'Посилання', v: 'tt-link' },
          ],
        },
        {
          name: 'Фони',
          note: 'Картки, блоки, підкладки',
          steps: [
            { label: 'Фон 1', v: 'bg-neutral-100' },
            { label: 'Фон 2', v: 'bg-neutral-200' },
            { label: 'Фон 3', v: 'bg-neutral-300' },
            { label: 'Фон 4', v: 'bg-neutral-400' },
            { label: 'Фон 5', v: 'bg-neutral-500' },
          ],
        },
        {
          name: 'Обведення',
          note: 'Рамки та розділювачі',
          steps: [
            { label: 'Основне', v: 'br-primary' },
            { label: 'Другорядне', v: 'br-secondary' },
            { label: 'Неактивне', v: 'br-disabled' },
            { label: 'Акцентне', v: 'br-accent1' },
          ],
        },
        {
          name: 'Сторінка',
          note: 'Фони розділів сайту',
          steps: [
            { label: 'Сторінка', v: `cstm-layout-bg-${t}` },
            { label: 'Хедер', v: `cstm-header-bg-${t}` },
            { label: 'Сайдбар', v: `cstm-sidebar-bg-${t}` },
            { label: 'Футер', v: `cstm-footer-bg-${t}` },
            { label: 'Картка', v: `cstm-card-bg-${t}` },
          ],
        },
      ],
    },
  ];
}

/** Picks dark or light label text for a band (label colour only, the band itself is the token). */
function inkFor(color: string, under = '#ffffff') {
  const ctx = document.createElement('canvas').getContext('2d')!;
  ctx.fillStyle = under;
  ctx.fillRect(0, 0, 1, 1);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  const L = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return L > 0.6 ? 'rgba(0,0,0,0.85)' : '#fff';
}

function Column({ p }: { p: Palette }) {
  const [vals, setVals] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState('');
  useLayoutEffect(() => {
    setVals(Object.fromEntries(p.steps.map((s) => [s.v, readVar(s.v)])));
  }, [p]);
  const under = readVar('layout-bg') || '#fff';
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
              className="pal__band"
              style={{ background: `var(--${s.v})`, color: hex ? inkFor(hex, under) : undefined }}
              onClick={() => copy(hex)}
              title="Скопіювати колір"
            >
              <span>{s.label}</span>
              <span className="pal__hex">{copied === hex && hex ? 'Скопійовано' : hex}</span>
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
      title="Кольори"
      intro="Кольорова система Wanda-X для активного бренду й теми. Натисніть на колір, щоб скопіювати його."
      sections={palettes(theme).map((g) => ({
        id: g.id,
        title: g.title,
        desc: g.desc,
        children: <div className="pals canvas">{g.items.map((p) => <Column key={p.name} p={p} />)}</div>,
      }))}
    />
  );
}
