import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { t } from '../../lib/i18n';
import { Icon, iconBySlug } from '../../icons';
import { useLibrary } from '../../libraries';
import './IconPicker.css';

const norm = (s: string) => s.toLowerCase().replace(/[\s_-]+/g, '');

/** Searchable picker over the icon library selected in the sidebar. Value is an icon slug or ''. */
export function IconPicker({ value, onChange, label, allowNone = true }: { value: string; onChange: (slug: string) => void; label: string; allowNone?: boolean }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const root = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const id = useId();
  const lib = useLibrary();

  useEffect(() => {
    if (!open) return;
    search.current?.focus();
    const close = (e: MouseEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  const groups = useMemo(() => {
    const n = norm(q);
    if (!n) return lib.categories;
    return lib.categories.map((c) => ({ ...c, icons: c.icons.filter((i) => norm(i.slug).includes(n) || norm(c.category).includes(n)) })).filter((c) => c.icons.length);
  }, [q, lib]);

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
        <span className="ipk__name">{value ? iconBySlug.get(value)?.slug ?? value : t('No icon', 'Без іконки')}</span>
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
              <div key={c.group + c.category}>
                <div className="ipk__cat">{c.category}</div>
                <div className="ipk__grid">
                  {c.icons.map((i) => (
                    <button type="button" key={i.slug} title={i.slug} aria-label={i.slug} className={`ipk__opt ${value === i.slug ? 'is-on' : ''}`} onClick={() => pick(i.slug)}>
                      <Icon name={i.slug} />
                    </button>
                  ))}
                </div>
              </div>
            ))}
            {!groups.length && <div className="ipk__empty">{t('Nothing found', 'Нічого не знайдено')}</div>}
          </div>
        </div>
      )}
    </div>
  );
}
