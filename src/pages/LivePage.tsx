import { imageCode } from '../components/Image/Image';
import { useEffect, useRef, useState } from 'react';
import { groups } from '../lib/groups';
import { t } from '../lib/i18n';
import { BRANDS, tokensOf } from '../lib/tokens';
import { Canvas, TokenTable } from './parts';
import { choices, initial, sample, setsFor, type Entry, type Values } from '../components/Live/model';
import { Live } from '../components/Live/Live';
import { hints } from './Components';

const roots: Record<string, string[]> = {
  'quick-pay': ['quickPay'],
  'balance-details': ['balance'],
  account: ['profile', 'balance'],
  'slider-and-banner': ['slider', 'banner'],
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
    save((prev) => ({ ...prev, [number]: { ...prev[number], [key]: value } }));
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
  const [showInfo, setShowInfo] = useState(false);
  const [tab, select] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const group = groups.find((g) => g.items.includes(entry))!;
  const tabs = [
    t('Variants & states', 'Варіанти й стани'),
    t('Sizes', 'Розміри'),
    t('Brands', 'Бренди'),
    t('Properties', 'Властивості'),
    t('Usage', 'Використання'),
    t('Tokens', 'Токени'),
  ];
  const labels = set.rows.filter((r) => r[1] === 'variant');
  const controls = [...set.rows];
  if (sample[id] && !controls.some((r) => r[1] === 'text')) controls.push(['Text', 'text', '', sample[id]]);
  if (id === 'progress') controls.push(['Percent', 'range', '', '65']);
  const example = (v: Values) => <Live id={id} part={set.title} values={v} />;
  const tokens = tokensOf(...(roots[id] || [id]));
  return (
    <>
      <div className="page-head">
        <div>
          <a href="#components" className="crumbs">
            {t('Components', 'Компоненти')} · {t(group.en, group.uk)}
          </a>
          <h1>{name}</h1>
        </div>
        <button
          className="info-btn"
          onClick={() => {
            setShowInfo(true);
            dialog.current?.showModal();
          }}
        >
          ⓘ {t('Component info', 'Інформація про компонент')}
        </button>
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
              const options = choices(row);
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
      <dialog ref={dialog} onClose={() => setShowInfo(false)} className="catalog-dialog" aria-label={name}>
        <div className="drawer__head">
          <h2>{set.title}</h2>
          <button className="icon-btn" aria-label={t('Close', 'Закрити')} onClick={() => dialog.current?.close()}>
            ✕
          </button>
        </div>
        <div className="tabs">
          {tabs.map((label, i) => (
            <button
              key={i}
              aria-pressed={tab === i}
              className={tab === i ? 'is-on' : ''}
              onClick={() => select(i)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="drawer__body" key={tab + ':' + number}>
          {showInfo && (
            <>
              {tab < 2 && (
                <>
                  {id === 'image' && tab === 1 && (
                    <p>
                      {number === 0
                        ? 'Default · 160 × 160 px · only Shop · 235 × 160 px'
                        : 'Back · 207 × 88 px · Front · 88 × 88 px'}
                    </p>
                  )}
                  <Canvas>{example(values)}</Canvas>
                  {labels
                    .filter((r) => (r[0] === 'Size' || r[0] === 'Breakpoint') === (tab === 1))
                    .map((r) => (
                      <section key={r[0]}>
                        <h3>{r[0]}</h3>
                        {choices(r).map((o) => (
                          <div key={o}>
                            <p>{o}</p>
                            <Canvas>{example({ ...values, [r[0]]: o })}</Canvas>
                          </div>
                        ))}
                      </section>
                    ))}
                </>
              )}
              {tab === 2 &&
                BRANDS.flatMap((b) =>
                  ['default', 'inverse'].map((th) => (
                    <section key={b.id + th}>
                      <h3>
                        {b.name} · {th}
                      </h3>
                      <Canvas data-brand={b.id} data-theme={th}>
                        {example(values)}
                      </Canvas>
                    </section>
                  )),
                )}
              {tab === 3 && (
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
              )}
              {tab === 4 && <p>{t(hints[id], summary)}</p>}
              {tab === 5 &&
                (id === 'image' ? (
                  <p>
                    {t(
                      'Image uses the source artwork without brand colors.',
                      'Image показує вихідне зображення без кольорів бренду.',
                    )}
                  </p>
                ) : tokens.length ? (
                  <TokenTable tokens={tokens} />
                ) : (
                  <p>{t('Inherited from nested components', 'Успадковано від вкладених компонентів')}</p>
                ))}
              <p>
                <a
                  target="_blank"
                  rel="noreferrer"
                  href={
                    'https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id=' +
                    set.node.replace(':', '-')
                  }
                >
                  Figma ↗
                </a>
              </p>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
