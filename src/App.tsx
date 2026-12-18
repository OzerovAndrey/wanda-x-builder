import { playgrounds, index } from './lib/playgrounds';
import { Components, Reference } from './pages/Components';
import { useEffect, useState } from 'react';
import { BRANDS, type BrandId, type ThemeId } from './lib/tokens';
import { setLang, t, type Lang } from './lib/i18n';
import { Colors } from './pages/Colors';
import { Typography } from './pages/Typography';
import { Shape } from './pages/Shape';
import { Icons } from './pages/Icons';
import { LibraryPanel } from './components/LibraryPanel/LibraryPanel';

import { groups } from './lib/groups';

const basics = [
  { id: 'components', label: () => t('Components Overview', 'Огляд компонентів'), el: Components },
  { id: 'colors', label: () => t('Colors', 'Кольори'), el: Colors },
  { id: 'shape', label: () => t('Radius, shadow, spacing', 'Радіуси, тіні, відступи'), el: Shape },
  { id: 'icons', label: () => t('Icons', 'Іконки'), el: Icons },
  { id: 'typography', label: () => t('Typography', 'Типографіка'), el: Typography },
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
const readHash = () => window.location.hash.replace(/^#\/?/, '') || 'components';

export function App() {
  const [page, setPage] = useState(readHash);
  const [brand, setBrand] = useState<BrandId>(() => (store.get('wx-brand') as BrandId) || 'mb');
  const [theme, setTheme] = useState<ThemeId>(() => (store.get('wx-theme') as ThemeId) || 'default');
  const [lang, setLangState] = useState<Lang>(() => (store.get('wx-lang') as Lang) || 'en');
  const [ui, setUi] = useState<'light' | 'dark'>(() => (store.get('wx-ui') as 'light' | 'dark') || 'light');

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
  useEffect(() => store.set('wx-ui', ui), [ui]);
  useEffect(() => store.set('wx-lang', lang), [lang]);
  useEffect(() => {
    store.set('wx-brand', brand);
    store.set('wx-theme', theme);
  }, [brand, theme]);

  const Current = basics.find(x => x.id === page)?.el ?? playgrounds.get(page);
  const entry = index.find(x => x.id === page);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    window.scrollTo(0, 0);
    const active = document.querySelector<HTMLElement>('.shell__nav [aria-current]');
    const panel = document.querySelector<HTMLElement>('.shell__nav');
    if (!active || !panel || window.innerWidth <= 900) return;
    const reveal = () => {
      const y = active.getBoundingClientRect().top - panel.getBoundingClientRect().top;
      if (y < 0 || y + active.offsetHeight > panel.clientHeight) {
        panel.scrollTop += y - panel.clientHeight / 3;
      }
    };
    reveal();
    let frame = 0;
    const onLoad = () => { frame = requestAnimationFrame(reveal); };
    if (document.readyState === 'complete') onLoad();
    else window.addEventListener('load', onLoad, { once: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('load', onLoad);
    };
  }, [page]);
  const link = (id: string, label: string) => (
    <a key={id} href={'#'+id} aria-current={page === id ? 'page' : undefined}
      className={page === id ? 'is-active' : ''} onClick={() => setOpen(false)}>
      {label}
      {playgrounds.has(id) && <span className="nav-live">{t('Live','Демо')}</span>}
    </a>
  );

  return (
    <div className="shell">
      <aside className="shell__nav">
        <a className="shell__logo" href="#components">
          <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" width={30} height={30} />
          Wanda-X <span>Builder</span>
        </a>
        <button className="nav-toggle tool-btn" aria-expanded={open} aria-controls="navigation" onClick={()=>setOpen(!open)}>
          {open ? '✕' : '☰'} {t('Menu','Меню')}
        </button>
        <div id="navigation" className={open ? 'is-open' : ''}>
          <nav aria-label={t('Components','Компоненти')}>
            {link('components', basics[0].label())}
            <a href="https://github.com/OzerovAndrey/wanda-x-builder/blob/main/CHANGELOG.md" target="_blank" rel="noreferrer">
              {t('Changelog','Історія змін')} ↗
            </a>
            {groups.map(({en, uk, items}, i) => <section key={en}>
              <h2 className="shell__group">{t(en, uk)}</h2>
              {items.map(item => link(item.id, item.name))}
              {i === 0 && basics.slice(1).map(item => link(item.id, item.label()))}
            </section>)}
          </nav>
          <LibraryPanel />
        </div>
      </aside>
      <div className="shell__main">
        <header className="shell__bar">
          <div className="seg" role="radiogroup" aria-label={t('Brand', 'Бренд')}>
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
          <div className="shell__tools">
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
        <main className="shell__content" key={entry && !Current ? page : `${brand}-${theme}-${lang}`}>
          {Current ? <Current /> : entry ? <Reference key={entry.id} entry={entry}/> : <Components />}
        </main>
      </div>
    </div>
  );
}
