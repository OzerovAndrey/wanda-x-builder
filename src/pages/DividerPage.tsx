import { useRef, useState } from 'react';
import { Divider, variants, orientations, type DividerProps } from '../components/Divider/Divider';
import { BRANDS } from '../lib/tokens';
import { t } from '../lib/i18n';
import { Canvas } from './parts';

let saved = {variant: variants[0] as NonNullable<DividerProps['variant']>, vertical: false, show: false, text: 'or'};

export function DividerPage() {
  const [config, update] = useState(saved);
  const set = (patch: Partial<typeof saved>) => update(saved = {...config, ...patch});
  const {variant, vertical, show, text} = config;
  const orientation = orientations[Number(vertical)];
  const label = show ? text : undefined;
  const dialog = useRef<HTMLDialogElement>(null);
  const [tab, choose] = useState(0);
  const tabs = [t('Variants & states','Варіанти й стани'),t('Sizes','Розміри'),t('Brands','Бренди'),t('Properties','Властивості'),t('Usage','Використання'),t('Tokens','Токени')];
  const examples = variants.flatMap(v => orientations.map(o =>
    <div key={v+o}><p>{v} · {o}</p><div className="row"><Divider variant={v} orientation={o}/><Divider variant={v} orientation={o} label="or"/></div></div>));
  return <>
    <div className="page-head">
      <div><div className="crumbs">{t('Components · Atom','Компоненти · Atom')}</div><h1>Divider</h1></div>
      <button className="info-btn" onClick={() => dialog.current?.showModal()}>ⓘ {t('Component info','Інформація про компонент')}</button>
    </div>
    <section className="sec">
      <div className="play">
        <Canvas className="play__stage divider-stage"><Divider {...{variant, orientation, label}}/></Canvas>
        <form className="play__controls" onSubmit={e=>e.preventDefault()}>
          <label>Variant<select value={variant} onChange={e=>set({variant: e.target.value as typeof variant})}>
            <option value="primary">Primary</option><option value="secondary">Secondary</option>
          </select></label>
          <label className="tgl"><span>Vertical</span><input type="checkbox" role="switch" checked={vertical} onChange={e=>set({vertical:e.target.checked})}/></label>
          <label className="tgl"><span>Label</span><input type="checkbox" role="switch" checked={show} onChange={e=>set({show:e.target.checked})}/></label>
          {show && <input aria-label={t('Label text','Текст підпису')} value={text} onChange={e=>set({text:e.target.value})}/>}
        </form>
      </div>
      <pre className="code">{`<Divider variant="${variant}" orientation="${orientation}"${show ? ' label={'+JSON.stringify(text)+'}' : ''} />`}</pre>
    </section>
    <dialog className="catalog-dialog" ref={dialog} aria-label="Divider">
      <div className="drawer__head"><h2>Divider</h2><button className="icon-btn" onClick={()=>dialog.current?.close()} aria-label={t('Close','Закрити')}>✕</button></div>
      <div className="tabs">{tabs.map((name,i)=><button key={i} aria-pressed={tab===i} className={tab===i?'is-on':''} onClick={()=>choose(i)}>{name}</button>)}</div>
      <div className="drawer__body">
        {tab===0 && <Canvas>{examples}</Canvas>}
        {tab===1 && <p>{t('Horizontal 80 × 1 px · Vertical 1 × 56 px · Label gap 8 px','Горизонтальний 80 × 1 px · Вертикальний 1 × 56 px · Відступ від підпису 8 px')}</p>}
        {tab===2 && BRANDS.flatMap(b=>['default','inverse'].map(th=><section key={b.id+th}><h3>{b.name} · {th}</h3><Canvas data-brand={b.id} data-theme={th}>{examples}</Canvas></section>))}
        {tab===3 && <p>Variant · Primary / Secondary<br/>Vertical · False / True<br/>Label · {t('Optional text in the center','Необов’язковий текст по центру')}</p>}
        {tab===4 && <p>{t('Separate groups in a dialog, payment form or account panel. Use a short label between alternatives.', 'Розділяйте групи у вікні, платіжній формі чи панелі акаунта. Між альтернативами додайте короткий підпис.')}</p>}
        {tab===5 && <p>divider/primary · divider/secondary · tt/secondary · text/md</p>}
      </div>
    </dialog>
  </>;
}
