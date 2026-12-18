import { useRef, useState } from 'react';
import index from '../generated/components.json';
import { t } from '../lib/i18n';
import { DocPage } from './DocPage';

const groups = [
  ['Actions', 'Дії', 'button link dropdown'],
  ['Data entry', 'Введення даних', 'input checkbox radio switch chip segmented datepicker'],
  ['Navigation', 'Навігація', 'menu navigation navigator tabs tabbar sidebar scrollbar'],
  ['Data display', 'Відображення даних', 'accordion badge image list table thumb cards slider-and-banner timer'],
  ['Feedback', 'Зворотний зв’язок', 'empty modal notification progress spinner status tooltip'],
  ['Layout', 'Структура сторінки', 'layout header footer section heading divider'],
  ['Account & payments', 'Акаунт і платежі', 'account balance-details quick-pay'],
];

const hints: Record<string,string> = {
  button:'Trigger an action', link:'Open a destination', dropdown:'Show a menu next to a control',
  input:'Enter a single line or longer text', checkbox:'Select one or more options', radio:'Choose one option',
  switch:'Turn a setting on or off', chip:'Filter or remove a selection', segmented:'Switch between related views',
  datepicker:'Choose a date or range', menu:'Browse nested menu items', navigation:'Scroll through categories',
  navigator:'Move between carousel slides', tabs:'Switch content panels', tabbar:'Navigate on mobile',
  sidebar:'Browse sections in a side panel', scrollbar:'Scroll within a container',
  accordion:'Expand and collapse content', badge:'Show a count, dot or label', image:'Display a single or layered image',
  list:'Present a numbered or bulleted list', table:'Compare rows, rankings or history', thumb:'Show a game or provider',
  cards:'Explore product card layouts', 'slider-and-banner':'Feature promotions', timer:'Show a countdown or date',
  empty:'Explain why there is no content', modal:'Focus on a task in a dialog', notification:'Show an alert or update',
  progress:'Track completion', spinner:'Indicate loading', status:'Label a current state', tooltip:'Explain a control',
  layout:'Arrange a responsive page', header:'Show navigation and account controls', footer:'Group links and payment options',
  section:'Combine a heading and content', heading:'Title a section with optional actions', divider:'Separate groups of content',
  account:'Open the account panel', 'balance-details':'Break down available funds', 'quick-pay':'Deposit with a saved card',
};

const entries = new Map(index.map(entry => [entry.id, entry]));
const playgrounds = new Set(['button', 'divider']);

type Entry = typeof index[number];

let lastQuery = '';

export function Components() {
  const [query, setQuery] = useState(lastQuery);
  const [selected, select] = useState<Entry>();
  const dialog = useRef<HTMLDialogElement>(null);
  const term = query.trim().toLowerCase();
  const sections = groups.map(([en, uk, ids]) => {
    const items = ids.split(' ').map(id => entries.get(id)!)
      .filter(x => [en, uk, x.name, hints[x.id], x.summary].join(' ').toLowerCase().includes(term));
    return {
      id: ids.split(' ')[0], title: t(en, uk) + ' · ' + items.length,
      count: items.length,
      children: <div className="catalog-grid">{items.map(x => {
        const content = <><strong>{x.name}</strong><span>{t(hints[x.id], x.summary)}</span>
          <b>{playgrounds.has(x.id) ? t('Playground →','Пісочниця →') : t('Properties →','Властивості →')}</b></>;
        return playgrounds.has(x.id)
          ? <a key={x.id} href={'#'+x.id}>{content}</a>
          : <button key={x.id} onClick={() => { select(x); dialog.current?.showModal(); }}>{content}</button>;
      })}</div>,
    };
  }).filter(s => s.count);
  return <>
    <DocPage title={t('All components','Усі компоненти')} intro={<>
      {t('Explore components by purpose. Try Button and Divider live.', 'Переглядайте компоненти за призначенням. Спробуйте Button і Divider в дії.')}
      <span className="catalog-search">
        <input type="search" aria-label={t('Search components','Пошук компонентів')} placeholder={t('Search by name or purpose','Пошук за назвою чи призначенням')} value={query} onChange={e => setQuery(lastQuery = e.target.value)} />
        <span role="status">{sections.reduce((n,s) => n+s.count,0)} / {index.length}</span>
      </span>
      {!sections.length && t('No matches. Try another word.', 'Збігів немає. Спробуйте інше слово.')}
    </>} sections={sections}/>
    <dialog className="catalog-dialog" ref={dialog} aria-labelledby="entry-name">
      <div className="drawer__head">
        <h2 id="entry-name">{selected?.name}</h2>
        <button className="tool-btn" aria-label={t('Close','Закрити')} onClick={() => dialog.current?.close()}>✕</button>
      </div>
      {selected && <div className="drawer__body" key={selected.id}>
        <p>{t(hints[selected.id], selected.summary)}</p>
        {selected.sets.length === 0 && <p>{t('Single variant without configurable properties.', 'Один варіант без додаткових властивостей.')}</p>}
        {selected.sets.map((set,i) => <section key={i}>
          <h3>{set.title}</h3>
          <div className="catalog-table"><table className="ttable">
            <thead><tr>{[t('Property','Властивість'),t('Type','Тип'),t('Values','Значення'),t('Default','Типово')].map(h => <th key={h}>{h}</th>)}</tr></thead>
            <tbody>{set.rows.map((row,j) => <tr key={j}>{row.map((v,k) => <td key={k}>{v || '—'}</td>)}</tr>)}</tbody>
          </table></div>
          {set.node && <a href={'https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id='+set.node.replace(':','-')} target="_blank" rel="noreferrer">{t('Open in Figma','Відкрити у Figma')} ↗</a>}
        </section>)}
      </div>}
    </dialog>
  </>;
}
