import {createPortal} from 'react-dom';
import {Dimensions,Rulers,type Size} from './Viewport';
import { memo, useEffect, useRef, useState, type CSSProperties } from 'react';
import { getToken, homeArtwork, setToken } from '../libraries/figma';
import { t } from '../lib/i18n';
import { ink, mix, paint, type Design } from './product';
import mobile from '../figma/home-mobile.json';
import desktopHome from '../figma/home-desktop.json';
import '../figma/home-mobile.css';
import '../figma/home-desktop.css';

type Layer = [number,string,(string|Layer)[]];
const cache = new Map<string,string>();
const pending = new Map<string,Set<(url:string)=>void>>();
let timer=0, fetching=false;
async function flush(){
  if(fetching || !pending.size || !getToken())return;
  fetching=true;
  const ids=[...pending.keys()].slice(0,42);
  try{
    const urls=await homeArtwork(ids);
    for(const id of ids){
      const url=urls[id];
      if(url)cache.set(id,url);
      pending.get(id)?.forEach(f=>f(url||''));
      pending.delete(id);
    }
  }catch{
    pending.forEach(list=>list.forEach(f=>f('')));
    pending.clear();
  }finally{fetching=false; if(pending.size)timer=window.setTimeout(flush,150)}
}
function Artwork({id,css}:{id:string;css:string}){
  const [url,set]=useState(cache.get(id));
  const el=useRef<HTMLSpanElement>(null);
  useEffect(()=>{
    if(url!==undefined || !el.current || !getToken())return;
    const obs=new IntersectionObserver(entries=>{
      if(!entries.some(x=>x.isIntersecting))return;
      obs.disconnect();
      const hit=cache.get(id);
      if(hit)return set(hit);
      if(!pending.has(id))pending.set(id,new Set());
      pending.get(id)!.add(set);
      clearTimeout(timer);
      timer=window.setTimeout(flush,60);
    },{rootMargin:'350px'});
    obs.observe(el.current);
    return ()=>{obs.disconnect();pending.get(id)?.delete(set);if(!pending.get(id)?.size)pending.delete(id)};
  },[id,url]);
  return url?<img className={css} alt="" src={url} onError={()=>{cache.delete(id);set('')}}/>:
    <span ref={el} className={css+' wx-art-slot'} data-failed={url===''||undefined}/>;
}

