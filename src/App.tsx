import { LibraryPanel } from './components/LibraryPanel/LibraryPanel';
import { Builder } from './pages/Builder';
import { Inspector } from './figma/Inspector';
import { setSceneCatalog } from './figma/Scene';
import type { CatalogSnapshot } from './figma/catalogSync';
import { setCatalogGroups } from './lib/groups';
import { readCatalog } from './lib/catalogStorage';
import { index } from './lib/playgrounds';
import { Components } from './pages/Components';
import { useEffect, useState } from 'react';
import { BRANDS, type BrandId, type ThemeId } from './lib/tokens';
import { setLang, t, type Lang } from './lib/i18n';
import { Colors } from './pages/Colors';
import { Typography } from './pages/Typography';
import { Shape } from './pages/Shape';
import { Icons } from './pages/Icons';
import { Navigation } from './Navigation';
import { DesignUpdates } from './pages/DesignUpdates';

const basics = [
  { id: 'components', label: () => t('Components Overview', 'Огляд компонентів') },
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
function readRoute() {
  const [rawPage, params] = window.location.hash.replace(/^#\/?/, '').split('?', 2);
  const query = new URLSearchParams(params);
  const legacyTokens = rawPage === 'token-relations';
  const page = (legacyTokens ? 'components' : rawPage.replace(/^slider-and-banner$/, 'slider')) || 'components';
  return { page, variantQuery: query.get('props') ?? '', selectedSet: query.get('set') ?? '', openTokens: legacyTokens || query.get('view') === 'tokens' };
}

export function App() {
  const [{ page, variantQuery, selectedSet, openTokens }, setRoute] = useState(readRoute);
  const [{ snapshot, renderVersion }, setCatalogState] = useState<{ snapshot?: CatalogSnapshot; renderVersion: number }>({ renderVersion: 0 });
  function applySnapshot(next: CatalogSnapshot) {
    setSceneCatalog(next);
    setCatalogGroups(next);
    setCatalogState(({ renderVersion }) => ({ snapshot: next, renderVersion: renderVersion + 1 }));
  }
  useEffect(() => {
    let mounted = true;
    void readCatalog().then((saved) => {
      if (mounted && saved) applySnapshot(saved);
    }).catch(() => { /* The bundled catalog is available without browser storage. */ });
    return () => { mounted = false; };
  }, []);
  const [brand, setBrand] = useState<BrandId>(() => (store.get('wx-brand') as BrandId) || 'mb');
  const [theme, setTheme] = useState<ThemeId>(() => (store.get('wx-theme') as ThemeId) || 'default');
  const [lang, setLangState] = useState<Lang>(() => (store.get('wx-lang') as Lang) || 'en');
  const [ui, setUi] = useState<'light' | 'dark'>(() => (store.get('wx-ui') as 'light' | 'dark') || 'light');

  useEffect(() => {
    const on = () => setRoute(readRoute());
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

  const Current = basics.find(x => x.id === page)?.el;
  const entry = index.find(x => x.id === page);
  useEffect(() => { document.querySelector('.shell__main')?.scrollTo(0, 0); }, [page]);
  if (page === 'demo' || page === 'home-mobile' || page === 'home-desktop') {
    return <Builder full />;
  }
  return (
    <div className="shell">
      <Navigation page={page} basics={basics}/>
      <div className="shell__main">
        <header className="shell__bar">
          {page !== 'builder' && page !== 'libraries' && <><div className="seg" role="radiogroup" aria-label={t('Brand', 'Бренд')}>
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
          {(page === 'components' || entry) && <DesignUpdates snapshot={snapshot} onSync={applySnapshot} />}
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
        <main className="shell__content" key={entry || page === 'components' ? `${page}:${variantQuery}:${selectedSet}:${renderVersion}` : `${brand}-${theme}-${lang}`}>
          {page === 'libraries' ? <section className="libraries-page">
            <h1>{t('Libraries', 'Бібліотеки')}</h1>
            <LibraryPanel />
          </section> : page === 'builder' ? <Builder/> : entry ? (
            <Inspector entry={entry} brand={brand} theme={theme} variantQuery={variantQuery} selectedSet={selectedSet} />
          ) : Current ? <Current/> : (
            <Components brand={brand} theme={theme} setBrand={setBrand} setTheme={setTheme} openTokens={openTokens} />
          )}
        </main>
      </div>
    </div>
  );
}
