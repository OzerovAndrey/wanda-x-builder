import { useLayoutEffect, useState } from 'react';
import { t } from '../lib/i18n';
import { readVar } from '../lib/tokens';
import { DocPage } from './DocPage';

const RADII = () => [
  { v: 'border-radius-sm', label: t('Small', 'Малий') },
  { v: 'border-radius-md', label: t('Medium', 'Середній') },
  { v: 'border-radius-lg', label: t('Large', 'Великий') },
  { v: 'border-radius-full', label: t('Full', 'Повний') },
];
const SHADOWS = () => [
  { v: 'box-shadow-neutral-xs', label: 'XS' },
  { v: 'box-shadow-neutral-sm', label: 'SM' },
  { v: 'box-shadow-neutral-md', label: 'MD' },
  { v: 'box-shadow-neutral-lg', label: 'LG' },
];
const SPACING = () => [
  { v: 'layout-padding-h-xs', label: t('Page padding, mobile', 'Поля сторінки, мобільний') },
  { v: 'layout-padding-h-md', label: t('Page padding, tablet', 'Поля сторінки, планшет') },
  { v: 'layout-padding-h-lg', label: t('Page padding, desktop', 'Поля сторінки, десктоп') },
];

function useVars(names: string[]) {
  const [v, setV] = useState<Record<string, string>>({});
  const key = names.join('|');
  useLayoutEffect(() => setV(Object.fromEntries(key.split('|').map((n) => [n, readVar(n)]))), [key]);
  return v;
}

export function Shape() {
  const v = useVars([...RADII(), ...SPACING()].map((x) => x.v));
  return (
    <DocPage
      title={t('Radius, shadow, spacing', 'Радіуси, тіні, відступи')}
      intro={t('Shapes are the same in every brand. Brands differ in colours and fonts.', 'Форма елементів однакова в усіх брендах. Бренди відрізняються кольорами й шрифтами.')}
      sections={[
        {
          id: 'radius',
          title: t('Radius', 'Радіуси'),
          desc: t('Corner rounding of cards, fields and buttons.', 'Заокруглення кутів карток, полів і кнопок.'),
          children: (
            <div className="canvas canvas--pad shapes">
              {RADII().map((r) => (
                <div key={r.v} className="shape">
                  <div className="shape__box" style={{ borderRadius: `var(--${r.v})` }} />
                  <b>{r.label}</b>
                  <span className="muted">{v[r.v] === '9999px' ? t('round', 'кругле') : v[r.v]}</span>
                </div>
              ))}
            </div>
          ),
        },
        {
          id: 'shadow',
          title: t('Shadows', 'Тіні'),
          desc: t('The higher an element sits above the page, the larger its shadow.', 'Чим вище елемент над сторінкою, тим більша тінь.'),
          children: (
            <div className="canvas canvas--pad shapes">
              {SHADOWS().map((s) => (
                <div key={s.v} className="shape">
                  <div className="shape__box shape__box--card" style={{ boxShadow: `var(--${s.v})` }} />
                  <b>{s.label}</b>
                </div>
              ))}
            </div>
          ),
        },
        {
          id: 'spacing',
          title: t('Spacing', 'Відступи'),
          desc: t('Horizontal page padding by screen width.', 'Горизонтальні поля сторінки залежно від ширини екрана.'),
          children: (
            <div className="canvas canvas--pad">
              {SPACING().map((s) => (
                <div key={s.v} className="space-row">
                  <span className="space-row__label">{s.label}</span>
                  <span className="space-row__bar" style={{ width: `var(--${s.v})` }} />
                  <span className="muted">{v[s.v]}</span>
                </div>
              ))}
            </div>
          ),
        },
      ]}
    />
  );
}
