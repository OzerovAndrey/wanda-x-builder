import { useLayoutEffect, useState } from 'react';
import { readVar } from '../lib/tokens';
import { t as tr } from '../lib/i18n';
import { DocPage } from './DocPage';

const SAMPLE = 'Claim your welcome bonus — 100 free spins';
const HEADINGS = ['3xl', '2xl', 'xl', 'lg', 'md', 'sm', 'xs'];
const TEXTS = ['lg', 'md', 'sm', 'xs'];
const WEIGHTS = () => [
  { suffix: '', label: tr('Regular', 'Звичайний') },
  { suffix: '-strong', label: tr('Semibold', 'Напівжирний') },
  { suffix: '-stronger', label: tr('Bold', 'Жирний') },
];

/** "900 40px/48px MrBet, …" → "40 / 48 · 900" */
const meta = (font: string) => {
  const m = font.match(/^(\d+)\s+([\d.]+)px\/([\d.]+)px/);
  return m ? `${m[2]} / ${m[3]} · ${m[1]}` : '';
};
const family = (f: string) => f.split(',')[0].replace(/['"]/g, '').trim();

function useVars(names: string[]) {
  const [v, setV] = useState<Record<string, string>>({});
  const key = names.join('|');
  useLayoutEffect(() => setV(Object.fromEntries(key.split('|').map((n) => [n, readVar(n)]))), [key]);
  return v;
}

export function Typography() {
  const names = [
    'font-family-default',
    'font-family-heading',
    ...HEADINGS.map((h) => `heading-${h}`),
    ...TEXTS.flatMap((t) => WEIGHTS().map((w) => `text-${t}${w.suffix}`)),
  ];
  const v = useVars(names);
  const missing = ['MrBet', 'Xon_028'].includes(family(v['font-family-heading'] ?? ''));

  return (
    <DocPage
      title={tr('Typography', 'Типографіка')}
      intro={tr('Fonts and text styles of the active brand. Headings and body text use separate fonts.', 'Шрифти й текстові стилі активного бренду. Заголовки та текст мають окремі шрифти.')}
      sections={[
        {
          id: 'family',
          title: tr('Fonts', 'Шрифти'),
          desc: tr('The text font is used in the interface and buttons, the heading font only in headings.', 'Шрифт тексту використовується в інтерфейсі й кнопках, шрифт заголовків тільки в заголовках.'),
          children: (
            <>
              <div className="fonts canvas canvas--pad">
                <div className="font-card">
                  <span>{tr('Text', 'Текст')}</span>
                  <b style={{ fontFamily: 'var(--font-family-default)' }}>Aa</b>
                  <em>{family(v['font-family-default'] ?? '')}</em>
                </div>
                <div className="font-card">
                  <span>{tr('Headings', 'Заголовки')}</span>
                  <b style={{ fontFamily: 'var(--font-family-heading)', fontWeight: 900 }}>Aa</b>
                  <em>{family(v['font-family-heading'] ?? '')}</em>
                </div>
              </div>
              {missing && (
                <p className="note">{tr('The brand font file is not in the repository yet, so headings use a system font.', 'Файлу брендового шрифту ще немає в репозиторії, тому заголовки показано системним шрифтом.')}</p>
              )}
            </>
          ),
        },
        {
          id: 'headings',
          title: tr('Headings', 'Заголовки'),
          desc: tr('Seven sizes from 3XL to XS. Size / line height · weight.', 'Сім розмірів від 3XL до XS. Розмір / висота рядка · вага.'),
          children: (
            <div className="canvas canvas--pad">
              {HEADINGS.map((h) => (
                <div className="type-row" key={h}>
                  <div className="type-row__meta">
                    <b>{tr('Heading', 'Заголовок')} {h.toUpperCase()}</b>
                    <span>{meta(v[`heading-${h}`] ?? '')}</span>
                  </div>
                  <div style={{ font: `var(--heading-${h})` }}>{SAMPLE}</div>
                </div>
              ))}
            </div>
          ),
        },
        {
          id: 'text',
          title: tr('Text', 'Текст'),
          desc: tr('Four sizes, each in three weights.', 'Чотири розміри, кожен у трьох накресленнях.'),
          children: (
            <div className="canvas canvas--pad">
              {TEXTS.map((t) =>
                WEIGHTS().map((w) => (
                  <div className="type-row" key={t + w.suffix}>
                    <div className="type-row__meta">
                      <b>
                        {tr('Text', 'Текст')} {t.toUpperCase()} · {w.label}
                      </b>
                      <span>{meta(v[`text-${t}${w.suffix}`] ?? '')}</span>
                    </div>
                    <div style={{ font: `var(--text-${t}${w.suffix})` }}>{SAMPLE}</div>
                  </div>
                )),
              )}
            </div>
          ),
        },
      ]}
    />
  );
}
