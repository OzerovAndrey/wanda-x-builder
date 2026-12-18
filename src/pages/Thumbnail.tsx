import { Button } from '../components/Button/Button';
import { Divider } from '../components/Divider/Divider';
import { t } from '../lib/i18n';

// Overview illustrations use the current theme and a shared 200 × 112 viewBox.
const accent = 'var(--bg-accent1-strong)', tint = 'var(--bg-accent1-weak)';
const ink = 'var(--tt-primary)', paper = 'var(--wx-canvas, white)', on = 'var(--tt-on-accent1-strong)';
const soft = 'color-mix(in srgb, currentColor 8%, transparent)';
const line = 'color-mix(in srgb, currentColor 23%, transparent)';
const blue = 'var(--bg-accent2-strong)';
const box = (x:number,y:number,w:number,h:number,fill=soft,r=6,stroke='none') =>
  <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} stroke={stroke}/>;
const dot = (x:number,y:number,r:number,fill=accent) => <circle cx={x} cy={y} r={r} fill={fill}/>;
const path = (d:string,stroke=accent,width=2) => <path d={d} fill="none" stroke={stroke} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round"/>;
const text = (x:number,y:number,value:string,fill=ink,size=12) =>
  <text x={x} y={y} fill={fill} fontSize={size} fontWeight="600" textAnchor="middle">{value}</text>;
const bar = (x:number,y:number,w:number,fill=line) => box(x,y,w,5,fill,2.5);
const repeat = (n:number, draw:(i:number)=>React.ReactNode) =>
  Array.from({length:n},(_,i)=><g key={i}>{draw(i)}</g>);
const picture = <>{box(0,0,66,50,tint,8)}{dot(48,13,5)}
  <path d="M5 42L23 17L39 35L47 26L61 42Z" fill={accent}/></>;
const frame = box(25,12,150,88,'none',9,line);
const check = (x:number,y:number) => <g transform={`translate(${x} ${y})`}>{path('M-5 0l3 3 7-7',on)}</g>;
const title = <>{bar(30,26,63,ink)}{bar(30,37,44)}{dot(148,30,9,soft)}{dot(170,30,9,tint)}{path('M168 27l3 3-3 3')}{path('M150 27l-3 3 3 3',ink)}</>;

