import { useEffect, useState } from 'react';
import { BRANDS, type BrandId, type ThemeId } from './lib/tokens';
import { setLang, t, type Lang } from './lib/i18n';
import { Colors } from './pages/Colors';
import { Typography } from './pages/Typography';
import { Shape } from './pages/Shape';
import { Icons } from './pages/Icons';
import { ButtonPage } from './pages/ButtonPage';

const NAV = [
  {
    group: 'foundations',
    items: [
      { id: 'colors', label: () => t('Colors', 'Кольори'), el: Colors },
      { id: 'typography', label: () => t('Typography', 'Типографіка'), el: Typography },
      { id: 'shape', label: () => t('Radius, shadow, spacing', 'Радіуси, тіні, відступи'), el: Shape },
      { id: 'icons', label: () => t('Icons', 'Іконки'), el: Icons },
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
          <div className="seg shell__ui" role="radiogroup" aria-label={t('Site theme', 'Тема сайту')}>
            {(['light', 'dark'] as const).map((m) => (
              <button key={m} role="radio" aria-checked={ui === m} className={ui === m ? 'is-on' : ''} onClick={() => setUi(m)}>
                {m === 'light' ? t('Light', 'Світла') : t('Dark', 'Темна')}
              </button>
            ))}
          </div>
          <div className="seg seg--lang" role="radiogroup" aria-label={t('Language', 'Мова')}>
            {(['en', 'uk'] as const).map((l) => (
              <button key={l} role="radio" aria-checked={lang === l} className={lang === l ? 'is-on' : ''} onClick={() => setLangState(l)}>
                {l === 'en' ? 'Eng' : 'Укр'}
              </button>
            ))}
          </div>
        </header>
        <main className="shell__content" key={`${brand}-${theme}-${lang}`}>
          <Current />
        </main>
      </div>
    </div>
  );
}
