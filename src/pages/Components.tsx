import { useState } from 'react';
import { index, playgrounds } from '../lib/playgrounds';
import { t } from '../lib/i18n';
import { DocPage } from './DocPage';

import { groups } from '../lib/groups';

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

type Entry = typeof groups[number]['items'][number];

let lastQuery = '';

export function Components() {
  const [query, setQuery] = useState(lastQuery);
  const term = query.trim().toLowerCase();
  const sections = groups.map(({en, uk, items: all}) => {
    const items = all
      .filter(x => [en, uk, x.name, hints[x.id], x.summary].join(' ').toLowerCase().includes(term));
    return {
      id: all[0].id, title: t(en, uk) + ' · ' + items.length,
      count: items.length,
      children: <div className="catalog-grid">{items.map(x => {
        const content = <><strong>{x.name}</strong><span>{t(hints[x.id], x.summary)}</span>
          <b>{playgrounds.has(x.id) ? t('Playground →','Пісочниця →') : t('Properties →','Властивості →')}</b></>;
        return <a key={x.id} className={playgrounds.has(x.id) ? 'live' : ''} href={'#'+x.id}>{content}</a>;
      })}</div>,
    };
  }).filter(s => s.count);
  return <>
    <DocPage title={t('Components Overview','Огляд компонентів')} intro={<>
      {t('Explore components by purpose. Choose Playground to try a component.', 'Переглядайте компоненти за призначенням. Щоб спробувати компонент, відкрийте пісочницю.')}
      <span className="catalog-search">
        <input type="search" aria-label={t('Search components','Пошук компонентів')} placeholder={t('Search by name or purpose','Пошук за назвою чи призначенням')} value={query} onChange={e => setQuery(lastQuery = e.target.value)} />
        <span role="status">{sections.reduce((n,s) => n+s.count,0)} / {index.length}</span>
      </span>
      {!sections.length && t('No matches. Try another word.', 'Збігів немає. Спробуйте інше слово.')}
    </>} sections={sections}/>
  </>;
}

export function Reference({entry}: {entry: Entry}) {
  const group = groups.find(g => g.items.includes(entry))!;
  return <>
    <a href="#components" className="crumbs">{t('Components','Компоненти')} · {t(group.en,group.uk)}</a>
    <DocPage title={entry.name} intro={t(hints[entry.id],entry.summary)}
      sections={entry.sets.length ? entry.sets.map((set,i) => ({
        id: entry.id+'-'+i,
        title: set.title === entry.name ? t('Properties','Властивості') : set.title,
        children: <>
          <PropertyTable rows={set.rows}/>
          {set.node && <a className="figma-source" href={'https://www.figma.com/design/3MbdWPLOGBjBj92Y3EnPYN/WandaX?node-id='+set.node.replace(':','-')} target="_blank" rel="noreferrer">{t('Open in Figma','Відкрити у Figma')} ↗</a>}
        </>,
      })) : [{
        id:'properties', title:t('Properties','Властивості'),
        children:<p>{t('Single variant without configurable properties.', 'Один варіант без додаткових властивостей.')}</p>,
      }]}/>
  </>;
}

function PropertyTable({rows}: {rows: string[][]}) {
  const [values, setValues] = useState<Record<number, string>>({});
  const changed = rows.some((row,i) => (values[i] ?? row[3]) !== row[3]);
  return <>
    <div className="catalog-table"><table className="ttable">
      <thead><tr>{[t('Property','Властивість'),t('Values','Значення'),t('Default','Типово'),t('Selection','Вибір')].map(h => <th key={h}>{h}</th>)}</tr></thead>
      <tbody>{rows.map(([name,type,options,initial],i) => {
        const value = values[i] ?? initial;
        const update = (next: string) => setValues(old => ({...old, [i]:next}));
        const choices = options.split(' · ');
        return <tr key={i}>
          <td><strong>{name}</strong><br/>{type}</td><td>{options || '—'}</td><td>{initial || '—'}</td>
          <td>{type === 'boolean' ?
            <label className="tgl"><input aria-label={name} type="checkbox" role="switch" checked={value.toLowerCase()==='true'} onChange={e=>update(String(e.target.checked))}/></label>
            : type === 'variant' && choices.length > 1 ?
              <select aria-label={name} value={value} onChange={e=>update(e.target.value)}>
                {!choices.includes(initial) && <option value={initial}>{initial || '—'}</option>}
                {choices.map((choice,j)=><option key={j}>{choice}</option>)}
              </select>
            : type === 'text' ? <input aria-label={name} value={value} onChange={e=>update(e.target.value)}/>
            : initial || '—'}</td>
        </tr>;
      })}</tbody>
    </table></div>
    {changed && <button className="info-btn" onClick={()=>setValues({})}>{t('Reset selection','Скинути вибір')}</button>}
  </>;
}
