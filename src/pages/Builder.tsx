import {readSize} from './Viewport';
import { useState, useEffect } from 'react';
import { type BrandId, type ThemeId } from '../lib/tokens';
import { t } from '../lib/i18n';
import { product, styles, ink, contrast, type Design } from './product';
import { HomePreview } from './HomePreview';
import './builder.css';

const storage='wanda-products-v2';
type Workspace={brand:BrandId;theme:ThemeId;active:number;projects:Design[]};
function restore():Workspace {
  try {
    const saved=JSON.parse(localStorage.getItem(storage)||'null');
    if(saved && Array.isArray(saved.projects) && styles.some(s=>s.brand===saved.brand))return saved;
  } catch { /* Local storage is optional. */ }
  return {brand:'xon',theme:'default',active:-1,projects:[]};
}
const fonts=[...new Set(styles.flatMap(s=>[s.heading,s.font]))];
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
  const [workspace,set]=useState(restore);
  const {active,projects,brand,theme}=workspace;
  const base=product(brand,theme);
  const d=projects[active]??base;
  const primaryText=d.primaryText??ink(d.primary);
  const ratio=contrast(primaryText,d.primary);
  const [status,report]=useState('');
  const [busy,wait]=useState(false);
  function save(value:Workspace){
    set(value);
    try {localStorage.setItem(storage,JSON.stringify(value));report('')}
    catch {report(t('Storage unavailable','Сховище недоступне'))}
  }
  function edit(patch:Partial<Design>){
    const next=projects.slice();
    const id=active<0?next.length:active;
    next[id]={...d,name:active<0?base.name+' '+(id+1):d.name,...patch};
    save({...workspace,projects:next,active:id});
  }
  function changeTheme(theme:ThemeId){
    const next=projects.slice();
    if(active>=0){
      const updated=product(brand,theme);
      for(const key of ['primary','secondary','background','surface'] as const)
        if(d[key]!==base[key])updated[key]=d[key];
      next[active]={...d,theme,primary:updated.primary,secondary:updated.secondary,
        background:updated.background,surface:updated.surface};
    }
    save({...workspace,theme,projects:next});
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
  return <div className={full?'studio studio-full':'studio'}>
    {full ? <button className="demo-toggle" aria-expanded={tools} onClick={()=>toggle(!tools)}>
      {tools?t('Close ×','Закрити ×'):t('Tools','Інструменти')}
    </button> : <div className="studio-head">
      <div><h1>{t('Product builder','Конструктор продукту')}</h1>
      <span>Home · {d.name} {active>=0 && '· '+t('Based on ','На основі ')+base.name}</span></div>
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
          <h2>{t('Products','Продукти')}</h2>
          <div className="styles">{styles.map(s=>
            <button key={s.brand} aria-pressed={s.brand===brand} onClick={()=>save({brand:s.brand,theme:"default",active:-1,projects})}>
              <span style={{background:s.background}}>{[s.primary,s.secondary,s.surface].map((c,i)=><i key={i} style={{background:c}}/>)}</span>
              <b>{s.name}</b><small>{s.brand===brand?"✓":""}</small>
            </button>)}</div>
          {(brand==='mb'||brand==='sc') && <label>{t('Product theme','Тема продукту')}
            <select value={theme} onChange={e=>changeTheme(e.target.value as ThemeId)}>
              <option value="default">{t('Light','Світла')}</option>
              <option value="inverse">{t('Dark','Темна')}</option>
            </select></label>}
          <label>{t('My projects','Мої проєкти')}
            <select value={active} onChange={e=>{
              const id=Number(e.target.value), item=projects[id]??base;
              save({projects,active:id,brand:item.brand,theme:item.theme});
            }}>
              <option value={-1}>{base.name} · {t('Original','Оригінал')}</option>
              {projects.map((item,id)=><option key={id} value={id}>{item.name||'…'} · {product(item.brand).name}</option>)}
            </select>
          </label>
          {active<0 && <div className="studio-line">
            <span>{t('Edits create a local copy','Зміни створять локальну копію')}</span>
            <button onClick={()=>edit({})}>{t('+ New project','+ Новий проєкт')}</button>
          </div>}
        </section>
        <section>
          <div className="studio-line"><h2>{t('Brand','Бренд')}</h2>
          <button disabled={active<0} onClick={()=>edit({...base,name:d.name})}>{t('Reset style','Скинути стиль')}</button></div>
          <label>{t('Product name','Назва продукту')}<input maxLength={14} value={d.name} placeholder={base.name} onChange={e=>edit({name:e.target.value})}/></label>
          <div className="pairs">
            <Swatch label="Primary" value={d.primary} change={primary=>edit({primary})}/>
            <div className="primary-ink">
              <Swatch label={t('Button text','Текст кнопки')} value={primaryText} change={primaryText=>edit({primaryText})}/>
              <div className="studio-line">
                <span role="status">{ratio<4.5?t('Low contrast','Низький контраст'):t('Contrast','Контраст')} {ratio.toFixed(2)}:1</span>
                <button aria-pressed={!d.primaryText} disabled={!d.primaryText} onClick={()=>edit({primaryText:undefined})}>
                  {!d.primaryText && '✓ '}{t('Auto','Авто')}
                </button>
              </div>
            </div>
            {(['secondary','background','surface'] as const).map((k,i)=>
            <Swatch key={k} label={['Secondary',t('Background','Фон'),t('Surface','Поверхня')][i]} value={d[k]} change={v=>edit({[k]:v})}/>)}</div>
        </section>
        <section>
          <h2>{t('Typography & shape','Шрифти й форма')}</h2>
          <div className="pairs">{(['heading','font'] as const).map((k,i)=>
            <label key={k}>{i?t('Body','Текст'):t('Headings','Заголовки')}<select value={d[k]} onChange={e=>edit({[k]:e.target.value})}>{fonts.map(f=><option key={f}>{f}</option>)}</select></label>)}</div>
          {(['radius','pill'] as const).map((k,i)=><label key={k}>
            <span className="studio-line">{i?t('Button radius','Радіус кнопок'):t('Card radius','Радіус карток')}<b>{d[k]>32?t('Full','Максимум'):d[k]+' px'}</b></span>
            <input type="range" min="0" max={base[k]>32?33:32} value={Math.min(33,d[k])} onChange={e=>edit({[k]:Number(e.target.value)===33?base[k]:Number(e.target.value)})}/>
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
