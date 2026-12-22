import { useState, useEffect } from 'react';
import { BRANDS } from '../lib/tokens';
import { t } from '../lib/i18n';
import { styles, type Design } from './product';
import { HomePreview } from './HomePreview';
import './builder.css';

const storage='wanda-home-v1';
const initial={...styles[2],name:'Xon'};
function restore():Design {
  try {
    const d=JSON.parse(localStorage.getItem(storage)||'null');
    if(d && styles.some(s=>s.brand===d.brand)) return {...initial,...d};
  } catch { /* Local storage is optional. */ }
  return initial;
}
const fonts=['Inter','Fira Sans','Open Sans'];
function Swatch({label,value,change}:{label:string;value:string;change:(v:string)=>void}){
  const [hex,set]=useState(value);
  useEffect(()=>set(value),[value]);
  return <div className="seed">
    <input type="color" aria-label={label} value={value} onChange={e=>change(e.target.value)}/>
    <label>{label}<input aria-label={label+' HEX'} value={hex} maxLength={7} spellCheck={false}
      onChange={e=>{const v=e.target.value;set(v);if(/^#?[a-f0-9]{6}$/i.test(v))change('#'+v.replace('#',''))}}
      onBlur={()=>set(value)}/></label>
  </div>;
}
export function Builder({full=false,desktop=false}:{full?:boolean;desktop?:boolean}){
  const [wide,setWide]=useState(()=>full?desktop:new URLSearchParams(location.search).get('view')==='desktop');
  const [tools,toggle]=useState(!full);
  useEffect(()=>{
    function sync(e:StorageEvent){if(e.key===storage)set(restore())}
    window.addEventListener('storage',sync);
    return ()=>window.removeEventListener('storage',sync);
  },[]);
  const [d,set]=useState(restore);
  const [status,report]=useState('');
  const [busy,wait]=useState(false);
  function edit(patch:Partial<Design>){
    const value={...d,...patch};
    set(value);
    try {localStorage.setItem(storage,JSON.stringify(value));report('')}
    catch {report(t('Storage unavailable','Сховище недоступне'))}
  }
  async function download(){
    wait(true);
    try{
      const {makeProduct}=await import('./exportProduct');
      const data=await makeProduct(d);
      const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
      const link=document.createElement('a');
      link.href=url;
      link.download=data.$metadata.tokenSetOrder[0].split('/')[0]+'.json';
      link.click();
      setTimeout(()=>URL.revokeObjectURL(url),30000);
      report(t('JSON ready · 7 token sets','JSON готовий · 7 наборів токенів'));
    }catch{report(t('Export failed. Try again.','Помилка експорту. Спробуйте ще раз.'))}
    finally{wait(false)}
  }
  const active=styles.find(s=>Object.keys(s).every(k=>s[k as keyof typeof s]===d[k as keyof Design]));
  const device=full?desktop:wide;
  const target=device?'desktop':'mobile';
  const back='?view='+target+'#builder';
  return <div className={full?'studio studio-full':'studio'}>
    <div className="studio-head">
      {full ? <a href={back}>← Builder</a> : <div><h1>{t('Product builder','Конструктор продукту')}</h1>
      <span>Home · LogIn · {active?.title||t('Custom','Власний стиль')}</span></div>}
      <div className="seg">{['mobile','desktop'].map((v,i)=>
        <button key={v} className={target===v?'is-on':''} aria-pressed={target===v} onClick={()=>{
          if(full)location.hash='home-'+v;
          else setWide(Boolean(i));
        }}>{i?t('Desktop','Десктоп'):t('Mobile','Мобільний')}</button>)}</div>
      {full ? <button aria-expanded={tools} onClick={()=>toggle(!tools)}>100% · {t('Tools','Інструменти')}</button>
      : <a href={'#home-'+target} target="_blank" rel="noopener">Live preview ↗</a>}
      <button disabled={busy} onClick={download}>↓ {busy?'…':t('Export JSON','Експорт JSON')}</button>
    </div>
    <div className="studio-grid">
      <HomePreview d={d} desktop={device} full={full} key={target}/>
      <div className="studio-tools" hidden={!tools}>
        <section>
          <h2>{t('Choose a style','Виберіть стиль')}</h2>
          <div className="styles">{styles.map(s=>
            <button key={s.title} aria-pressed={s===active} onClick={()=>edit(s)}>
              <span style={{background:s.background}}>{[s.primary,s.secondary,s.surface].map((c,i)=><i key={i} style={{background:c}}/>)}</span>
              <b>{s.title}</b><small>{BRANDS.find(b=>b.id===s.brand)?.name}</small>
            </button>)}</div>
        </section>
        <section>
          <div className="studio-line"><h2>{t('Brand','Бренд')}</h2>
          <button onClick={()=>edit(styles.find(s=>s.brand===d.brand)!)}>{t('Reset style','Скинути стиль')}</button></div>
          <label>{t('Product name','Назва продукту')}<input maxLength={14} value={d.name} placeholder="Orbit" onChange={e=>edit({name:e.target.value})}/></label>
          <div className="pairs">{(['primary','secondary','background','surface'] as const).map((k,i)=>
            <Swatch key={k} label={['Primary','Secondary',t('Background','Фон'),t('Surface','Поверхня')][i]} value={d[k]} change={v=>edit({[k]:v})}/>)}</div>
        </section>
        <section>
          <h2>{t('Typography & shape','Шрифти й форма')}</h2>
          <div className="pairs">{(['heading','font'] as const).map((k,i)=>
            <label key={k}>{i?t('Body','Текст'):t('Headings','Заголовки')}<select value={d[k]} onChange={e=>edit({[k]:e.target.value})}>{fonts.map(f=><option key={f}>{f}</option>)}</select></label>)}</div>
          {(['radius','pill'] as const).map((k,i)=><label key={k}>
            <span className="studio-line">{i?t('Button radius','Радіус кнопок'):t('Card radius','Радіус карток')}<b>{d[k]} px</b></span>
            <input type="range" min="0" max="32" value={d[k]} onChange={e=>edit({[k]:Number(e.target.value)})}/>
          </label>)}
          <div className="effects">{(['gradient','shadow','border'] as const).map((k,i)=>
            <label key={k}><input type="checkbox" checked={d[k]} onChange={e=>edit({[k]:e.target.checked})}/>{[t('Gradients','Градієнти'),t('Shadows','Тіні'),t('Borders','Контури')][i]}</label>)}</div>
        </section>
        <section>
          <h2>Tokens Studio</h2>
          {t('Import into an empty project. Select your product and its Default or Inverse theme. Your draft is stored locally.','Імпортуйте в порожній проєкт. Виберіть свій продукт та його тему Default або Inverse. Чернетка зберігається локально.')}
          <div role="status">{status}</div>
        </section>
      </div>
    </div>
  </div>
}
