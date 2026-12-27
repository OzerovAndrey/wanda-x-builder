import { useEffect, useRef, useState } from 'react';
import { Icon } from './icons';
import { groups } from './lib/groups';
import { t } from './lib/i18n';
import './navigation.css';

type Panel = 'foundations' | 'components' | 'libraries' | 'token-relations';
type Item = { id: string; label: () => string };

export function Navigation({ page, basics }: { page: string; basics: Item[] }) {
  const foundations = basics.slice(1);
  const panel = page === 'builder' || page === 'libraries' || page === 'token-relations' ? page
    : foundations.some(b => b.id === page) ? 'foundations' : 'components';
  const hasMenu = panel === 'foundations' || panel === 'components';
  const [mobile, setMobile] = useState(false);
  const [collapsed, fold] = useState(() => {
    try {
      return localStorage.getItem('wx-collapse') === 'yes';
    } catch {
      return false;
    }
  });
  const [closed, setClosed] = useState<string[]>(['MOLECULES', 'ORGANISMS']);
  const menu = useRef<HTMLButtonElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const panels: [Panel, string, string][] = [
    ['foundations', 'diamond', t('Foundations', 'Основи')],
    ['components', 'plus-filled', t('Components', 'Компоненти')],
    ['libraries', 'bookmark', t('Libraries', 'Бібліотеки')],
    ['token-relations', '', t('Tokens', 'Токени')],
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
    setMobile(false);
  }, [page]);
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const list = body.current;
      if (!list) return;
      const active = list.querySelector<HTMLElement>('[aria-current]');
      if (!active || active.closest('[hidden]')) {
        list.scrollTop = 0;
        return;
      }
      const y = active.getBoundingClientRect().top - list.getBoundingClientRect().top;
      if (y < 0 || y + active.offsetHeight > list.clientHeight) list.scrollTop += y - list.clientHeight / 3;
    });
    return () => cancelAnimationFrame(id);
  }, [panel, page, collapsed, mobile]);
  const select = (key: Panel | 'builder') => {
    const target = key === 'foundations' ? foundations[0].id : key;
    if (key === 'foundations' || key === 'components') toggle(false);
    setMobile(false);
    if (page === target) document.querySelector('.shell__main')?.scrollTo(0, 0);
    else window.location.hash = target;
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
          document.querySelector('.shell__main')?.scrollTo(0, 0);
        }
      }}
    >
      {label}
    </a>
  );
  const title = panels.find((x) => x[0] === panel)?.[2];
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
              toggle(false);
            }}
          >
            <img src={import.meta.env.BASE_URL + 'favicon.svg'} alt="" width="32" />
          </a>
          {panels.map(([key, icon, label]) => (
            <button
              key={key}
              className={'rail-item ' + key}
              aria-current={panel === key ? 'page' : undefined}
              data-active={panel === key}
              onClick={() => select(key)}
            >
              <span>
                {key === 'token-relations' ? (
                  <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                    <path d="M8.5 11 15 7.5M8.5 13 15 16.5" />
                    <circle cx="5.5" cy="12" r="3" /><circle cx="18" cy="6" r="3" /><circle cx="18" cy="18" r="3" />
                  </svg>
                ) : <Icon name={icon} size={21} />}
              </span>
              {label}
            </button>
          ))}
          <button
            className="rail-item"
            data-active={page === 'builder'}
            aria-current={panel === 'builder' ? 'page' : undefined}
            onClick={() => select('builder')}
          >
            <span><svg width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" fill="none"><path d="M3 6h6m4 0h8M3 18h10m4 0h4M3 12h2m4 0h12"/><circle cx="11" cy="6" r="2"/><circle cx="15" cy="18" r="2"/><circle cx="7" cy="12" r="2"/></svg></span>
            {t('Builder','Білдер')}
          </button>
          {hasMenu && <button
            className="rail-toggle"
            title={foldLabel}
            aria-label={foldLabel}
            aria-controls="nav-panel"
            aria-expanded={!collapsed}
            onClick={() => toggle(!collapsed)}
          >
            <Icon name="sidebar" size={20} />
          </button>}
        </div>
        {hasMenu && <div id="nav-panel" ref={body}>
          <a
            className="shell__logo"
            href="#components"
            onClick={() => {
              setMobile(false);
            }}
          >
            Wanda-X <span>Builder</span>
          </a>
          <nav aria-label={title}>
            {panel === 'components' && link('components', basics[0].label())}
            {panel === 'foundations' && (
              <section>
                <h2 className="shell__group">{title}</h2>
                {foundations.map((i) => link(i.id, i.label()))}
              </section>
            )}
            {panel === 'components' &&
              groups.map(({ en, uk, items }) => {
                const show = !closed.includes(en);
                const name = t(en, uk);
                return (
                  <section key={en}>
                    <h2 className="shell__group">
                      <button
                        aria-expanded={show}
                        aria-controls={'nav-' + en}
                        onClick={() => setClosed((old) => (show ? [...old, en] : old.filter((x) => x !== en)))}
                      >
                        {name}
                        <Icon name={show ? 'chevron-up' : 'chevron-down'} size={15} />
                      </button>
                    </h2>
                    <div id={'nav-' + en} hidden={!show}>
                      {items.map((i) => link(i.id, i.name))}
                    </div>
                  </section>
                );
              })}
          </nav>
        </div>}
      </div>
    </aside>
  );
}
