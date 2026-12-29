import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Thumbnail } from './Thumbnail';
import { index } from '../lib/playgrounds';
import { t } from '../lib/i18n';
import { DocPage } from './DocPage';
import { searchVariants } from '../lib/variantSearch';
import type { BrandId, ThemeId } from '../lib/tokens';

import { groups } from '../lib/groups';

export const hints: Record<string,string> = {
  button:'Trigger an action', link:'Open a destination', dropdown:'Show a menu next to a control',
  input:'Enter a single line or longer text', checkbox:'Select one or more options', radio:'Choose one option',
  switch:'Turn a setting on or off', chip:'Filter or remove a selection', segmented:'Switch between related views',
  datepicker:'Choose a date or range', menu:'Browse nested menu items', navigation:'Scroll through categories',
  navigator:'Move between carousel slides', tabs:'Switch content panels', tabbar:'Navigate on mobile',
  sidebar:'Browse sections in a side panel', scrollbar:'Scroll within a container',
  accordion:'Expand and collapse content', badge:'Show a count, dot or label', image:'Display a single or layered image',
  list:'Present a numbered or bulleted list', table:'Table cells, backgrounds and indices', thumb:'Show a game or provider',
  cards:'Explore product card layouts', slider:'Cycle through slides', banner:'Feature promotions', timer:'Show a countdown or date',
  empty:'Explain why there is no content', modal:'Focus on a task in a dialog', notification:'Show an alert or update',
  progress:'Track completion', spinner:'Indicate loading', status:'Label a current state', tooltip:'Explain a control',
  layout:'Arrange a responsive page', header:'Show navigation and account controls', footer:'Group links and payment options',
  section:'Combine a heading and content', heading:'Title a section with optional actions', divider:'Separate groups of content',
  account:'Open the account panel', 'balance-details':'Break down available funds', 'quick-pay':'Deposit with a saved card',
};



const TokenSetsBrowser = lazy(() => import('./TokenRelations').then(({ TokenSetsBrowser }) => ({ default: TokenSetsBrowser })));
let lastQuery = '';

export function Components({ brand, theme, setBrand, setTheme, openTokens }: {
  brand: BrandId; theme: ThemeId; setBrand: (brand: BrandId) => void; setTheme: (theme: ThemeId) => void; openTokens: boolean;
}) {
  const [query, setQuery] = useState(lastQuery);
  const term = query.trim().toLowerCase();
  const matchedVariants = useMemo(() => new Set(searchVariants(term).map(({ component }) => component)), [term]);
  const [showTokens, setShowTokens] = useState(openTokens);
  useEffect(() => {
    if (!openTokens) return;
    setShowTokens(true);
    const frame = requestAnimationFrame(() => document.getElementById('sec-token-sets')?.scrollIntoView({ block: 'start' }));
    return () => cancelAnimationFrame(frame);
  }, [openTokens]);
  const sections = groups.map(({en, uk, items: all}) => {
    if (!all.length) return { id: en, title: t(en, uk), count: 0, children: null };
    const items = all
      .filter(x => [en, uk, x.id, x.name, hints[x.id], x.summary].join(' ').toLowerCase().includes(term) || matchedVariants.has(x.id));
    return {
      id: all[0].id, title: t(en, uk),
      count: items.length,
      children: <div className="catalog-grid">{items.map(x =>
        <article key={x.id}>
          <a href={`#${x.id}${matchedVariants.has(x.id) ? `?${new URLSearchParams({ props: term })}` : ''}`} title={t(hints[x.id],x.summary)}>{x.name}</a>
          <div className="thumbnail" inert aria-hidden="true"><Thumbnail entry={x}/></div>
        </article>
      )}</div>,
    };
  }).filter(s => s.count);
  return <>
    <DocPage title={t('Components Overview','Огляд компонентів')} intro={<>
      {t('Explore components by purpose. Select a preview to explore its properties.', 'Переглядайте компоненти за призначенням. Виберіть мініатюру, щоб переглянути властивості.')}
      <span className="catalog-search">
        <input type="search" aria-label={t('Search components','Пошук компонентів')} placeholder={t('Search by name or properties, e.g. btn accent','Пошук за назвою чи властивостями, напр. btn accent')} value={query} onChange={e => setQuery(lastQuery = e.target.value)} />
        {term && <span role="status">{sections.reduce((n,s) => n+s.count,0)} / {index.length}</span>}
      </span>
      {!sections.length && t('No matches. Try another word.', 'Збігів немає. Спробуйте інше слово.')}
    </>} sections={[...sections, {
      id: 'token-sets', title: t('Token sets', 'Набори токенів'), children: <details className="tr-panel tr-guide" open={showTokens}
        onToggle={(event) => setShowTokens(event.currentTarget.open)}>
        <summary>{t('Browse Core, Map, Custom and theme sets', 'Переглянути Core, Map, Custom і набори тем')}</summary>
        {showTokens && <Suspense fallback={<p>{t('Loading tokens…', 'Завантаження токенів…')}</p>}>
          <TokenSetsBrowser brand={brand} theme={theme} setBrand={setBrand} setTheme={setTheme} />
        </Suspense>}
      </details>,
    }]}/>
  </>;
}
