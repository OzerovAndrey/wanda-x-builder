import { Example, Examples, ReferenceInfo } from './Examples';
import { index } from '../lib/playgrounds';
import { useState } from 'react';
import { Divider, variants, orientations, type DividerProps } from '../components/Divider/Divider';
import { tokensOf } from '../lib/tokens';
import { t } from '../lib/i18n';
import { Canvas } from './parts';

let saved = {
  variant: variants[0] as NonNullable<DividerProps['variant']>,
  vertical: false,
  show: false,
  text: 'or',
};

export function DividerPage() {
  const [config, update] = useState(saved);
  const set = (patch: Partial<typeof saved>) => update((saved = { ...config, ...patch }));
  const { variant, vertical, show, text } = config;
  const orientation = orientations[Number(vertical)];
  const label = show ? text : undefined;
  return (
    <>
      <div className="page-head">
        <div>
          <div className="crumbs">{t('Components · Atom', 'Компоненти · Atom')}</div>
          <h1>Divider</h1>
          <p className="component-intro">
            {t(
              'Separate groups in a form, dialog or account panel.',
              'Розділяйте групи у формі, діалозі чи панелі акаунта.',
            )}
          </p>
        </div>
      </div>
      <section className="sec">
        <div className="play">
          <Canvas className="play__stage divider-stage">
            <Divider {...{ variant, orientation, label }} />
          </Canvas>
          <form className="play__controls" onSubmit={(e) => e.preventDefault()}>
            <label>
              Variant
              <select value={variant} onChange={(e) => set({ variant: e.target.value as typeof variant })}>
                <option value="primary">Primary</option>
                <option value="secondary">Secondary</option>
              </select>
            </label>
            <label className="tgl">
              <span>Vertical</span>
              <input
                type="checkbox"
                role="switch"
                checked={vertical}
                onChange={(e) => set({ vertical: e.target.checked })}
              />
            </label>
            <label className="tgl">
              <span>Label</span>
              <input
                type="checkbox"
                role="switch"
                checked={show}
                onChange={(e) => set({ show: e.target.checked })}
              />
            </label>
            {show && (
              <input
                aria-label={t('Label text', 'Текст підпису')}
                value={text}
                onChange={(e) => set({ text: e.target.value })}
              />
            )}
          </form>
        </div>
        <pre className="code">{`<Divider variant="${variant}" orientation="${orientation}"${show ? ' label={' + JSON.stringify(text) + '}' : ''} />`}</pre>
      </section>

      <Examples>
        <Example
          title={t('Horizontal', 'Горизонтальний')}
          note={t(
            'Separate stacked groups with an 80 × 1 px line.',
            'Лінія 80 × 1 px розділяє групи по вертикалі.',
          )}
        >
          <div className="divider-demo">
            {t('Profile', 'Профіль')}
            <Divider />
            {t('Settings', 'Налаштування')}
          </div>
        </Example>
        <Example
          title={t('Vertical', 'Вертикальний')}
          note={t('Separate adjacent actions with a 1 × 56 px line.', 'Лінія 1 × 56 px розділяє сусідні дії.')}
        >
          {t('Edit', 'Змінити')}
          <Divider orientation="vertical" />
          {t('Copy', 'Копіювати')}
        </Example>
        <Example
          title={t('Label', 'Підпис')}
          note={t(
            'Place a short word between two alternatives. The gap is 8 px.',
            'Короткий підпис між двома альтернативами має відступ 8 px.',
          )}
        >
          {t('Email', 'Пошта')}
          <Divider label={t('or', 'або')} />
          {t('Phone', 'Телефон')}
        </Example>
        <Example
          title={t('Emphasis', 'Контраст')}
          note={t(
            'Compare Primary and Secondary on the current background.',
            'Порівняйте Primary і Secondary на поточному фоні.',
          )}
        >
          {variants.map((v) => (
            <div key={v} className="divider-demo">
              {v}
              <Divider variant={v} />
            </div>
          ))}
        </Example>
      </Examples>
      <ReferenceInfo set={index.find((e) => e.id === 'divider')!.sets[0]} tokens={tokensOf('divider')}>
        <Divider {...{ variant, orientation, label }} />
      </ReferenceInfo>
    </>
  );
}
