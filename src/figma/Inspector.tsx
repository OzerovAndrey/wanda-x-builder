import { lazy, Suspense, useMemo, useRef, useState } from 'react';
import { box, catalog, Scene, texts, type Choice, type SetData } from './Scene';
import type { Entry } from '../components/Live/model';
import { t } from '../lib/i18n';
import { Canvas } from '../pages/parts';
import { hints } from '../pages/Components';
import { groups } from '../lib/groups';
import { searchVariants } from '../lib/variantSearch';
import { TokenVariantResults } from '../pages/TokenVariantSearch';
import type { BrandId, ThemeId } from '../lib/tokens';
import './inspector.css';

const ComponentTokens = lazy(() => import('../pages/TokenRelations').then(({ ComponentTokens }) => ({ default: ComponentTokens })));

const link = (id: string) =>
  'https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=' + id.replace(':', '-');
function axes(set: SetData) {
  const names = new Set(set.options.flatMap((o) => Object.keys(o.props)));
  return Array.from(names, (key) => ({
    key,
    values: Array.from(new Set(set.options.map((o) => o.props[key]).filter(Boolean))),
  }));
}
function closestChoice(options: Choice[], current: Choice) {
  const score = (choice: Choice) => Object.entries(current.props).filter(([key, value]) => choice.props[key] === value).length;
  return options.slice().sort((a, b) => score(b) - score(a))[0];
}

function match(set: SetData, current: Choice, key: string, value: string) {
  return closestChoice(set.options.filter((choice) => choice.props[key] === value), current);
}
export function Inspector({ entry, brand, theme, variantQuery, selectedSet }: { entry: Entry; brand: BrandId; theme: ThemeId; variantQuery: string; selectedSet: string }) {
  const sets = catalog[entry.id];
  const matching = useMemo(() => searchVariants(variantQuery).filter(({ component }) => component === entry.id), [variantQuery, entry.id]);
  const first = matching[0];
  const [number, pick] = useState(() => first ? sets.indexOf(first.set) : Math.max(0, sets.findIndex((set) => set.node === selectedSet)));
  const set = sets[number];
  const [selected, select] = useState<Choice>(() => {
    const initial = set.options[set.initial];
    return first ? closestChoice(first.choices, initial) : initial;
  });
  const variant = useMemo(() => ({ component: entry.id, set, choice: selected }), [entry.id, set, selected]);
  const [changes, edit] = useState<Record<number, string>>({});
  const [actual, zoom] = useState(false);
  const [variantsOpen, setVariantsOpen] = useState(false);
  const properties = useRef<HTMLElement>(null);
  const variants = matching.length ? matching : sets.map((set) => ({ component: entry.id, set, choices: set.options }));
  const variantCount = variants.reduce((sum, { choices }) => sum + choices.length, 0);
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
  };
  const reset = () => apply(set.options[set.initial]);
  const action =
    controls.find((c) => ['Checked', 'Active', 'Highlighted', 'Selected', 'Expanded'].includes(c.key) && c.values.length === 2) ||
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
  return <div className="component-inspector">
      <div className="page-head">
        <div>
          <a href="#components" className="crumbs">
            {t('Components', 'Компоненти')} · {t(group.en, group.uk)}
          </a>
          <h1>{entry.name}</h1>
          {entry.summary && <p className="component-intro">{t(hints[entry.id] || entry.name, entry.summary)}</p>}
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
          <aside className="play__controls" ref={properties} tabIndex={-1} aria-label={t('Properties', 'Властивості')}>
            <h2>{t('Properties', 'Властивості')}</h2>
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
          </aside>
        </div>
      </section>
      <Suspense fallback={<p>{t('Loading tokens...', 'Завантаження токенів...')}</p>}>
        <ComponentTokens variant={variant} brand={brand} theme={theme} />
      </Suspense>
      {variantCount > 1 && <details className="fig-variant-picker" open={variantsOpen} onToggle={(event) => setVariantsOpen(event.currentTarget.open)}>
        <summary>{matching.length ? t('Matching variants', 'Знайдені варіанти') : t('Variants', 'Варіанти')} · {variantCount}</summary>
        {variantsOpen && <TokenVariantResults results={variants} selected={selected.id} select={({ set, choice }) => {
          apply(choice, sets.indexOf(set));
          setVariantsOpen(false);
          properties.current?.focus({ preventScroll: true });
          document.querySelector('.shell__main')?.scrollTo(0, 0);
        }} />}
      </details>}
    </div>;
}
