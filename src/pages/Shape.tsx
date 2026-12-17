import { useLayoutEffect, useState } from 'react';
import { readVar } from '../lib/tokens';
import { DocPage } from './DocPage';

const RADII = [
  { v: 'border-radius-sm', label: 'Малий' },
  { v: 'border-radius-md', label: 'Середній' },
  { v: 'border-radius-lg', label: 'Великий' },
  { v: 'border-radius-full', label: 'Повний' },
];
const SHADOWS = [
  { v: 'box-shadow-neutral-xs', label: 'XS' },
  { v: 'box-shadow-neutral-sm', label: 'SM' },
  { v: 'box-shadow-neutral-md', label: 'MD' },
  { v: 'box-shadow-neutral-lg', label: 'LG' },
];
const SPACING = [
  { v: 'layout-padding-h-xs', label: 'Поля сторінки, мобільний' },
  { v: 'layout-padding-h-md', label: 'Поля сторінки, планшет' },
  { v: 'layout-padding-h-lg', label: 'Поля сторінки, десктоп' },
];

function useVars(names: string[]) {
  const [v, setV] = useState<Record<string, string>>({});
  const key = names.join('|');
  useLayoutEffect(() => setV(Object.fromEntries(key.split('|').map((n) => [n, readVar(n)]))), [key]);
  return v;
}

export function Shape() {
  const v = useVars([...RADII, ...SPACING].map((x) => x.v));
  return (
    <DocPage
      title="Радіуси, тіні, відступи"
      intro="Форма елементів однакова в усіх брендах. Бренди відрізняються кольорами й шрифтами."
      sections={[
        {
          id: 'radius',
          title: 'Радіуси',
          desc: 'Заокруглення кутів карток, полів і кнопок.',
          children: (
            <div className="canvas canvas--pad shapes">
              {RADII.map((r) => (
                <div key={r.v} className="shape">
                  <div className="shape__box" style={{ borderRadius: `var(--${r.v})` }} />
                  <b>{r.label}</b>
                  <span className="muted">{v[r.v] === '9999px' ? 'кругле' : v[r.v]}</span>
                </div>
              ))}
            </div>
          ),
        },
        {
          id: 'shadow',
          title: 'Тіні',
          desc: 'Чим вище елемент над сторінкою, тим більша тінь.',
          children: (
            <div className="canvas canvas--pad shapes">
              {SHADOWS.map((s) => (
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
          title: 'Відступи',
          desc: 'Горизонтальні поля сторінки залежно від ширини екрана.',
          children: (
            <div className="canvas canvas--pad">
              {SPACING.map((s) => (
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
