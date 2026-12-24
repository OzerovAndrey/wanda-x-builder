import { Icon } from '../icons';
import {Button,type ButtonProps} from '../components/Button/Button';
import {Divider} from '../components/Divider/Divider';
import {Progress} from '../components/Progress/Progress';
import bindings from '../figma/home-bindings.json';
import {createPortal} from 'react-dom';
import {Dimensions,Rulers,type Size} from './Viewport';
import { createContext, useContext, memo, useEffect, useRef, useState, type CSSProperties } from 'react';
import { FigmaError, getToken, homeArtwork, setToken } from '../libraries/figma';
import { t } from '../lib/i18n';
import sidebar from '../figma/sidebar-icons.json';
import {assets} from '../figma/home-artwork.json';
import homes from '../figma/product-homes.json';
import { ink, mix, paint, product, type Design } from './product';
import '../figma/product-homes.css';

type Layer = [number,string,(string|Layer)[],number];
const LoadAll=createContext(false);
const Region=createContext<{brand:Design['brand'];style:CSSProperties}|null>(null);
const files=import.meta.glob<string>('../home-art/*.png',{eager:true,query:'?url&no-inline',import:'default'});
const bundled=new Map(Object.entries(files).map(([path,url])=>[
  path.split('/').pop()!.slice(0,-4).replace(/^(icons_)?/,prefix=>prefix?'icons/':'home/').replaceAll('_',':').replaceAll('-', ';'), url
]));
let failure='';
const cache = new Map<string,string>();
const pending = new Map<string,Set<(url:string)=>void>>();
let timer=0, fetching=false;
async function flush(){
  if(fetching || !pending.size || !getToken())return;
  const token=getToken();
  fetching=true;
  const keys=[...pending.keys()];
  const prefix=keys[0].split('/')[0]+'/';
  const ids=keys.filter(k=>k.startsWith(prefix)).slice(0,42);
  try{
    const urls=await homeArtwork(ids.map(k=>k.slice(prefix.length)),prefix.slice(0,-1));
    if(token!==getToken())return;
    for(const id of ids){
      const url=urls[id.slice(prefix.length)];
      if(url)cache.set(id,url);
      pending.get(id)?.forEach(f=>f(url||''));
      pending.delete(id);
    }
  }catch(error){
    if(token!==getToken())return;
    failure=error instanceof FigmaError ? error.message : 'Figma';
    for(const id of ids){pending.get(id)?.forEach(f=>f(''));pending.delete(id)}
  }finally{fetching=false; if(pending.size)timer=window.setTimeout(flush,150)}
}
function Artwork({id:slot,css,source='home'}:{id:string;css:string;source?:'home'|'icons'}){
  const id=source+'/'+slot;
  const eager=useContext(LoadAll);
  const [requested,start]=useState(false);
  const [loaded,ready]=useState(false);
  const [url,set]=useState(bundled.get(id) ?? cache.get(id));
  const el=useRef<HTMLSpanElement>(null);
  useEffect(()=>{
    if(url!==undefined || !el.current || !getToken())return;
    function request(){
      start(true);
      const hit=cache.get(id);
      if(hit)return set(hit);
      if(!pending.has(id))pending.set(id,new Set());
      pending.get(id)!.add(set);
      clearTimeout(timer);
      timer=window.setTimeout(flush,60);
    }
    const obs=new IntersectionObserver(entries=>{
      if(entries.some(x=>x.isIntersecting)){obs.disconnect();request()}
    },{rootMargin:'350px'});
    if(eager)request();else obs.observe(el.current);
    return ()=>{obs.disconnect();pending.get(id)?.delete(set);if(!pending.get(id)?.size)pending.delete(id)};
  },[id,url,eager]);
  return url?<img data-art={loaded?"loaded":"pending"} onLoad={()=>ready(true)} className={css} alt="" src={url} onError={()=>{cache.delete(id);if(bundled.delete(id) && getToken())set(undefined);else set('')}}/>:
    <span data-art={url===''?"failed":requested?"pending":"idle"} ref={el} className={css+' wx-art-slot'} data-failed={url===''||undefined}/>;
}

