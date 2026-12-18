import { useEffect, useState } from 'react';
import { BRANDS, type BrandId, type ThemeId } from './lib/tokens';
import { setLang, t, type Lang } from './lib/i18n';
import { Colors } from './pages/Colors';
import { Typography } from './pages/Typography';
import { Shape } from './pages/Shape';
import { Icons } from './pages/Icons';
import { ButtonPage } from './pages/ButtonPage';
import { Images } from './pages/Images';
import { Icon } from './icons';
import { LIBRARIES, loadLibrary, unloadLibrary, useLoadedLibraries } from './libraries';

const NAV = [
  {
    group: 'foundations',
    items: [
      { id: 'colors', label: () => t('Colors', 'Кольори'), el: Colors },
      { id: 'typography', label: () => t('Typography', 'Типографіка'), el: Typography },
      { id: 'shape', label: () => t('Radius, shadow, spacing', 'Радіуси, тіні, відступи'), el: Shape },
      { id: 'icons', label: () => t('Icons', 'Іконки'), el: Icons },
      { id: 'images', label: () => t('Images', 'Зображення'), el: Images },
    ],
  },
  { group: 'components', items: [{ id: 'button', label: () => 'Button', el: ButtonPage }] },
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

function LibraryPanel() {
  const loaded = useLoadedLibraries();
  const rest = LIBRARIES.filter((l) => !loaded.includes(l));
  const unit = (k: string) => (k === 'icons' ? t('icons', 'іконок') : t('images', 'зображень'));
  return (
    <div className="shell__lib">
      <label htmlFor="lib-add">{t('Asset libraries', 'Бібліотеки асетів')}</label>
      <select
        id="lib-add"
        value=""
        disabled={!rest.length}
        onChange={(e) => {
          loadLibrary(e.target.value);
          e.target.value = '';
        }}
      >
        <option value="" disabled>
          {rest.length ? t('Load a library…', 'Підвантажити бібліотеку…') : t('All libraries loaded', 'Усі бібліотеки підвантажено')}
        </option>
        {rest.map((l) => (
          <option key={l.id} value={l.id} disabled={!l.ready}>
            {l.name}
            {l.ready ? '' : t(' (not synced yet)', ' (ще не синхронізовано)')}
          </option>
        ))}
      </select>
      {loaded.length > 0 && (
        <ul className="lib-list" aria-label={t('Loaded libraries', 'Підвантажені бібліотеки')}>
          {loaded.map((l) => (
            <li key={l.id}>
              <span className="lib-list__check" aria-hidden>
                <Icon name="check-mark" />
              </span>
              <span className="lib-list__text">
                <span className="lib-list__name">{l.name}</span>
                <span className="lib-list__meta">
                  {l.count} {unit(l.kind)}
                </span>
              </span>
              <button type="button" className="lib-list__remove" onClick={() => unloadLibrary(l.id)} aria-label={t(`Unload ${l.name}`, `Вивантажити ${l.name}`)} title={t('Unload', 'Вивантажити')}>
                <Icon name="close" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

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

  const Current = (ALL.find((i) => i.id === page) ?? ALL[0]).el;

  return (
    <div className="shell">
      <aside className="shell__nav">
        <a className="shell__logo" href="#button">
          <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" width={30} height={30} />
          Wanda-X <span>Builder</span>
        </a>
        {NAV.map((g) => (
          <nav key={g.group}>
            {g.items.map((i) => (
              <a key={i.id} href={`#${i.id}`} className={i.id === page ? 'is-active' : ''}>
                {i.label()}
              </a>
            ))}
          </nav>
        ))}
        <div className="shell__soon">
          {t('Next: Input, Badge, Chip…', 'Далі: Input, Badge, Chip…')} <br />
          {t('41 components in the queue.', '41 компонент чекає своєї черги.')}
        </div>
        <LibraryPanel />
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
        <main className="shell__content" key={`${brand}-${theme}-${lang}`}>
          <Current />
        </main>
      </div>
    </div>
  );
}
