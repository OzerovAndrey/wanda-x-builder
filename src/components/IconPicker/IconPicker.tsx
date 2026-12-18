import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { t } from '../../lib/i18n';
import { Icon } from '../../icons';
import { useLoadedLibraries } from '../../libraries';
import { LiveImage } from '../../libraries/LiveImage';
import './IconPicker.css';

const norm = (s: string) => s.toLowerCase().replace(/[\s_-]+/g, '');

/** Searchable picker over every icon library loaded in the sidebar. Value is an icon ref or ''. */
export function IconPicker({ value, onChange, label, allowNone = true }: { value: string; onChange: (slug: string) => void; label: string; allowNone?: boolean }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const root = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const id = useId();
  const libs = useLoadedLibraries('icons');

  useEffect(() => {
    if (!open) return;
    search.current?.focus();
    const close = (e: MouseEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  const groups = useMemo(() => {
    const n = norm(q);
    return libs
      .flatMap((l) => l.categories.map((c) => ({ live: l.live, key: l.id + c.category, title: libs.length > 1 ? `${l.name.split(' ')[0]} · ${c.category}` : c.category, items: c.items })))
      .map((c) => (n ? { ...c, items: c.items.filter((i) => norm(i.slug).includes(n) || norm(c.title).includes(n)) } : c))
      .filter((c) => c.items.length);
  }, [q, libs]);

  const pick = (slug: string) => {
    onChange(slug);
    setOpen(false);
    setQ('');
  };

  return (
    <div className="ipk" ref={root} onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <span className="ipk__label" id={id}>
        {label}
      </span>
      <button type="button" className="ipk__trigger" aria-labelledby={id} aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {value ? <Icon name={value} className="ipk__cur" /> : <span className="ipk__none" />}
        <span className="ipk__name">{value ? value.split(':').pop() : t('No icon', 'Без іконки')}</span>
        <Icon name="chevron-down" className="ipk__chev" />
      </button>
      {open && (
        <div className="ipk__pop" role="dialog" aria-label={`${label}: ${t('choose icon', 'вибір іконки')}`}>
          <div className="ipk__search">
            <Icon name="search" />
            <input ref={search} value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('Search icons', 'Пошук іконки')} aria-label={t('Search icons', 'Пошук іконки')} />
          </div>
          <div className="ipk__list">
            {allowNone && !q && (
              <button type="button" className={`ipk__opt ipk__opt--none ${value === '' ? 'is-on' : ''}`} onClick={() => pick('')}>
                {t('No icon', 'Без іконки')}
              </button>
            )}
            {groups.map((c) => (
              <div key={c.key}>
                <div className="ipk__cat">{c.title}</div>
                <div className="ipk__grid">
                  {c.items.map((i) => (
                    <button type="button" key={i.ref} title={i.slug} aria-label={i.slug} className={`ipk__opt ${value === i.ref ? 'is-on' : ''}`} onClick={() => pick(i.ref)}>
                      {c.live ? <LiveImage assetRef={i.ref} quality="thumb" className="wx-icon wx-icon--raster" /> : <Icon name={i.ref} />}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            {!groups.length && <div className="ipk__empty">{libs.length ? t('Nothing found', 'Нічого не знайдено') : t('Connect an icon library in the sidebar', 'Підключіть бібліотеку іконок у сайдбарі')}</div>}
          </div>
        </div>
      )}
    </div>
  );
}
