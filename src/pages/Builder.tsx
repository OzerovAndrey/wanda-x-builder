import {readSize} from './Viewport';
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
    const preset=styles.find(s=>s.brand===d?.brand);
    if(preset){
      // Upgrade only unchanged settings from the previous palettes.
      const legacy={
        mb:{primary:'#215dda',secondary:'#7044cb',pill:10,gradient:false,shadow:false},
        sc:{primary:'#ff4800',secondary:'#2669e8',pill:24,gradient:true,shadow:true},
        bb:{primary:'#b32870',secondary:'#7643e8',pill:30,gradient:true,shadow:true},
        xon:null
      }[preset.brand];
      if(legacy && Object.entries(legacy).every(([k,v])=>d[k]===v))
        return {...d,primary:preset.primary,secondary:preset.secondary,pill:preset.pill,gradient:true,shadow:true};
      return {...initial,...d};
    }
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
export function Builder({full=false}:{full?:boolean}){
  const [size,change]=useState(readSize);
  const query='?w='+size.w+'&h='+size.h;
  const [dock,setDock]=useState<HTMLDivElement|null>(null);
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
  return <div className={full?'studio studio-full':'studio'}>
    {full ? <button className="demo-toggle" aria-expanded={tools} onClick={()=>toggle(!tools)}>
      {tools?t('Close ×','Закрити ×'):t('Tools','Інструменти')}
    </button> : <div className="studio-head">
      <div><h1>{t('Product builder','Конструктор продукту')}</h1>
      <span>Home · LogIn · {active?.title||t('Custom','Власний стиль')}</span></div>
      <a href={query+'#demo'} target="_blank" rel="noopener">Live Demo ↗</a>
      <button disabled={busy} onClick={download}>↓ {busy?'…':t('Export JSON','Експорт JSON')}</button>
    </div>}
    <div className="studio-grid">
      <HomePreview d={d} dock={dock} size={size} change={change} full={full}/>
      <div className="studio-tools" hidden={!tools}>
        {full && <section>
          <div className="studio-line">
            <a href={query+'#builder'}>← Builder</a>
            <button disabled={busy} onClick={download}>↓ {busy?'…':t('Export JSON','Експорт JSON')}</button>
          </div>
          <div ref={setDock}/>
        </section>}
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