const pages:Record<string,string>=bindings.pages;
type Device='mobile'|'desktop';
function label(node:string|Layer):string{
  return typeof node==='string'?node:node[2].map(label).join('');
}
const menuIcons:Record<string,string>={
  Lobby:'home',Favorites:'heart','Wheel of fortune':'wof','Strip game':'dice',
  Promotions:'gift',Tournaments:'goblet',Lotteries:'lottery',Lootboxes:'lootbox',
  'Events calendar':'calendar','Hall of Fame':'medal-01','VIP club':'crown',
  Achievements:'medal-03','Referral Program':'users',Store:'lootbox',Betting:'football',
  'Bet history':'history',Search:'search',Providers:'template',All:'game-casino',
  New:'new-game',Top:'star',Slots:'777',Live:'chip'
};
// The exported instances contain placeholder artwork. Bind controls by their
// semantic parent so repeated instances of the same symbol can differ.
const sidebarIcons=new WeakMap<Layer,keyof typeof assets>();
const controlIcons=new WeakMap<Layer,string>();
function bindControls(root:Layer){
  let tab=0;
  function walk(node:Layer,scope='',icon='',asset?:keyof typeof assets){
    const [,name,children]=node;
    if(['Header/2xl','Header/2xs','Sidebar/Desktop','Heading','Header/Balance','Header/Welcome bonus'].includes(name))scope=name;
    if(name==='Sidebar/Item'||name==='Navigation/Item')icon=menuIcons[label(node)];
    if(name==='Sidebar/Item')asset=sidebar[label(node) as keyof typeof sidebar] as keyof typeof assets;
    if(name==='TabBar/Item')icon=['home','game-casino','gift','football','menu'][tab++];
    if(name==='Heading')icon='star-filled';
    if(scope==='Header/Balance' && name==='Arrow')controlIcons.set(node,'chevron-down');
    if(name==='Button'){
      const caption=label(node);
      if(scope==='Sidebar/Desktop')icon=caption==='Support'?'support':caption==='EN'?'chevron-down':'menu';
      if(scope==='Header/Balance')icon='plus';
      if(scope.startsWith('Header/2'))icon=caption==='2'?'bell-on':node[0]===90 && children.some(x=>Array.isArray(x)&&x[0]===46)?'gift':'user-circle';
      if(scope==='Heading')icon=node[0]===178?'chevron-left':'chevron-right';
    }
    if(icon && ['Icon','Icon Image','⬅️ Icon','Icon ➡️'].includes(name)){
      controlIcons.set(node,icon);
      if(asset)sidebarIcons.set(node,asset);
      return;
    }
    for(const child of children)if(Array.isArray(child))walk(child,scope,icon,asset);
  }
  walk(root);
}
for(const layouts of Object.values(homes))for(const layout of Object.values(layouts))
  bindControls(layout.tree as unknown as Layer);
