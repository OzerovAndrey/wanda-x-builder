import {useState, type PointerEvent} from 'react';
import { t } from '../lib/i18n';

export type Size={w:number;h:number};
export function clamp(n:number,min:number){
  return Math.max(min,Math.min(4096,Math.round(n)));
}
export function readSize():Size{
  const params=new URLSearchParams(location.search);
  const legacy=location.hash==='#home-mobile'?360:
    location.hash==='#home-desktop'||params.get('view')==='desktop'?1920:0;
  function value(key:string,min:number,fallback:number){
    const n=Number(params.get(key));
    return Number.isFinite(n)&&n>0?clamp(n,min):fallback;
  }
  return {w:value('w',320,legacy),h:value('h',200,0)};
}

export function Dimensions({size,actual,change}:{size:Size;actual:Size;change:(s:Size)=>void}){
  const [draft,set]=useState<{key:string;text:string}>();
  function resetView(){
    set(undefined);
    change({w:0,h:0});
    const url=new URL(window.location.href);
    for(const key of ['w','h','view'])url.searchParams.delete(key);
    if(url.href!==window.location.href)window.history.replaceState(window.history.state,'',url);
  }
  return <div className="viewport-controls">
    {[0,375,768,1024,1280,1440,1920].map(w=>
      <button key={w} aria-pressed={size.w===w && (!!w || !size.h)} onClick={w?()=>change({...size,w}):resetView}>
        {w||t('Full width','На всю ширину')}
      </button>)}
    <div className="viewport-size">
      <button type="button" className="reset-view" onClick={resetView}
        title={t('Reset width and height to the available space','Скинути ширину й висоту до доступного розміру')}>100% View</button>
      {(['w','h'] as const).map(key=><label key={key}>
        {key==='h' && '× '}
        <input aria-label={key==='w'?t('Width in pixels','Ширина в пікселях'):t('Height in pixels','Висота в пікселях')}
          inputMode="numeric" maxLength={4} value={draft?.key===key?draft.text:actual[key]}
          onFocus={e=>e.target.select()}
          onChange={e=>{if(/^\d*$/.test(e.target.value))set({key,text:e.target.value})}}
          onKeyDown={e=>{
            if(e.key==='Enter')e.currentTarget.blur();
            if(e.key==='Escape')set(undefined);
          }}
          onBlur={()=>{
            if(draft?.key===key&&draft.text)change({...size,[key]:clamp(+draft.text,key==='w'?320:200)});
            set(undefined);
          }}/>
      </label>)} px
    </div>
  </div>
}

export function Rulers({w,h,scale,change}:{w:number;h:number;scale:number;change:(s:Size)=>void}){
  const step=Math.ceil(48/(100*scale))*100;
  function ticks(length:number){
    return Array.from({length:Math.ceil(length/step)},(_,i)=>i*step)
      .filter(n=>(length-n)*scale>28).map(n=><span key={n} style={{insetInlineStart:n*scale}}>{n}</span>);
  }
  function drag(e:PointerEvent<HTMLButtonElement>,axis:string){
    const handle=e.currentTarget;
    handle.setPointerCapture(e.pointerId);
    const x=e.clientX,y=e.clientY;
    handle.onpointermove=event=>change({
      w:axis==='h'?w:clamp(w+(event.clientX-x)/scale,320),
      h:axis==='w'?h:clamp(h+(event.clientY-y)/scale,200)
    });
    handle.onlostpointercapture=()=>{handle.onpointermove=null};
  }
  return <>
    <div aria-hidden className="axis horizontal" style={{backgroundSize:step*scale/10+"px 4px"}}>{ticks(w)}</div>
    <div aria-hidden className="axis vertical" style={{backgroundSize:"4px "+step*scale/10+"px"}}>{ticks(h)}</div>
    {['w','h','both'].map(axis=><button type="button" className={'resize-'+axis} key={axis}
      aria-label={axis==='w'?t('Resize width','Змінити ширину'):axis==='h'?t('Resize height','Змінити висоту'):t('Resize preview','Змінити розмір')}
      onPointerDown={e=>drag(e,axis)} onKeyDown={e=>{
        if(!e.key.startsWith('Arrow'))return;
        e.preventDefault();
        const delta=e.shiftKey?10:1;
        const dx=e.key==='ArrowRight'?delta:e.key==='ArrowLeft'?-delta:0;
        const dy=e.key==='ArrowDown'?delta:e.key==='ArrowUp'?-delta:0;
        change({w:clamp(w+(axis==='h'?0:dx),320),h:clamp(h+(axis==='w'?0:dy),200)});
      }}>{axis==='both'?'↘':axis==='w'?'⋮':'⋯'}</button>)}
  </>
}
