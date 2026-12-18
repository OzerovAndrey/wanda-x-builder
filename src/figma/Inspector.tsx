import { useState, type ReactNode } from 'react';
import { box, catalog, Scene, texts, type Choice, type SetData } from './Scene';
import type { Entry } from '../components/Live/model';
import { t } from '../lib/i18n';
import { Canvas } from '../pages/parts';
import { hints } from '../pages/Components';
import { groups } from '../lib/groups';
import { BRANDS } from '../lib/tokens';
import './inspector.css';

const link = (id: string) =>
  'https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=' + id.replace(':', '-');
function axes(set: SetData) {
  const names = new Set(set.options.flatMap((o) => Object.keys(o.props)));
  return Array.from(names, (key) => ({
    key,
    values: Array.from(new Set(set.options.map((o) => o.props[key]).filter(Boolean))),
  }));
}
function match(set: SetData, current: Choice, key: string, value: string) {
  const score = (c: Choice) => Object.keys(current.props).filter((k) => current.props[k] === c.props[k]).length;
  return set.options.filter((c) => c.props[key] === value).sort((a, b) => score(b) - score(a))[0];
}
export function Inspector({ entry, children }: { entry: Entry; children: ReactNode }) {
  const sets = catalog[entry.id];
  const [demo, mode] = useState(false);
  const [number, pick] = useState(0);
  const set = sets[number];
  const [selected, select] = useState<Choice>(set.options[set.initial]);
  const [changes, edit] = useState<Record<number, string>>({});
  const [actual, zoom] = useState(false);
  const [more, expand] = useState(false);
  const group = groups.find((g) => g.items.includes(entry))!;
  const [, , w, h] = box(selected.root);
  const controls = axes(set);
  const labels =
    set.title === 'Progress/Circle'
      ? []
      : Array.from(texts(selected.root)).filter(([, v]) => v.trim() && v !== '←——');
  const apply = (item: Choice, i = number) => {
    point('');
    pick(i);
    select(item);
    edit({});
    zoom(false);
    if (i !== number) expand(false);
  };
  const reset = () => apply(set.options[set.initial]);
  const examples =
    sets.length > 1
      ? sets.map((s, i) => ({ s, i, choice: s.options[s.initial], title: s.title }))
      : set.options.map((choice) => ({
          s: set,
          i: 0,
          choice,
          title: Object.values(choice.props).join(' · ') || set.title,
        }));
  const titles = controls.map((c) => c.key);
  const action =
    controls.find((c) => ['Checked', 'Active', 'Selected', 'Expanded'].includes(c.key) && c.values.length === 2) ||
    controls.find((c) => c.key === 'State' && c.values.includes('Opened') && c.values.includes('Closed'));
  const toggle =
    action && selected.props.State !== 'Disabled'
      ? () =>
          apply(
            match(
              set,
              selected,
              action.key,
              action.values.find((v) => v !== selected.props[action.key])!,
            ),
          )
      : undefined;
  const [pointer, point] = useState('');
  const preview =
    (selected.props.State === 'Default' &&
      pointer &&
      set.options.find(
        (o) =>
          o.props.State === pointer &&
          Object.entries(selected.props).every(([k, v]) => k === 'State' || o.props[k] === v),
      )) ||
    selected;
  const lead = (
    <div className="fig-modes">
      {[t('Figma variants', 'Варіанти Figma'), t('Interactive demo', 'Інтерактивне демо')].map((label, i) => (
        <button key={i} aria-pressed={demo === Boolean(i)} onClick={() => mode(Boolean(i))}>
          {label}
        </button>
      ))}
    </div>
  );
  if (demo)
    return (
      <>
        {lead}
        <p className="fig-note">
          {t(
            'Demo controls may differ from the original Figma variants.',
            'Налаштування демо можуть відрізнятися від варіантів у Figma.',
          )}
        </p>
        {children}
      </>
    );
  return (
    <>
      {lead}
      <div className="page-head">
        <div>
          <a href="#components" className="crumbs">
            {t('Components', 'Компоненти')} · {t(group.en, group.uk)}
          </a>
          <h1>{entry.name}</h1>
          <p className="component-intro">{t(hints[entry.id], entry.summary)}</p>
        </div>
      </div>
      <section className="sec">
        <div className="play live-play">
          <Canvas className="play__stage fig-stage">
            <div
              className="fig-inner"
              style={{ maxWidth: actual ? undefined : Math.max(w, 44) }}
              onPointerEnter={() => point('Hover')}
              onPointerLeave={() => point('')}
              onPointerDown={() => point('Active')}
              onPointerUp={() => point('Hover')}
              onPointerCancel={() => point('')}
              role={toggle ? 'button' : undefined}
              tabIndex={toggle ? 0 : undefined}
              aria-label={toggle ? set.title : undefined}
              onClick={toggle}
              onKeyDown={(e) => {
                if (toggle && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault();
                  toggle();
                }
              }}
            >
              <Scene set={set} item={preview} changes={changes} actual={actual} />
            </div>
          </Canvas>
          <div className="play__controls">
            {sets.length > 1 && (
              <label>
                <span>{t('Set', 'Набір')}</span>
                <select
                  value={number}
                  onChange={(e) => {
                    const i = Number(e.target.value);
                    apply(sets[i].options[sets[i].initial], i);
                  }}
                >
                  {sets.map((s, i) => (
                    <option key={s.node} value={i}>
                      {s.title}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {controls.map(({ key, values }) => {
              const bool = values.length === 2 && values.includes('True') && values.includes('False');
              const update = (v: string) => apply(match(set, selected, key, v));
              return (
                <label key={key} className={bool ? 'tgl' : ''}>
                  <span>{key}</span>
                  {bool ? (
                    <input
                      type="checkbox"
                      role="switch"
                      checked={selected.props[key] === 'True'}
                      onChange={(e) => update(e.target.checked ? 'True' : 'False')}
                    />
                  ) : (
                    <select value={selected.props[key]} onChange={(e) => update(e.target.value)}>
                      {values.map((v) => (
                        <option key={v}>{v}</option>
                      ))}
                    </select>
                  )}
                </label>
              );
            })}
            {labels.length > 0 && (
              <details className="fig-text" key={selected.id}>
                <summary>{t('Edit text', 'Змінити текст')}</summary>
                {labels.map(([idx, value], i) => (
                  <label key={idx}>
                    <span>
                      {t('Text', 'Текст')} {i + 1}
                    </span>
                    <input
                      value={changes[idx] ?? value}
                      onChange={(e) => edit({ ...changes, [idx]: e.target.value })}
                    />
                  </label>
                ))}
              </details>
            )}
            <div className="fig-meta">
              <span>
                {w} × {h}
              </span>
              <button aria-pressed={actual} onClick={() => zoom(!actual)}>
                {actual ? t('Fit', 'Вмістити') : '1:1'}
              </button>
              <a href={link(selected.id)} target="_blank" rel="noreferrer">
                Figma ↗
              </a>
            </div>
            <button className="info-btn" onClick={reset}>
              {t('Reset properties', 'Скинути властивості')}
            </button>
          </div>
        </div>
        <p className="fig-note">
          {t(
            'Figma layers with the selected brand tokens. Image slots use placeholders. Text edits stay within the original bounds.',
            'Шари Figma з токенами вибраного бренду. Для зображень використано заповнювачі. Текст змінюється в межах вихідного шару.',
          )}
        </p>
      </section>
      {examples.length > 1 && (
        <section className="demo-section">
          <h2>{sets.length > 1 ? t('Component sets', 'Набори компонентів') : t('Variants', 'Варіанти')}</h2>
          <div className="fig-examples">
            {examples.slice(0, more ? undefined : 8).map(({ s, i, choice, title }) => (
              <button
                type="button"
                className="fig-example"
                key={choice.id}
                onClick={() => {
                  apply(choice, i);
                  document.querySelector('.shell__main')?.scrollTo(0, 0);
                }}
              >
                <Canvas className="fig-small">
                  <Scene set={s} item={choice} compact />
                </Canvas>
                <span>{title}</span>
              </button>
            ))}
          </div>
          {examples.length > 8 && (
            <button className="info-btn" onClick={() => expand(!more)}>
              {more ? t('Show less', 'Згорнути') : t('Show all', 'Показати всі')}
            </button>
          )}
        </section>
      )}
      {titles.length > 0 && (
        <section className="demo-section">
          <h2>{t('Properties', 'Властивості')}</h2>
          <div className="catalog-table">
            <table className="ttable">
              <thead>
                <tr>
                  <th>{t('Property', 'Властивість')}</th>
                  <th>{t('Values', 'Значення')}</th>
                  <th>{t('Default', 'Типово')}</th>
                </tr>
              </thead>
              <tbody>
                {controls.map(({ key, values }) => (
                  <tr key={key}>
                    <td>{key}</td>
                    <td>{values.join(' · ')}</td>
                    <td>{set.options[set.initial].props[key]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      <section className="demo-section">
        <h2>{t('Brand comparison', 'Порівняння брендів')}</h2>
        <div className="demo-brands">
          {BRANDS.map((b) => (
            <article key={b.id}>
              <h3>{b.name}</h3>
              {['default', 'inverse'].map((th) => (
                <Canvas key={th} data-brand={b.id} data-theme={th} className="compare-preview fig-small">
                  <small>{th === 'default' ? 'Default' : 'Inverse'}</small>
                  <Scene brand={b.id} set={set} item={selected} changes={changes} compact />
                </Canvas>
              ))}
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
