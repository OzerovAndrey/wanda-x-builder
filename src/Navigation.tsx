import { useEffect, useRef, useState } from 'react';
import { Icon } from './icons';
import { groups } from './lib/groups';
import { t } from './lib/i18n';
import { LibraryPanel } from './components/LibraryPanel/LibraryPanel';
import './navigation.css';

type Panel = 'search' | 'foundations' | 'components' | 'libraries';
type Item = { id: string; label: () => string };

export function Navigation({ page, basics }: { page: string; basics: Item[] }) {
  const foundations = basics.slice(1);
  const route: Panel = foundations.some((b) => b.id === page) ? 'foundations' : 'components';
  const [panel, setPanel] = useState<Panel>(route);
  const [mobile, setMobile] = useState(false);
  const [collapsed, fold] = useState(() => {
    try {
      return localStorage.getItem('wx-collapse') === 'yes';
    } catch {
      return false;
    }
  });
  const [closed, setClosed] = useState<string[]>([]);
  const [query, search] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const menu = useRef<HTMLButtonElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const panels: [Panel, string, string][] = [
    ['search', 'search', t('Search', 'Пошук')],
    ['foundations', 'diamond', t('Foundations', 'Основи')],
    ['components', 'plus-filled', t('Components', 'Компоненти')],
    ['libraries', 'bookmark', t('Libraries', 'Бібліотеки')],
  ];
  const toggle = (v: boolean) => {
    fold(v);
    try {
      localStorage.setItem('wx-collapse', v ? 'yes' : 'no');
    } catch {
      /* session only */
    }
  };
  useEffect(() => {
    setPanel(route);
    setMobile(false);
    const current = groups.find((g) => g.items.some((i) => i.id === page));
    if (current) setClosed((old) => old.filter((x) => x !== current.en));
  }, [page, route]);
  useEffect(() => {
    if (panel === 'search' && !collapsed) input.current?.focus();
    const id = requestAnimationFrame(() => {
      const list = body.current;
      if (!list) return;
      const active = list.querySelector<HTMLElement>('[aria-current]');
      if (!active) {
        list.scrollTop = 0;
        return;
      }
      const y = active.getBoundingClientRect().top - list.getBoundingClientRect().top;
      if (y < 0 || y + active.offsetHeight > list.clientHeight) list.scrollTop += y - list.clientHeight / 3;
    });
    return () => cancelAnimationFrame(id);
  }, [panel, page, collapsed, mobile]);
  const select = (key: Panel) => {
    if (key === panel && !collapsed && window.matchMedia('(min-width:901px)').matches) {
      toggle(true);
      return;
    }
    setPanel(key);
    toggle(false);
    if (key === 'search') search('');
  };
  const link = (id: string, label: string) => (
    <a
      key={id}
      href={'#' + id}
      aria-current={page === id ? 'page' : undefined}
      className={page === id ? 'is-active' : ''}
      onClick={() => {
        setMobile(false);
        if (page === id) {
          setPanel(route);
          setClosed((old) =>
            old.filter((group) => !groups.find((g) => g.en === group)?.items.some((i) => i.id === id)),
          );
          window.scrollTo(0, 0);
        }
      }}
    >
      {label}
    </a>
  );
  const term = query.trim().toLowerCase();
  const hits = (s: string) => s.toLowerCase().includes(term);
  const base = foundations.filter((i) => panel !== 'search' || hits(i.label() + ' ' + i.id));
  const sections = groups
    .map((g) => ({
      ...g,
      items: g.items.filter((i) => panel !== 'search' || hits(i.name + ' ' + i.id + ' ' + i.summary)),
    }))
    .filter((g) => g.items.length);
  const title = panels.find((x) => x[0] === panel)![2];
  const foldLabel = collapsed ? t('Expand sidebar', 'Розгорнути меню') : t('Collapse sidebar', 'Згорнути меню');
  return (
    <aside
      className={'shell__nav wx-nav' + (collapsed ? ' folded' : '')}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          setMobile(false);
          menu.current?.focus();
        }
      }}
    >
      <div className="mobile-nav">
        <a className="shell__logo" href="#components" onClick={() => setMobile(false)}>
          <img src={import.meta.env.BASE_URL + 'favicon.svg'} width="28" alt="" />
          Wanda-X <span>Builder</span>
        </a>
        <button
          ref={menu}
          className="tool-btn"
          aria-controls="navigation"
          aria-expanded={mobile}
          onClick={() => setMobile(!mobile)}
        >
          <Icon name={mobile ? 'close' : 'menu'} size={18} />
          {t('Menu', 'Меню')}
        </button>
      </div>
      <div id="navigation" className={mobile ? 'is-open' : ''}>
        <div className="rail">
          <a
            href="#components"
            aria-label="Wanda-X Builder"
            className="shell__logo"
            onClick={() => {
              setPanel('components');
              toggle(false);
            }}
          >
            <img src={import.meta.env.BASE_URL + 'favicon.svg'} alt="" width="32" />
          </a>
          {panels.map(([key, icon, label]) => (
            <button
              key={key}
              className={'rail-item ' + key}
              aria-controls="nav-panel"
              aria-expanded={panel === key && (!collapsed || mobile)}
              data-active={panel === key}
              onClick={() => select(key)}
            >
              <span>
                <Icon name={icon} size={21} />
              </span>
              {label}
            </button>
          ))}
          <button
            className="rail-toggle"
            title={foldLabel}
            aria-label={foldLabel}
            aria-controls="nav-panel"
            aria-expanded={!collapsed}
            onClick={() => toggle(!collapsed)}
          >
            <Icon name="sidebar" size={20} />
          </button>
        </div>
        <div id="nav-panel" ref={body}>
          <a
            className="shell__logo"
            href="#components"
            onClick={() => {
              setPanel('components');
              setMobile(false);
            }}
          >
            Wanda-X <span>Builder</span>
          </a>
          <nav aria-label={title}>
            {panel === 'search' && (
              <input
                ref={input}
                className="nav-search"
                type="search"
                aria-label={title}
                placeholder={t('Find a page…', 'Знайти сторінку…')}
                value={query}
                onChange={(e) => search(e.target.value)}
              />
            )}
            {panel === 'components' && link('components', basics[0].label())}
            {(panel === 'foundations' || panel === 'search') && base.length > 0 && (
              <section>
                <h2 className="shell__group">{panels[1][2]}</h2>
                {base.map((i) => link(i.id, i.label()))}
              </section>
            )}
            {(panel === 'components' || panel === 'search') &&
              sections.map(({ en, uk, items }) => {
                const show = panel === 'search' || !closed.includes(en);
                const name = t(en, uk);
                return (
                  <section key={en}>
                    <h2 className="shell__group">
                      {panel === 'search' ? (
                        name
                      ) : (
                        <button
                          aria-expanded={show}
                          aria-controls={'nav-' + en}
                          onClick={() => setClosed((old) => (show ? [...old, en] : old.filter((x) => x !== en)))}
                        >
                          {name}
                          <Icon name={show ? 'chevron-up' : 'chevron-down'} size={15} />
                        </button>
                      )}
                    </h2>
                    <div id={'nav-' + en} hidden={!show}>
                      {items.map((i) => link(i.id, i.name))}
                    </div>
                  </section>
                );
              })}
            {panel === 'search' && !base.length && !sections.length && (
              <p role="status">{t('No matching pages', 'Сторінок не знайдено')}</p>
            )}
          </nav>
          <div hidden={panel !== 'libraries'}>
            <LibraryPanel />
          </div>
        </div>
      </div>
    </aside>
  );
}
