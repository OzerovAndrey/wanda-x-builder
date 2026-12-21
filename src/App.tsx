import { Builder } from './pages/Builder';
import {Inspector} from './figma/Inspector';
import { playgrounds, index } from './lib/playgrounds';
import { Components } from './pages/Components';
import { useEffect, useState } from 'react';
import { BRANDS, type BrandId, type ThemeId } from './lib/tokens';
import { setLang, t, type Lang } from './lib/i18n';
import { Colors } from './pages/Colors';
import { Typography } from './pages/Typography';
import { Shape } from './pages/Shape';
import { Icons } from './pages/Icons';
import { Navigation } from './Navigation';
import './palettes.css';

import { LivePage } from './pages/LivePage';


const basics = [
  { id: 'components', label: () => t('Components Overview', 'Огляд компонентів'), el: Components },
  { id: 'colors', label: () => t('Colors', 'Кольори'), el: Colors },
  { id: 'shape', label: () => t('Radius, shadow, spacing', 'Радіуси, тіні, відступи'), el: Shape },
  { id: 'icons', label: () => t('Icons', 'Іконки'), el: Icons },
  { id: 'typography', label: () => t('Typography', 'Типографіка'), el: Typography },
];

const PALETTES = [
  { id: 'indigo', name: 'Indigo' },
  { id: 'graphite', name: 'Graphite' },
  { id: 'ocean', name: 'Ocean' },
  { id: 'sage', name: 'Sage' },
  { id: 'sand', name: 'Sand' },
];

const store = {
  get: (k: string) => {
    try { return localStorage.getItem(k); } catch { return null; }
  },
  set: (k: string, v: string) => {
    try { localStorage.setItem(k, v); } catch { /* storage unavailable */ }
  },
};

// The shell restores the active sidebar item and resets the document on route changes.
window.history.scrollRestoration = "manual";
const readHash = () => window.location.hash.replace(/^#\/?/, '').replace(/^slider-and-banner$/, 'slider') || 'components';

export function App() {
  const [page, setPage] = useState(readHash);
  const [brand, setBrand] = useState<BrandId>(() => (store.get('wx-brand') as BrandId) || 'mb');
  const [theme, setTheme] = useState<ThemeId>(() => (store.get('wx-theme') as ThemeId) || 'default');
  const [lang, setLangState] = useState<Lang>(() => (store.get('wx-lang') as Lang) || 'en');
  const [ui, setUi] = useState<'light' | 'dark'>(() => (store.get('wx-ui') as 'light' | 'dark') || 'light');
  // TEMPORARY palette comparison; ?palette=<id> in the URL also works.
  const [palette, setPalette] = useState<string>(() => new URLSearchParams(window.location.search).get('palette') || store.get('wx-palette') || 'indigo');

  useEffect(() => {
    const on = () => setPage(readHash());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  // Set synchronously during render: child pages read resolved token values in layout effects,
  // which run before this component's effects.
  document.documentElement.dataset.brand = brand;
  document.documentElement.dataset.theme = theme;
  setLang(lang);
  document.documentElement.dataset.ui = ui;
  document.documentElement.dataset.palette = palette;
  useEffect(() => store.set('wx-ui', ui), [ui]);
  useEffect(() => store.set('wx-palette', palette), [palette]);
  useEffect(() => store.set('wx-lang', lang), [lang]);
  useEffect(() => {
    store.set('wx-brand', brand);
    store.set('wx-theme', theme);
  }, [brand, theme]);

  const Current = basics.find(x => x.id === page)?.el ?? playgrounds.get(page);
  const entry = index.find(x => x.id === page);
  useEffect(() => { document.querySelector('.shell__main')?.scrollTo(0, 0); }, [page]);
  if (page === 'home-mobile' || page === 'home-desktop') {
    return <Builder full desktop={page === 'home-desktop'} />;
  }
  return (
    <div className="shell">
      <Navigation page={page} basics={basics}/>
      <div className="shell__main">
        <header className="shell__bar">
          {page !== 'builder' && <><div className="seg" role="radiogroup" aria-label={t('Brand', 'Бренд')}>
            {BRANDS.map((b) => (
              <button key={b.id} role="radio" aria-checked={brand === b.id} className={brand === b.id ? 'is-on' : ''} onClick={() => setBrand(b.id)} title={b.site}>
                {b.name}
              </button>
            ))}
          </div>
          <div className="seg" role="radiogroup" aria-label={t('Theme', 'Тема')}>
            {(['default', 'inverse'] as const).map((th) => (
              <button key={th} role="radio" aria-checked={theme === th} className={theme === th ? 'is-on' : ''} onClick={() => setTheme(th)}>
                {th === 'default' ? 'Default' : 'Inverse'}
              </button>
            ))}
          </div>
          </>}
          <div className="shell__tools">
            <select className="pal-pick" value={palette} onChange={(e) => setPalette(e.target.value)} aria-label={t('Shell palette (preview)', 'Палітра оболонки (тест)')} title={t('Shell palette (preview)', 'Палітра оболонки (тест)')}>
              {PALETTES.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <button
              className="tool-btn"
              onClick={() => setUi(ui === 'light' ? 'dark' : 'light')}
              aria-label={ui === 'light' ? t('Switch to dark theme', 'Увімкнути темну тему') : t('Switch to light theme', 'Увімкнути світлу тему')}
              title={ui === 'light' ? t('Dark theme', 'Темна тема') : t('Light theme', 'Світла тема')}
            >
              {ui === 'light' ? (
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" /></svg>
              ) : (
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" /></svg>
              )}
            </button>
            <button
              className="tool-btn tool-btn--text"
              onClick={() => setLangState(lang === 'en' ? 'uk' : 'en')}
              aria-label={lang === 'en' ? 'Language: English. Switch to Ukrainian' : 'Мова: українська. Перемкнути на англійську'}
              title={t('Switch language', 'Змінити мову')}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z" /></svg>
              {lang === 'en' ? 'Eng' : 'Укр'}
            </button>
          </div>
        </header>
        <main className="shell__content" key={entry ? page : `${brand}-${theme}-${lang}`}>
          {page === 'builder' ? <Builder/> : entry ? <Inspector entry={entry}>{Current ? <Current/> : <LivePage entry={entry}/>}</Inspector> : Current ? <Current/> : <Components/>}
        </main>
      </div>
    </div>
  );
}
