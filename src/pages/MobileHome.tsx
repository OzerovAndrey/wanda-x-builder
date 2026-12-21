import { useState, useRef, type CSSProperties } from 'react';
import { Icon } from '../icons';
import { Button } from '../components/Button/Button';
import { t } from '../lib/i18n';
import { ink, mix, paint, type Design } from './product';

const games=[
  ['Royal Rush','crown','#9d43ff','#ffdb62'],['Lucky Dice','dice','#ec285f','#fff2dd'],['Deep Space','rocket','#1355e2','#55faff'],
  ['Gold Mine','coins','#e77608','#ffe789'],['Ice Gems','diamond','#00859b','#9cffff'],['Fire Club','flame','#be1942','#ffae30'],
  ['Star Pop','star','#4855fa','#ffe284'],['Wild Hearts','heart','#c324ac','#ffc8ed'],['Retro Run','gamepad','#24429c','#83ffce']
];
const nav=[['menu','Menu'],['gift','Promo'],['gamepad-filled','Home'],['football','Sports'],['search','Search']];
const tabs=[['star','Popular'],['rocket','New'],['flame','Top slots'],['heart','Favourites']];
export function MobileHome({d}:{d:Design}){
  const [tab,pick]=useState(0);
  const [panel,show]=useState('');
  const [query,search]=useState('');
  const [favorites,save]=useState<string[]>([]);
  const scroll=useRef<HTMLDivElement>(null);
  const vars:Record<string,string>={
    '--a':d.primary,'--b':d.secondary,'--paper':d.background,'--panel':d.surface,
    '--copy':ink(d.background),'--onpanel':ink(d.surface),'--onb':ink(d.secondary),
    '--start':mix(d.secondary,'#000000',.58),'--end':d.gradient?d.secondary:mix(d.secondary,'#000000',.58),
    '--display':d.heading+', sans-serif','--round':d.radius+'px','--pill':d.pill+'px',
    '--stroke':d.border?'1px':'0px','--lift':d.shadow?'0 5px 14px #0002':'none',
    '--border-width-default':d.border?'1px':'0px',
  };
  for(const [role,color] of [['accent',d.primary],['primary',d.secondary]]){
    for(const state of ['default','hover','active']){
      const p=paint(d,state==='default'?color:mix(color,state==='hover'?'#ffffff':'#000000',.09));
      for(const [key,value] of Object.entries({bg:p.fill,br:p.line,color:p.text,'box-shadow':'0 4px 12px '+p.shade}))
        vars['--btn-'+role+'-'+key+'-'+state]=value;
    }
  }
  function select(i:number){pick(i);show('');scroll.current?.scrollTo(0,0)}
  function tiles(items:string[][]){
    return <div className="game-grid">{items.map(([name,icon,color,light])=>
      <button key={name} style={{'--art':color,'--shine':light} as CSSProperties}
        aria-pressed={favorites.includes(name)} aria-label={'Favourite '+name}
        onClick={()=>save(favorites.includes(name)?favorites.filter(n=>n!==name):[...favorites,name])}>
        <Icon name={icon+'-filled'} size={49}/><b>{name}</b>
        <i><Icon name={favorites.includes(name)?'heart-filled':'heart'} size={14}/></i>
      </button>)}</div>
  }
  const visible=tab===3?games.filter(([n])=>favorites.includes(n)):games.slice(tab*2).concat(games.slice(0,tab*2)).slice(0,6);
  return <div className="studio-stage">
    <div className="phone" data-brand={d.brand} data-theme="default" style={{...vars,fontFamily:d.font+', sans-serif'}}>
      <div className="phone-status"><b>9:41</b><i/><svg width="61" height="14" viewBox="0 0 61 14" fill="currentColor">
        <path d="M0 12V9h3v3zm4 0V7h3v5zm4 0V4h3v8zm4 0V1h3v11zM18 5Q26-2 34 5l-2 2q-6-5-12 0zm3 3q5-5 10 0l-2 2q-3-3-6 0zm3 3q2-2 4 0l-2 2z"/>
        <rect x="37" y="2" width="21" height="10" rx="3" stroke="currentColor" fill="none"/><rect x="39" y="4" width="17" height="6" rx="1"/><path d="M60 5h1v4h-1z"/></svg></div>
      <header><strong><i/>{d.name.trim()||'Orbit'}</strong>
        <Button size="sm" variant="primary" onClick={()=>show('Log in')}>Log in</Button>
        <Button size="sm" onClick={()=>show('Sign up')}>Sign up</Button>
      </header>
      <div className="phone-scroll" ref={scroll}>
        <div className="hero-wx">
          <small>WELCOME BONUS</small><strong>600% +<br/>500 spins</strong>
          <Button size="sm" onClick={()=>show('Promo')}>Get bonus</Button>
          <div className="prize" aria-hidden="true"><i>★</i><i>★</i><i>★</i><b>7</b></div>
        </div>
        <div className="game-nav">{tabs.map(([icon,name],i)=><button key={name} aria-pressed={tab===i} onClick={()=>select(i)}><Icon name={icon} size={19}/>{name}</button>)}</div>
        <div className="game-title"><Icon name={tabs[tab][0]+'-filled'} size={20}/>{tabs[tab][1]}<button onClick={()=>show('Search')}>All ›</button></div>
        {visible.length?tiles(visible):<p>Tap a game to add it here.</p>}
        <div className="info-wx"><Icon name="gift-filled" size={30}/><div><b>Daily rewards</b><br/>A new surprise every day</div><Button size="sm" variant="primary" onClick={()=>show('Promo')}>View</Button></div>
        <div className="game-title"><Icon name="rocket-filled" size={20}/>New games</div>
        {tiles(games.slice(6))}
        <div className="game-title"><Icon name="football" size={20}/>Sports</div>
        <div className="info-wx">Madrid &nbsp; 2 – 1 &nbsp; London <b>LIVE</b></div>
      </div>
      {panel && <div className="phone-sheet"><div className="game-title">{panel}<button onClick={()=>show('')} aria-label="Close">✕</button></div>
        {panel==='Search'?<><input aria-label="Search games" placeholder="Search games" value={query} onChange={e=>search(e.target.value)}/>{tiles(games.filter(([n])=>n.toLowerCase().includes(query.toLowerCase())))}</>
        :panel==='Menu'?tabs.map(([icon,n],i)=><button key={n} className="info-wx" onClick={()=>select(i)}><Icon name={icon}/>{n}</button>)
        :panel==='Sports'?<div className="info-wx">Madrid &nbsp; 2 – 1 &nbsp; London <b>LIVE</b></div>
        :panel==='Promo'?<div className="info-wx"><Icon name="gift" size={32}/>Welcome bonus · 600% + 500 spins</div>
        :<><p>{t('Design preview only','Демонстрація дизайну')}</p><Button onClick={()=>show('')}>Back to home</Button></>}
      </div>}
      <nav>{nav.map(([icon,n])=><button key={n} aria-pressed={(panel||'Home')===n} onClick={()=>n==='Home'?select(0):show(panel===n?'':n)}><Icon name={icon} size={22}/>{n}</button>)}</nav>
    </div>
  </div>
}