function Instance({layer,device}:{layer:Layer;device:Device}){
  const [style,raw,children,rule]=layer;
  const region=useContext(Region);
  const [name,artId]=raw.split('@');
  const css='wh'+style+' ph'+rule;
  const glyph=controlIcons.get(layer);
  if(glyph){
    const asset=sidebarIcons.get(layer);
    const node=asset && region ? assets[asset][region.brand] : undefined;
    return <span className={css+' home-glyph'} data-part={name}>
      {node && <Artwork key={node} source="icons" css="sidebar-art" id={node}/>}
      <Icon name={glyph} style={{width:'100%',height:'100%'}}/>
    </span>;
  }
  if(!name && artId)return <Artwork css={css} id={artId}/>;
  const parts=children.filter((child):child is Layer=>Array.isArray(child));
  const inverse=region && ['Header/2xs','Header/2xl','Sidebar/Desktop','Footer/3xs','Footer/xl','TabBar'].includes(name);
  const attrs={'data-part':name||undefined,'data-component':pages[name],
    ...(inverse?{'data-brand':region.brand,'data-theme':'inverse',style:region.style}:{})};
  if(name==='Logo'||name==='prize_global_open'||name==='welcome_bonus_bottom_chip'||name==='welcome_bonus_top_chip'){
    const logo=name==='Logo';
    return <div {...attrs} className={css}><Artwork css={logo?'brand-logo':'brand-composite'} id={artId}/></div>;
  }
  if(name==='Accordion')return <details {...attrs} className={css} open>
    <summary><Instance layer={parts[0]} device={device}/></summary>
    {parts.slice(1).map((child,i)=><Instance key={i} layer={child} device={device}/>)}
  </details>;
  if(name==='Button'){
    const spec=(bindings[device] as Record<number,Pick<ButtonProps,'size'|'variant'|'disabled'>&{layout:CSSProperties}>)[style];
    const {layout,...props}=spec;
    const wrapped=parts[0]?.[1]==='Wrapper';
    const contents=wrapped?parts[0][2]:parts;
    const icon=(match:string)=>{
      const part=contents.find((x):x is Layer=>Array.isArray(x)&&x[1]===match);
      return part?<Instance layer={part} device={device}/>:undefined;
    };
    const badge=parts.find(x=>x[1]==='Badge/Counter');
    return <Button {...attrs} {...props} style={layout} iconOnly={!wrapped}
      startIcon={icon('⬅️ Icon')} endIcon={icon('Icon ➡️')} badge={badge?Number(label(badge)):undefined}
      aria-label={wrapped?undefined:controlIcons.get(parts[0])||parts[0][1]}>
      {wrapped?label(parts[0]):<Instance layer={parts[0]} device={device}/>}
    </Button>;
  }
  if(name==='Divider')return <div {...attrs} className={css}>
    <Divider orientation={parts[0][1].includes('⬆')?'vertical':'horizontal'}/>
  </div>;
  if(pages[name]==='progress'){
    const amount=parts.find(x=>x[1]===''&&label(x).includes('/'));
    const [done,total]=amount?label(amount).split('/').map(Number):[];
    const caption=parts.find(x=>!x[1]&&x!==amount);
    return <div {...attrs} className={css}><Progress part="Progress/Default" v={{
      Size:'sm',Variant:'Primary',Label:String(!!caption),Caption:caption?label(caption):'',
      Value:String(!!amount),Amount:amount?label(amount):'',
      ...(total?{Percent:String(done*100/total)}:{})
    }}/></div>;
  }
  // Figma's render endpoint composites all fills of one node.
  const visible=children.filter((child,i)=>typeof child==='string'||!child[1].startsWith('@')||
    children.findIndex(x=>Array.isArray(x)&&x[1]===child[1])===i);
  return <div className={css} {...attrs}>
    {visible.map((child,i)=>typeof child==='string'?child:<Instance key={i} layer={child} device={device}/>)}
  </div>;
}
const Home=memo(function Home({desktop,brand}:{desktop:boolean;brand:Design['brand']}){
  const device=desktop?'desktop':'mobile';
  const page=homes[brand][device];
  return <Instance device={device} layer={page.tree as unknown as Layer}/>;
});
function theme(d:Design,chrome=false){
  const p=paint(d,d.primary);
  const vars:Record<string,string>={};
  const apply=(names:string,value:string)=>names.split(' ').forEach(k=>vars['--home-'+k]=value);
  for(const [key,token] of Object.entries(bindings.tokens))vars['--home-'+key]='var(--'+token+')';
  const preset=product(d.brand,d.theme);
  vars['--home-thumb-borderradius']='var(--thumb-general-border-radius)';
  if(!chrome && (d.brand==='mb'||d.brand==='sc') && d.surface===preset.surface)
    vars['--home-sidebar-bg']='var(--cstm-sidebar-bg-inverse)';
  if(d.heading!==preset.heading)vars['--font-family-heading']=d.heading+', sans-serif';
  if(d.font!==preset.font)vars['--font-family-default']=d.font+', sans-serif';
  if(d.pill!==preset.pill)for(const size of ['sm','md','lg'])vars['--btn-border-radius-'+size]=d.pill+'px';
  for(const state of ['default','hover','active']){
    const fill=paint(d,state==='default'?d.primary:mix(d.primary,state==='hover'?'#ffffff':'#000000',.09));
    const secondary=mix(d.surface,d.secondary,state==='default'?.23:state==='hover'?.32:.4);
    if(d.primary!==preset.primary || d.gradient!==preset.gradient){
      vars['--btn-accent-bg-'+state]=fill.fill;
      vars['--btn-accent-br-'+state]=fill.line;
      vars['--btn-accent-color-'+state]=fill.text;
      vars['--btn-accent-box-shadow-'+state]='0 4px 12px '+fill.shade;
    }
    if(d.primaryText)vars['--btn-accent-color-'+state]=d.primaryText;
    if(d.secondary!==preset.secondary || d.surface!==preset.surface){
      vars['--btn-secondary-bg-'+state]=secondary;
      vars['--btn-secondary-color-'+state]=ink(secondary);
    }
  }
  vars['--draft-name']=JSON.stringify(d.name);
  if(d.background!==preset.background)apply('layout-bg',d.background);
  if(d.surface!==preset.surface)apply('header-bg sidebar-bg footer-bg tabbar-fill bg-neutral-100 accordion-bg navigation-item-bg-default',d.surface);
  if(d.background!==preset.background)apply('tt-primary text-default-heading',ink(d.background));
  if(d.background!==preset.background)apply('tt-secondary text-default-secondary',mix(ink(d.background),d.background,.3));
  if(d.surface!==preset.surface)apply('footer-color-primary link-neutral-default accordion-title navigation-item-color-default tabbar-text-default tabs-item-color-default',ink(d.surface));
  if(d.surface!==preset.surface)apply('footer-color-secondary',mix(ink(d.surface),d.surface,.3));
  if(d.primary!==preset.primary || d.gradient!==preset.gradient)apply('btn-accent-bg-start-default core-brand10-300',p.start);
  if(d.primary!==preset.primary || d.gradient!==preset.gradient)apply('btn-accent-bg-end-default core-brand10-600',p.end);
  if(d.primary!==preset.primary || d.gradient!==preset.gradient)apply('btn-accent-br-default',p.line);
  if(d.primary!==preset.primary || d.gradient!==preset.gradient)apply('tt-accent1 core-brand10-500 text-brand-primary navigator-item-bg-active',d.primary);
  if(d.secondary!==preset.secondary || d.gradient!==preset.gradient)apply('text-brand-secondary core-brand30-400 tabs-item-color-selected',d.secondary);
  if(d.secondary!==preset.secondary || d.gradient!==preset.gradient)apply('btn-secondary-bg-default tabs-item-navigation-bg-selected',mix(d.surface,d.secondary,.23));
  if(d.secondary!==preset.secondary || d.gradient!==preset.gradient)apply('btn-secondary-color-default',ink(mix(d.surface,d.secondary,.23)));
  if(d.secondary!==preset.secondary || d.gradient!==preset.gradient)apply('cstm-card-bg-gradientaccent-start',paint(d,d.secondary).start);
  vars['--widget-ink']=d.secondary===preset.secondary && d.gradient===preset.gradient ? 'white' : paint(d,d.secondary).text;
  if(d.secondary!==preset.secondary || d.gradient!==preset.gradient)apply('cstm-card-bg-gradientaccent-end',paint(d,d.secondary).end);
  if(d.radius!==preset.radius)apply('thumb-borderradius card-borderradius borderradius-lg lotterytournament-general-borderradius',d.radius+'px');
  if(d.pill!==preset.pill)apply('btn-borderradius-md btn-borderradius-sm btn-borderradius-lg',d.pill+'px');

  return vars as CSSProperties;
}
export function HomePreview({d,size,change,full,dock}:{dock:HTMLDivElement|null;d:Design;size:Size;change:(s:Size)=>void;full:boolean}){
  useEffect(()=>{
    // Warm the other layouts after the active frame mounts.
    const queue=[...bundled.values()];
    let stopped=false;
    async function warm(){
      while(!stopped && queue.length){
        const image=new Image();
        image.fetchPriority='low';
        image.src=queue.shift()!;
        await image.decode().catch(()=>{});
      }
    }
    const timer=setTimeout(()=>{for(let i=0;i<4;i++)void warm()},300);
    return ()=>{stopped=true;clearTimeout(timer)};
  },[]);
  const region=(d.brand==='mb'||d.brand==='sc') && d.theme==='default'
    ?{brand:d.brand,style:theme(d,true)}:null;
  const stage=useRef<HTMLDivElement>(null);
  const [room,resize]=useState({w:0,h:0});
  const width=full?room.w:size.w||room.w;
  const fitWidth=full||!room.w?1:Math.min(1,room.w/width);
  const height=full?room.h:size.h||Math.floor(room.h/fitWidth);
  const desktop=width>=1024;
  const scale=full||!room.w?1:Math.min(fitWidth,room.h/height);
  const [revision,retry]=useState(0);

  const linked=!!getToken() || bundled.size>0;
  const [audit,inspect]=useState(false);
  const [counts,count]=useState({total:0,active:0,loaded:0,failed:0});
  useEffect(()=>{
    if(!linked)return;
    const root=stage.current!;
    const update=()=>{
      const slots=[...root.querySelectorAll<HTMLElement>('[data-art]')];
      count({total:slots.length,active:slots.filter(x=>x.dataset.art==='pending').length,loaded:slots.filter(x=>x.dataset.art==='loaded').length,
        failed:slots.filter(x=>x.dataset.art==='failed').length});
    };
    const observer=new MutationObserver(update);
    observer.observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['data-art']});
    update();
    return ()=>observer.disconnect();
  },[linked]);
  const [connect,open]=useState(false);

  useEffect(()=>{
    const target=stage.current!;
    const obs=new ResizeObserver(()=>{
      const inset=full?0:40;
      resize({w:Math.max(1,target.clientWidth-inset),h:Math.max(1,target.clientHeight-inset)});
    });
    obs.observe(target);
    const refresh=()=>{if(linked!==!!getToken()){cache.clear();inspect(false);retry(i=>i+1)}};
    window.addEventListener('focus',refresh);
    window.addEventListener('storage',refresh);
    return ()=>{obs.disconnect();window.removeEventListener('focus',refresh);window.removeEventListener('storage',refresh)};
  },[full,linked]);
  const loading=linked && (counts.active>0 || (audit && counts.loaded+counts.failed<counts.total));
  const info=<div className="home-info">
      <span>{width} × {height} px · {Math.round(scale*100)}%</span>
      {linked && <span role="status" className="art-status">
        {loading && <><i aria-hidden="true"/>{t('Loading images…','Завантаження зображень…')}</>}
        {audit && <span>{!loading && t('Images ','Зображення ')}{counts.loaded}/{counts.total}</span>}
      </span>}
      {linked && !audit && <button type="button" onClick={()=>inspect(true)}>{t('Check all images','Перевірити всі зображення')}</button>}
      {linked && counts.failed>0 && <>
        <span role="alert">{t('Unavailable','Недоступно')} · {counts.failed} {failure}</span>
        <button onClick={()=>{failure='';retry(i=>i+1)}}>{t('Retry','Повторити')}</button>
      </>}
      <button type="button" aria-expanded={connect} onClick={()=>open(!connect)}>{getToken()?'Figma':t('Connect Figma for artwork','Підключити графіку Figma')}</button>
    </div>;
  return <div className="home-stage">
    {full ? dock && createPortal(info,dock) : info}
    {!full && <Dimensions size={size} actual={{w:width,h:height}} change={change}/>}
    <div className="home-viewport" ref={stage}>
      {!!room.w && <div className="sized-preview" style={{width:width*scale,height:height*scale}}>
        {!full && <Rulers w={width} h={height} scale={scale} change={change}/>}
        <div className="home-frame" style={{zoom:scale,width,height}}>
        <div key={d.brand+'-'+desktop+'-'+revision} className={'wx-home wx-home-'+(desktop?'desktop':'mobile')} data-border={d.border} data-shadow={d.shadow} data-frame={homes[d.brand][desktop?'desktop':'mobile'].frame} data-brand={d.brand} data-theme={d.theme} style={theme(d)}>
          <LoadAll.Provider value={audit}><Region.Provider value={region}><Home desktop={desktop} brand={d.brand}/></Region.Provider></LoadAll.Provider>
        </div>
        </div>
      </div>}
    </div>
    {connect && <form className="home-connect lib-form" onSubmit={e=>{
      e.preventDefault();
      const input=e.currentTarget.querySelector('input')!;
      if(!input.value.trim())return;
      setToken(input.value);
      input.value='';
      cache.clear();inspect(false);open(false);retry(i=>i+1);
    }}>
      <strong>{t('How to load images from Figma','Як підключити зображення з Figma')}</strong>
      <ol>
        <li>{t('Sign in to ','Увійдіть у ')}<a href="https://www.figma.com/files" target="_blank" rel="noopener noreferrer">Figma</a>{t(' with an account that can open WandaX, Images — Library and Dynamic — Icons 2.0. From the top-left account menu, choose ',' з акаунта, що має доступ до WandaX, Images — Library і Dynamic — Icons 2.0. У меню акаунта вгорі ліворуч виберіть ')}<b>Settings → Security</b>.</li>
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
      {!!getToken() && <button type="button" className="lib-form__btn" onClick={()=>{setToken('');cache.clear();inspect(false);open(false);retry(i=>i+1)}}>{t('Disconnect','Відʼєднати')}</button>}
    </form>}
  </div>
}
