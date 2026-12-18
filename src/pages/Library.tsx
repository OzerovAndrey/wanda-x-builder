import { useMemo, useState } from 'react';
import { t } from '../lib/i18n';
import { Icon } from '../icons';
import { LiveImage } from '../libraries/LiveImage';
import { useLoadedLibraries, type AssetLibrary } from '../libraries';
import { Canvas } from './parts';
import { DocPage, type DocSection } from './DocPage';

const norm = (s: string) => s.toLowerCase().replace(/[\s_-]+/g, '');

/** Foundations page over every loaded library of one kind (icons or images). */
export function LibraryPage({ kind }: { kind: AssetLibrary['kind'] }) {
  const libs = useLoadedLibraries(kind);
  const [q, setQ] = useState('');
  const [copied, setCopied] = useState('');
  const isIcons = kind === 'icons';

  const copy = async (ref: string) => {
    try {
      await navigator.clipboard.writeText(isIcons ? `<Icon name="${ref}" />` : ref);
    } catch {
      /* clipboard unavailable */
    }
    setCopied(ref);
    window.setTimeout(() => setCopied((c) => (c === ref ? '' : c)), 1400);
  };

  const sections: DocSection[] = useMemo(() => {
    const n = norm(q);
    return libs.flatMap((l) =>
      l.categories
        .map((c) => ({ ...c, items: n ? c.items.filter((i) => norm(i.name).includes(n) || norm(c.category).includes(n)) : c.items }))
        .filter((c) => c.items.length)
        .map((c) => ({
          id: norm(l.id + c.category),
          title: libs.length > 1 ? `${c.category} · ${l.name.split(' ')[0]}` : c.category,
          children: (
            <Canvas className={isIcons ? 'icons-grid' : 'images-grid'}>
              {c.items.map((i) => (
                <button key={i.ref} type="button" className={`icon-card ${copied === i.ref ? 'is-copied' : ''}`} onClick={() => copy(i.ref)} title={t('Copy code', 'Скопіювати код')}>
                  {!l.live ? (
                    <Icon name={i.ref} className="icon-card__glyph" />
                  ) : isIcons ? (
                    <LiveImage assetRef={i.ref} quality="thumb" className="icon-card__glyph wx-icon--raster" />
                  ) : (
                    <span className="image-card__frame">
                      <LiveImage assetRef={i.ref} quality="thumb" />
                    </span>
                  )}
                  <span className="icon-card__name">{copied === i.ref ? t('Copied', 'Скопійовано') : isIcons ? i.slug : i.name}</span>
                </button>
              ))}
            </Canvas>
          ),
        })),
    );
  }, [q, copied, libs, isIcons]);

  const total = libs.reduce((a, l) => a + l.count, 0);
  return (
    <DocPage
      title={isIcons ? t('Icons', 'Іконки') : t('Images', 'Зображення')}
      intro={
        <>
          {libs.length ? (
            <>
              {total} {isIcons ? t('icons from', 'іконок із') : t('images from', 'зображень із')}{' '}
              {libs.map((l, i) => (
                <span key={l.id}>
                  {i > 0 && (i === libs.length - 1 ? t(' and ', ' і ') : ', ')}
                  <a href={l.figmaUrl} target="_blank" rel="noreferrer">
                    {l.name}
                  </a>
                </span>
              ))}
              .{' '}
              {isIcons
                ? t('Line icons take the text colour of the place they sit in. ', 'Лінійні іконки беруть колір тексту, де стоять. ')
                : ''}
              {t('Assets that differ per brand follow the brand switch at the top. Click one to copy its code.', 'Асети, що відрізняються між брендами, перемикаються разом із брендом угорі. Натисніть, щоб скопіювати код.')}
            </>
          ) : (
            t('No library of this kind is connected. Connect one in the sidebar under Asset libraries.', 'Жодну таку бібліотеку не підключено. Підключіть її в сайдбарі, у блоці «Бібліотеки асетів».')
          )}
          {libs.length > 0 && (
            <span className="icons-search">
              <Icon name="search" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={isIcons ? t('Search: gift, arrow, casino…', 'Пошук: gift, arrow, casino…') : t('Search: lootbox, empty, bonus…', 'Пошук: lootbox, empty, bonus…')} aria-label={t('Search', 'Пошук')} />
            </span>
          )}
        </>
      }
      sections={sections.length || !libs.length ? sections : [{ id: 'none', title: t('Nothing found', 'Нічого не знайдено'), children: <p className="muted">{t('Try another name.', 'Спробуйте іншу назву.')}</p> }]}
    />
  );
}