function illustration(id:string) {
  switch(id) {
    case 'link': return <>{text(94,59,t('Learn more','Детальніше'),'var(--tt-link)',15)}{path('M49 65H138 M149 58l9-9m-8 0h8v8','var(--tt-link)',1.5)}</>;
    case 'footer': case 'header': return <>{frame}
      {repeat(3,i=>bar(39,(id==='footer'?26:57)+i*11,105-i*18,soft))}
      <g transform={id==='footer'?'translate(0 60)':undefined}>{box(26,13,148,26,tint)}{dot(41,26,7)}
      {bar(55,24,26,accent)}{bar(92,24,21)}{box(130,20,34,12,accent)}</g></>;
    case 'heading': return <g transform="translate(0 24)">{title}</g>;
    case 'section': return <>{title}{repeat(3,i=>box(30+i*49,52,43,38,i===0?tint:soft))}</>;
    case 'layout': case 'sidebar': return <>{frame}{box(31,18,138,15,line,4)}
      {box(31,38,38,56,tint,4)}{repeat(4,i=>bar(37,45+i*12,i===2?15:24,i===0?accent:line))}
      {box(74,38,95,28,id==='layout'?tint:soft,4)}{box(74,71,45,23)}{box(124,71,45,23)}</>;
    case 'dropdown': case 'menu': return <>
      {box(44,8,112,96,'none',9,line)}{box(49,id==='menu'?34:13,102,21,tint)}
      {repeat(4,i=><>{dot(60,24+i*21,4,i===1?accent:line)}{bar(72,21+i*21,49-i*4,i===(id==='menu'?1:0)?accent:line)}</>)}
      {path(id==='menu'?'M136 42l3 3-3 3':'M133 21l4 4 4-4')}</>;
    case 'navigation': case 'segmented': case 'tabs': case 'tabbar': return <>
      {id==='segmented' && box(17,37,166,38,soft,19)}
      {id==='tabs'||id==='tabbar'?<>{path('M20 74H180',line,1)}{bar(26,71,44,accent)}</>:
        repeat(3,i=>box(21+54*i,41,50,30,i===0?accent:id==='navigation'?soft:'none',15))}
      {repeat(3,i=>id==='tabbar'?<>{dot(46+i*54,46,8,i?line:accent)}{bar(33+i*54,59,26)}</>:
        bar(33+i*54,54,26,i?line:id==='tabs'?accent:on))}</>;
    case 'navigator': return <>{repeat(5,i=>dot(60+i*20,56,4,i===2?accent:line))}{box(91,52,18,8,accent)}</>;
    case 'scrollbar': return <>{frame}{repeat(5,i=>bar(38,25+i*14,94-i%3*15))}{box(162,18,5,76,soft)}{box(162,33,5,27,accent)}</>;
    case 'checkbox': case 'radio': case 'switch': return repeat(2,i=>
      <g transform={`translate(58 ${38+i*36})`}>
        {id==='switch'?<>{box(-12,-11,40,22,i?line:accent,11)}{dot(i?-1:17,0,8,paper)}</>:
          id==='radio'?<>{dot(0,0,11,i?line:accent)}{dot(0,0,9,paper)}{!i&&dot(0,0,6)}</>:
          <>{box(-10,-10,20,20,i?'none':accent,5,i?line:accent)}{!i&&check(0,0)}</>}
        {bar(39,-3,i?43:53,i?line:ink)}
      </g>);
    case 'chip': return <>{box(25,40,83,32,tint,16)}{text(58,60,t('New','Нові'),'var(--tt-on-accent1-weak)')}{path('M87 52l8 8m0-8-8 8')}{box(115,40,60,32,soft,16)}{text(145,60,t('All','Усі'))}</>;
    case 'datepicker': return <>{box(42,5,116,102,'none',10,line)}{box(43,6,114,22,tint)}
      {bar(79,15,42,accent)}{dot(118,56,9)}{repeat(20,i=>text(64+i%5*18,42+Math.floor(i/5)*17,String(i+1),i===8?on:ink,10))}</>;
    case 'input': return <>{text(50,30,'Email')}{box(29,38,142,38,'none',9,accent)}{text(83,61,'mail@site.io')}{path('M125 49V65',accent,1.5)}{bar(30,85,79)}</>;
    case 'accordion': return <>{frame}{bar(38,24,71,accent)}{path('M151 29l4-4 4 4')}{bar(38,42,105)}{bar(38,52,81)}{path('M26 66H174',line,1)}{bar(38,80,56,ink)}{path('M151 80l4 4 4-4',ink)}</>;
    case 'badge': return <>{box(49,37,38,38,soft,10)}{dot(85,37,11)}{text(85,41,'5',on)}{box(113,37,38,38,soft,10)}{dot(149,37,6)}</>;
    case 'image': return <g transform="translate(54 21) scale(1.4)">{picture}</g>;
    case 'thumb': case 'cards': return repeat(2,i=><g transform={`translate(${29+i*76} 18)`}>
      {id==='cards'?<>{box(0,0,66,76,i?soft:tint,10)}{dot(18,19,9,i?blue:accent)}{bar(10,40,44,ink)}{bar(10,52,29)}</>:<>{picture}{bar(0,59,51,ink)}{bar(0,70,30)}</>}</g>);
    case 'list': case 'table': return <>{id==='table'&&<>{frame}{box(26,13,148,19,tint)}{path('M91 13V99M134 13V99',line,1)}</>}
      {repeat(3,i=>id==='table'?<>{bar(34,42+i*21,41)}{bar(99,42+i*21,21)}{bar(143,42+i*21,19,accent)}</>:<>{dot(47,32+i*24,4)}{bar(62,30+i*24,95-i*13)}</>)}</>;
    case 'slider-and-banner': return <>{box(13,16,174,73,tint,10)}{bar(27,30,66,ink)}{bar(27,42,49)}{box(27,59,42,16,accent,8)}<g transform="translate(108 28)">{picture}</g>{repeat(3,i=>dot(88+i*12,99,3,i?line:accent))}</>;
    case 'timer': return repeat(3,i=><>{box(28+i*51,33,42,46,tint,9)}{text(49+i*51,63,['02','48','16'][i],ink,22)}{i<2&&text(74+i*51,61,':')}</>);
    case 'empty': return <>{path('M69 43l12-20h38l12 20v21H69ZM69 43h19l5 8h14l5-8h19',accent)}{bar(62,77,76)}{bar(79,88,42,soft)}</>;
    case 'modal': return <>{frame}{bar(39,26,60,ink)}{path('M152 23l8 8m0-8-8 8',ink)}{bar(39,45,117)}{bar(39,56,82)}{box(75,73,37,16,soft)}{box(119,73,43,16,accent)}</>;
    case 'notification': return <>{box(15,28,170,56,soft,12)}{dot(38,56,11)}{check(38,56)}{bar(59,45,68,ink)}{bar(59,60,101)}</>;
    case 'progress': return <>{box(29,50,142,12,soft)}{box(29,50,93,12,accent)}</>;
    case 'spinner': return <>{path('M100 31a25 25 0 1 1-25 25',line,6)}{path('M75 56a25 25 0 0 1 25-25',accent,6)}</>;
    case 'status': return <>{box(47,39,106,34,tint,17)}{dot(67,56,5)}{text(111,61,t('Active','Активно'),ink,14)}</>;
    case 'tooltip': return <>{box(53,16,94,34,ink,8)}<path d="M93 49l7 8 7-8" fill={ink}/>{bar(70,31,60,paper)}{dot(100,77,12,tint)}{text(100,82,'?',ink,15)}</>;
    case 'account': return <>{frame}{dot(54,39,16,tint)}{dot(54,35,5)}{path('M45 47q9-12 18 0')}{bar(81,32,64,ink)}{bar(81,44,41)}{box(39,65,122,22,tint)}{bar(52,74,55,accent)}</>;
    case 'balance-details': return <>{text(100,34,'€ 1 240.00',ink,18)}{repeat(2,i=><>{dot(46,57+i*22,5,i?blue:accent)}{bar(60,54+i*22,42)}{bar(124,54+i*22,32,ink)}</>)}</>;
    case 'quick-pay': return <>{box(38,12,124,62,tint,9)}{box(38,24,124,11,accent,0)}{text(120,60,'•••• 1234')}{box(38,81,124,22,accent,11)}{text(100,96,t('Pay','Сплатити'),on)}</>;
  }
}

export function Thumbnail({id}: {id:string}) {
  if (id === 'button') return <><Button size="sm">{t('Deposit','Поповнити')}</Button><Button size="sm" variant="secondary">{t('More','Детальніше')}</Button></>;
  if (id === 'divider') return <><Divider/><Divider label={t('or','або')}/></>;
  return <svg viewBox="0 0 200 112" focusable="false">{illustration(id)}</svg>;
}
