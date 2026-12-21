import { useState, type CSSProperties } from 'react';
import { catalog, Scene } from '../figma/Scene';
import { groups } from '../lib/groups';
import { t } from '../lib/i18n';
import './builder.css';

const key = 'wx-product-v1';
function block(id: string) {
  const set = catalog[id][0];
  return { id, node: set.node, variant: set.options[set.initial].id };
}
const base = {
  name: 'Orbit', accent: '#4854cc', radius: 16, font: 'Inter',
  blocks: ['banner', 'button', 'accordion'].map(block),
};
function load(): typeof base {
  try {
    const value = JSON.parse(localStorage.getItem(key) || 'null');
    if (value && Array.isArray(value.blocks) && value.blocks.every((b: ReturnType<typeof block>) =>
      catalog[b.id]?.some(s => s.node === b.node && s.options.some(o => o.id === b.variant)))) return value;
  } catch { /* Storage may be unavailable. */ }
  return base;
}

export function Builder() {
  const [draft, update] = useState(load);
  const [stored, saved] = useState<boolean>();
  const [id, choose] = useState('table');
  const { name, accent, radius, font, blocks } = draft;
  function edit(patch: Partial<typeof base>) {
    const value = { ...draft, ...patch };
    update(value);
    try { localStorage.setItem(key, JSON.stringify(value)); saved(true); }
    catch { saved(false); }
  }
  function move(i: number, j: number) {
    const next = blocks.slice();
    next.splice(j, 0, ...next.splice(i, 1));
    edit({ blocks: next });
  }
  const style = {
    '--font-family-default': font + ', sans-serif', '--font-family-heading': font + ', sans-serif',
    '--btn-accent-bg-default': accent, '--btn-accent-bg-start-default': accent,
    '--btn-accent-bg-end-default': accent, '--tt-link': accent,
    '--draft-accent': accent, '--draft-radius': radius + 'px',
  } as CSSProperties;
  return <>
    <h1>{t('Product builder','Конструктор продукту')}</h1>
    <p role="status">{stored === false ? t('Storage unavailable. Export before leaving.', 'Сховище недоступне. Експортуйте перед виходом.') :
      stored ? t('Saved in this browser', 'Збережено в цьому браузері') : t('Local draft · Use the brand and theme above', 'Локальна чернетка · Виберіть бренд і тему вгорі')}</p>
    <div className="draft">
      <div className="canvas draft-preview" style={style}>
        <header><i/>{name}</header>
        {blocks.map((b,i) => {
          const set = catalog[b.id].find(s => s.node === b.node)!;
          return <section key={i} data-block={b.id}><Scene set={set} item={set.options.find(o => o.id === b.variant)!}/></section>;
        })}
      </div>
      <aside>
        <label>{t('Product name','Назва продукту')}<input value={name} maxLength={48} onChange={e=>edit({name:e.target.value})}/></label>
        <label>{t('Accent','Акцент')} · {accent}<input type="color" value={accent} onChange={e=>edit({accent:e.target.value})}/></label>
        <label>{t('Font','Шрифт')}<select value={font} onChange={e=>edit({font:e.target.value})}>{['Inter','Fira Sans','Open Sans'].map(f=><option key={f}>{f}</option>)}</select></label>
        <label>{t('Block radius','Радіус блоків')} · {radius}px<input type="range" min="0" max="40" value={radius} onChange={e=>edit({radius:+e.target.value})}/></label>
        <h2>{t('Blocks','Блоки')}</h2>
        {blocks.map((b,i)=>{
          const set = catalog[b.id].find(s=>s.node===b.node)!;
          return <fieldset key={i}>
            <legend>{i+1} · {set.title}</legend>
            <select aria-label={t('Variant','Варіант')+' '+(i+1)} value={b.variant} onChange={e=>{
              const variant = e.target.value;
              const node = catalog[b.id].find(s=>s.options.some(o=>o.id===variant))!.node;
              edit({blocks:blocks.map((x,j)=>j===i?{...b,node,variant}:x)});
            }}>{catalog[b.id].map(s=><optgroup key={s.node} label={s.title}>{s.options.map(o=>
              <option key={o.id} value={o.id}>{Object.values(o.props).join(' · ') || s.title}</option>)}</optgroup>)}</select>
            <div>
              <button disabled={!i} onClick={()=>move(i,i-1)} aria-label={t('Up','Вгору')}>↑</button>
              <button disabled={i===blocks.length-1} onClick={()=>move(i,i+1)} aria-label={t('Down','Вниз')}>↓</button>
              <button onClick={()=>edit({blocks:blocks.filter((_,j)=>j!==i)})}>{t('Remove','Прибрати')}</button>
            </div>
          </fieldset>;
        })}
        <select aria-label={t('Component','Компонент')} value={id} onChange={e=>choose(e.target.value)}>{groups.map(g=>
          <optgroup key={g.en} label={t(g.en,g.uk)}>{g.items.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</optgroup>)}</select>
        <button onClick={()=>edit({blocks:[...blocks,block(id)]})}>＋ {t('Add block','Додати блок')}</button>
        <a download="wanda-draft.json" href={'data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify({...draft,brand:document.documentElement.dataset.brand,theme:document.documentElement.dataset.theme},null,2))}>{t('Export JSON','Експорт JSON')} ↓</a>
      </aside>
    </div>
  </>;
}
