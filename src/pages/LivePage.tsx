import { LiveExamples, ReferenceInfo } from './Examples';
import { imageCode } from '../components/Image/Image';
import { useEffect, useRef, useState } from 'react';
import { groups } from '../lib/groups';
import { t } from '../lib/i18n';
import { tokensOf } from '../lib/tokens';
import { Canvas } from './parts';
import { choices, initial, sample, setsFor, type Entry, type Values } from '../components/Live/model';
import { Live } from '../components/Live/Live';
import { hints } from './Components';

const roots: Record<string, string[]> = {
  'quick-pay': ['quickPay'],
  'balance-details': ['balance'],
  account: ['profile', 'balance'],
  tabbar: ['tabBar'],
  cards: ['card'],
  scrollbar: ['scroll'],
};

export function LivePage({ entry }: { entry: Entry }) {
  const { id, name, summary } = entry;
  const sets = setsFor(entry);
  const [revision, reset] = useState(0);
  const [number, choose] = useState(0);
  const set = sets[number];
  const [saved, save] = useState<Record<number, Values>>({});
  const values = { ...initial(set), ...saved[number] };
  const change = (key: string, value: string) =>
    save((prev) => ({ ...prev, [number]: {
      ...prev[number], [key]: value,
      ...(id === 'table' && value === 'Header' ? { Position: 'Center' } : {}),
      ...(id === 'table' && value === 'Start' ? { Align: 'Left' } : {}),
    } }));
  // Local object URLs never leave the browser. Release them on replacement or unmount.
  const urls = useRef(new Map<string, string>());
  useEffect(() => {
    const current = urls.current;
    return () => {
      current.forEach((url) => URL.revokeObjectURL(url));
      current.clear();
    };
  }, []);
  const localFile = (key: string, file?: File) => {
    const field = number + ':' + key;
    const previous = urls.current.get(field);
    if (previous) URL.revokeObjectURL(previous);
    urls.current.delete(field);
    const url = file ? URL.createObjectURL(file) : '';
    if (url) urls.current.set(field, url);
    change(key, url);
  };
  const group = groups.find((g) => g.items.includes(entry))!;
  const controls = [...set.rows];
  if (sample[id] && !controls.some((r) => r[1] === 'text')) controls.push(['Text', 'text', '', sample[id]]);
  if (id === 'progress') {
    if (number < 2) controls.push(['Percent', 'range', '', number ? '40' : '61']);
    if (number === 0)
      controls.push(
        ['Caption', 'text', '', 'Label'],
        ['Amount', 'text', '', values.Percent === undefined ? '0/0' : values.Percent + '%'],
      );
    if (number === 1 && values.Slot === 'true') controls.push(['Initials', 'text', '', 'WX']);
    if (number === 2) controls[1] = ['Items', 'text', 'Primary, Secondary, Track', 'Primary, Track'];
  }
  const tokens = tokensOf(...(roots[id] || [id]));
  return (
    <>
      <div className="page-head">
        <div>
          <a href="#components" className="crumbs">
            {t('Components', 'Компоненти')} · {t(group.en, group.uk)}
          </a>
          <h1>{name}</h1>
          <p className="component-intro">{t(hints[id], summary)}</p>
        </div>
      </div>
      <section className="sec">
        <div className="play live-play">
          <Canvas className="play__stage">
            <Live key={number + ':' + revision} id={id} part={set.title} values={values} change={change} />
          </Canvas>
          <div className="play__controls">
            {sets.length > 1 && (
              <label>
                {t('Set', 'Набір')}
                <select value={number} onChange={(e) => choose(+e.target.value)}>
                  {sets.map((s, i) => (
                    <option key={i} value={i}>
                      {s.title}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {controls.map((row, i) => {
              const [key, type, help, def] = row;
              const value = values[key] ?? def;
              if (id === 'image' && type === 'slot') {
                if (values.Slot !== 'True' || (key === '↳ Container' && values.Front === 'false')) return null;
                return (
                  <label key={key}>
                    <span>{key}</span>
                    <span className="image-file">
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/avif"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) localFile(key, file);
                          e.target.value = '';
                        }}
                      />
                      {value && (
                        <button type="button" className="info-btn" onClick={() => localFile(key)}>
                          {t('Clear', 'Очистити')}
                        </button>
                      )}
                    </span>
                  </label>
                );
              }
              const options = id === 'table' && key === 'Position' && values.Variant === 'Header'
                ? ['Center'] : id === 'table' && key === 'Align' && values.Position === 'Start'
                ? ['Left'] : choices(row);
              const toggle =
                type === 'boolean' || (options.length === 2 && options.every((s) => /^(true|false)$/i.test(s)));
              return (
                <label key={i} title={help} className={toggle ? 'tgl' : ''}>
                  <span>{key}</span>
                  {toggle ? (
                    <input
                      type="checkbox"
                      role="switch"
                      checked={value.toLowerCase() === 'true'}
                      onChange={(e) =>
                        change(
                          key,
                          type === 'boolean' ? String(e.target.checked) : e.target.checked ? 'True' : 'False',
                        )
                      }
                    />
                  ) : options.length ? (
                    <select value={value} onChange={(e) => change(key, e.target.value)}>
                      {Array.from(new Set([...options, def])).map((o) => (
                        <option key={o} value={o}>
                          {o || '—'}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type={type === 'range' ? 'range' : 'text'}
                      placeholder={type === 'instance swap' ? 'star' : type}
                      value={value}
                      onChange={(e) => change(key, e.target.value)}
                    />
                  )}
                </label>
              );
            })}
            {id === 'image' && values.Slot === 'True' && (
              <small>
                {t(
                  'Empty slots are transparent. Selected files stay in this tab.',
                  'Порожні слоти прозорі. Вибрані файли залишаються в цій вкладці.',
                )}
              </small>
            )}
            <button
              className="info-btn"
              onClick={() => {
                if (id === 'image') for (const row of controls) if (row[1] === 'slot') localFile(row[0]);
                save((prev) => ({ ...prev, [number]: {} }));
                reset(revision + 1);
              }}
            >
              {t('Reset properties', 'Скинути властивості')}
            </button>
          </div>
        </div>
        <pre className="code">
          {id === 'image'
            ? imageCode(set.title, values)
            : `<Live id="${id}" part={${JSON.stringify(set.title)}} values={${JSON.stringify(values, null, 2)}} />`}
        </pre>
      </section>

      <LiveExamples
        key={number}
        entry={entry}
        number={number}
        apply={(i, patch) => {
          choose(i);
          save((prev) => ({ ...prev, [i]: patch }));
          reset(revision + 1);
          document
            .querySelector<HTMLElement>('.play__controls select, .play__controls input')
            ?.focus({ preventScroll: true });
          document.querySelector('.shell__main')?.scrollTo({
            top: 0,
            behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
          });
        }}
      />
      <ReferenceInfo set={set} tokens={tokens} />
    </>
  );
}
