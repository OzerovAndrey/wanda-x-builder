import { useEffect, useState } from 'react';
import { BRANDS, type BrandId, type ThemeId } from './lib/tokens';
import { Overview } from './pages/Overview';
import { Colors } from './pages/Colors';
import { Typography } from './pages/Typography';
import { Shape } from './pages/Shape';
import { ButtonPage } from './pages/ButtonPage';

const NAV = [
  { group: 'Старт', items: [{ id: 'overview', label: 'Огляд', el: Overview }] },
  {
    group: 'Foundations',
    items: [
      { id: 'colors', label: 'Кольори', el: Colors },
      { id: 'typography', label: 'Типографіка', el: Typography },
      { id: 'shape', label: 'Радіуси, тіні, відступи', el: Shape },
    ],
  },
  { group: 'Компоненти', items: [{ id: 'button', label: 'Button', el: ButtonPage }] },
];
const ALL = NAV.flatMap((g) => g.items);

const store = {
  get: (k: string) => {
    try { return localStorage.getItem(k); } catch { return null; }
  },
  set: (k: string, v: string) => {
    try { localStorage.setItem(k, v); } catch { /* storage unavailable */ }
  },
};

const readHash = () => window.location.hash.replace(/^#\/?/, '') || 'button';

export function App() {
  const [page, setPage] = useState(readHash);
  const [brand, setBrand] = useState<BrandId>(() => (store.get('wx-brand') as BrandId) || 'mb');
  const [theme, setTheme] = useState<ThemeId>(() => (store.get('wx-theme') as ThemeId) || 'default');

  useEffect(() => {
    const on = () => setPage(readHash());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  // Set synchronously during render: child pages read resolved token values in layout effects,
  // which run before this component's effects.
  document.documentElement.dataset.brand = brand;
  document.documentElement.dataset.theme = theme;
  useEffect(() => {
    store.set('wx-brand', brand);
    store.set('wx-theme', theme);
  }, [brand, theme]);

  const Current = (ALL.find((i) => i.id === page) ?? ALL[0]).el;

  return (
    <div className="shell">
      <aside className="shell__nav">
        <a className="shell__logo" href="#overview">
          Wanda-X <span>Builder</span>
        </a>
        {NAV.map((g) => (
          <nav key={g.group}>
            <div className="shell__group">{g.group}</div>
            {g.items.map((i) => (
              <a key={i.id} href={`#${i.id}`} className={i.id === page ? 'is-active' : ''}>
                {i.label}
              </a>
            ))}
          </nav>
        ))}
        <div className="shell__soon">
          Далі: Input, Badge, Chip… <br />
          41 компонент чекає своєї черги.
        </div>
      </aside>
      <div className="shell__main">
        <header className="shell__bar">
          <div className="seg" role="radiogroup" aria-label="Бренд">
            {BRANDS.map((b) => (
              <button key={b.id} role="radio" aria-checked={brand === b.id} className={brand === b.id ? 'is-on' : ''} onClick={() => setBrand(b.id)} title={b.site}>
                <b>{b.code}</b> {b.name}
              </button>
            ))}
          </div>
          <div className="seg" role="radiogroup" aria-label="Тема">
            {(['default', 'inverse'] as const).map((t) => (
              <button key={t} role="radio" aria-checked={theme === t} className={theme === t ? 'is-on' : ''} onClick={() => setTheme(t)}>
                {t === 'default' ? 'Default' : 'Inverse'}
              </button>
            ))}
          </div>
        </header>
        <main className="shell__content" key={`${brand}-${theme}`}>
          <Current />
        </main>
      </div>
    </div>
  );
}
