import { useMemo, useState } from 'react';
import { t } from '../lib/i18n';
import { ICON_CATEGORIES, ICONS, Icon } from '../icons';
import manifest from '../icons/manifest.json';
import { Canvas } from './parts';
import { DocPage, type DocSection } from './DocPage';

const norm = (s: string) => s.toLowerCase().replace(/[\s_-]+/g, '');
const FIGMA_URL = 'https://www.figma.com/design/J3DHQyf6ARy401o7WywySC/Static-%E2%80%94-Icons?node-id=5369-38956';

export function Icons() {
  const [q, setQ] = useState('');
  const [copied, setCopied] = useState('');

  const copy = async (slug: string) => {
    try {
      await navigator.clipboard.writeText(`<Icon name="${slug}" />`);
    } catch {
      /* clipboard unavailable: the name is still shown on the card */
    }
    setCopied(slug);
    window.setTimeout(() => setCopied((c) => (c === slug ? '' : c)), 1400);
  };

  const sections: DocSection[] = useMemo(() => {
    const n = norm(q);
    return ICON_CATEGORIES.map((c) => ({ ...c, icons: n ? c.icons.filter((i) => norm(i.slug).includes(n) || norm(c.category).includes(n)) : c.icons }))
      .filter((c) => c.icons.length)
      .map((c) => ({
        id: norm(c.group + c.category),
        title: c.category,
        desc: c.icons.some((i) => i.brands) ? t('These icons differ per brand: switch the brand at the top.', 'Ця іконка своя для кожного бренду: перемкніть бренд угорі.') : undefined,
        children: (
          <Canvas className="icons-grid">
            {c.icons.map((i) => (
              <button key={i.slug} type="button" className={`icon-card ${copied === i.slug ? 'is-copied' : ''}`} onClick={() => copy(i.slug)} title={t('Copy code', 'Скопіювати код')}>
                <Icon name={i.slug} className="icon-card__glyph" />
                <span className="icon-card__name">{copied === i.slug ? t('Copied', 'Скопійовано') : i.slug}</span>
              </button>
            ))}
          </Canvas>
        ),
      }));
  }, [q, copied]);

  return (
    <DocPage
      title={t('Icons', 'Іконки')}
      intro={
        <>
          {ICONS.length} {t('icons from the', 'іконок із бібліотеки')}{' '}
          <a href={FIGMA_URL} target="_blank" rel="noreferrer">
            Static — Icons
          </a>{' '}
          {t(
            'Figma library, 24×24. An icon takes the text colour of the place it sits in. Click an icon to copy its code.',
            'у Figma, розміром 24×24. Іконка бере колір тексту, де стоїть. Натисніть, щоб скопіювати код.',
          )}
          {'partial' in manifest && manifest.partial && <span className="note icons-note">{t('Only part of the library is loaded so far. The full set arrives with the next sync from Figma.', 'Поки завантажено частину бібліотеки. Повний набір підтягнеться синхронізацією з Figma.')}</span>}
          <span className="icons-search">
            <Icon name="search" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('Search: gift, arrow, casino…', 'Пошук: gift, arrow, casino…')} aria-label={t('Search icons', 'Пошук іконки')} />
          </span>
        </>
      }
      sections={sections.length ? sections : [{ id: 'none', title: t('Nothing found', 'Нічого не знайдено'), children: <p className="muted">{t('Try another name.', 'Спробуйте іншу назву.')}</p> }]}
    />
  );
}