function Instance({layer}:{layer:Layer}){
  const [style,name,children]=layer;
  const css='wh'+style;
  if(name.startsWith('@'))return <Artwork css={css} id={name.slice(1)}/>;
  return <div className={css} data-part={name||undefined}>
    {children.map((child,i)=>typeof child==='string'?child:<Instance key={i} layer={child}/>)}
  </div>;
}
const Home=memo(function Home({desktop}:{desktop:boolean}){
  return <Instance layer={(desktop?desktopHome:mobile) as Layer}/>;
});
function theme(d:Design){
  const p=paint(d,d.primary);
  const vars:Record<string,string>={'--font-family-heading':d.heading+', sans-serif','--font-family-default':d.font+', sans-serif'};
  const apply=(names:string,value:string)=>names.split(' ').forEach(k=>vars['--home-'+k]=value);
  vars['--draft-name']=JSON.stringify(d.name);
  apply('layout-bg',d.background);
  apply('header-bg sidebar-bg footer-bg tabbar-fill bg-neutral-100 accordion-bg navigation-item-bg-default',d.surface);
  apply('tt-primary text-default-heading',ink(d.background));
  apply('tt-secondary text-default-secondary',mix(ink(d.background),d.background,.3));
  apply('footer-color-primary link-neutral-default accordion-title navigation-item-color-default tabbar-text-default tabs-item-color-default',ink(d.surface));
  apply('footer-color-secondary',mix(ink(d.surface),d.surface,.3));
  apply('btn-accent-bg-start-default core-brand10-300',p.start);
  apply('btn-accent-bg-end-default core-brand10-600',p.end);
  apply('btn-accent-br-default',p.line);
  apply('btn-accent-color-default',p.text);
  apply('tt-accent1 core-brand10-500 text-brand-primary navigator-item-bg-active',d.primary);
  apply('text-brand-secondary core-brand30-400 tabs-item-color-selected',d.secondary);
  apply('btn-secondary-bg-default tabs-item-navigation-bg-selected',mix(d.surface,d.secondary,.23));
  apply('btn-secondary-color-default',ink(mix(d.surface,d.secondary,.23)));
  apply('cstm-card-bg-gradientaccent-start',paint(d,d.secondary).start);
  apply('cstm-card-bg-gradientaccent-end',paint(d,d.secondary).end);
  apply('thumb-borderradius card-borderradius borderradius-lg lotterytournament-general-borderradius',d.radius+'px');
  apply('btn-borderradius-md btn-borderradius-sm btn-borderradius-lg',d.pill+'px');
  vars['--product-shadow']='0 4px 12px '+p.shade;
  return vars as CSSProperties;
}
export function HomePreview({d,size,change,full,dock}:{dock:HTMLDivElement|null;d:Design;size:Size;change:(s:Size)=>void;full:boolean}){
  const stage=useRef<HTMLDivElement>(null);
  const [room,resize]=useState({w:0,h:0});
  const width=full?room.w:size.w||room.w;
  const fitWidth=full||!room.w?1:Math.min(1,room.w/width);
  const height=full?room.h:size.h||Math.floor(room.h/fitWidth);
  const desktop=width>=1024;
  const scale=full||!room.w?1:Math.min(fitWidth,room.h/height);
  const [revision,retry]=useState(0);

  const [connect,open]=useState(false);
  const linked=!!getToken();
  useEffect(()=>{
    const target=stage.current!;
    const obs=new ResizeObserver(()=>{
      const inset=full?0:40;
      resize({w:Math.max(1,target.clientWidth-inset),h:Math.max(1,target.clientHeight-inset)});
    });
    obs.observe(target);
    const refresh=()=>{if(linked!==!!getToken())retry(i=>i+1)};
    window.addEventListener('focus',refresh);
    window.addEventListener('storage',refresh);
    return ()=>{obs.disconnect();window.removeEventListener('focus',refresh);window.removeEventListener('storage',refresh)};
  },[full,linked]);
  const info=<div className="home-info">
      <span>{width} × {height} px · {Math.round(scale*100)}%</span>
      <span className="home-error">{t('Some artwork is unavailable','Частина графіки недоступна')}</span>
      {linked && <button onClick={()=>{cache.clear();retry(i=>i+1)}}>{t('Retry','Повторити')}</button>}
      <button onClick={()=>open(!connect)}>{linked?'Figma':t('Connect Figma for artwork','Підключити графіку Figma')}</button>
    </div>;
  return <div className="home-stage">
    {!full && <Dimensions size={size} actual={{w:width,h:height}} change={change}/>}
    <div className="home-viewport" ref={stage}>
      {!!room.w && <div className="sized-preview" style={{width:width*scale,height:height*scale}}>
        {!full && <Rulers w={width} h={height} scale={scale} change={change}/>}
        <div className="home-frame" style={{zoom:scale,width,height}}>
        <div key={revision} className={'wx-home wx-home-'+(desktop?'desktop':'mobile')} data-border={d.border} data-shadow={d.shadow} data-brand={d.brand} data-theme="default" style={theme(d)}>
          <Home desktop={desktop}/>
        </div>
        </div>
      </div>}
    </div>
    {full ? dock && createPortal(info,dock) : info}
    {connect && <form className="home-connect lib-form" onSubmit={e=>{
      e.preventDefault();
      const input=e.currentTarget.querySelector('input')!;
      if(!input.value.trim())return;
      setToken(input.value);
      input.value='';
      cache.clear();open(false);retry(i=>i+1);
    }}>
      <strong>{t('How to load images from Figma','Як підключити зображення з Figma')}</strong>
      <ol>
        <li>{t('Sign in to ','Увійдіть у ')}<a href="https://www.figma.com/files" target="_blank" rel="noopener noreferrer">Figma</a>{t(' with an account that can open WandaX. From the top-left account menu, choose ',' з акаунта, що має доступ до WandaX. У меню акаунта вгорі ліворуч виберіть ')}<b>Settings → Security</b>.</li>
        <li>{t('Under ','У розділі ')}<b>Personal access tokens</b>{t(' select ',' натисніть ')}<b>Generate new token</b>.</li>
        <li>{t('Name it WandaX, set an expiry and enable only ','Вкажіть назву WandaX, виберіть термін дії та надайте лише дозвіл ')}<code>file_content:read</code>.</li>
        <li>{t('Click ','Натисніть ')}<b>Generate token</b>{t(', copy the token immediately and paste it below. Select Save and connect to load the images.',', одразу скопіюйте токен і вставте його нижче. Натисніть «Зберегти й підключити», щоб завантажити зображення.')}</li>
      </ol>
      <a href="https://developers.figma.com/docs/rest-api/personal-access-tokens/" target="_blank" rel="noopener noreferrer">{t('Figma guide ↗','Інструкція Figma ↗')}</a>
      <label>{t('Personal access token','Особистий токен доступу')}
      <input type="password" autoComplete="off" placeholder="figd_…" required/></label>
      <small>{t('Saved in this browser for Builder and Libraries. Use a trusted device and keep your token private.','Токен зберігається в цьому браузері для білдера й бібліотек. Використовуйте довірений пристрій і нікому не передавайте токен.')}</small>
      <button className="lib-form__btn">{t('Save and connect','Зберегти й підключити')}</button>
      <button type="button" className="lib-form__btn" onClick={()=>open(false)}>{t('Cancel','Скасувати')}</button>
      {linked && <button type="button" className="lib-form__btn" onClick={()=>{setToken('');cache.clear();open(false);retry(i=>i+1)}}>{t('Disconnect','Відʼєднати')}</button>}
    </form>}
  </div>
}
