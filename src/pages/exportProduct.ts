/// <reference types="vite/client" />
import { product, ink, mix, paint, type Design } from './product';

const files = import.meta.glob('../../tokens/*/*.json',{import:'default'});
type Node = { [name:string]: Node };
export async function makeProduct(d:Design) {
  const preset=product(d.brand,d.theme);
  const slug='product-'+(d.name.trim().toLowerCase().replace(/[^a-z0-9а-яіїєґ]+/giu,'-').replace(/^-|-$/g,'') || 'custom');
  const keys=[d.brand+'/core',d.brand+'/map',d.brand+'/custom','default/alias','default/component','inverse/alias','inverse/component'];
  const names=keys.map(k=>slug+'/'+(k.startsWith(d.brand+'/')?k.split('/')[1]:k));
  // Preserve the original value/type structure and modifier extensions, never mutate the imports.
  const sets=await Promise.all(keys.map(async k=>structuredClone(await files['../../tokens/'+k+'.json']()) as Node));
  function put(set:number,path:string,value:unknown) {
    const token=path.split('.').reduce((n,k)=>n[k],sets[set]);
    if (!token || !('value' in token)) throw Error(keys[set]+' / '+path);
    Object.assign(token,{value});
    if (token.$extensions) delete token.$extensions['studio.tokens'];
  }
  const mode=d.theme;
  if(d.primary!==preset.primary)put(0,mode+'.accent1',d.primary);
  if(d.secondary!==preset.secondary)put(0,mode+'.accent2',d.secondary);
  if(d.background!==preset.background){
    put(0,mode+'.bg',d.background);
    put(0,mode+'.fg',ink(d.background));
    put(1,mode+'.theme',ink(d.background)==='#ffffff'?'Dark':'Light');
  }
  if(d.font!==preset.font)put(1,'fontFamily.default',d.font);
  if(d.heading!==preset.heading)put(1,'fontFamily.heading',d.heading);
  for(const [size,f] of [['lg',1],['md',.75],['sm',.5]] as const) {
    if(d.radius!==preset.radius)put(2,'cstm.borderRadius.'+size,String(Math.round(d.radius*f)));
    if(d.pill!==preset.pill)put(4,'btn.borderRadius.'+size,String(d.pill));
  }
  {
    const inverse=mode==='inverse';
    const a=inverse?5:3, c=inverse?6:4;
    const bg=d.background;
    const surface=d.surface;
    if(d.background!==preset.background)put(2,'cstm.layout.bg.'+(inverse?'inverse':'default'),bg);
    if(d.surface!==preset.surface)put(2,'cstm.header.bg.'+(inverse?'inverse':'default'),surface);
    if(d.background!==preset.background)put(a,'tt.primary',ink(bg));
    if(d.background!==preset.background)put(a,'tt.secondary',mix(ink(bg),bg,.3));
    if(d.primary!==preset.primary || d.gradient!==preset.gradient)put(a,'tt.onAccent1.strong',ink(d.primary));
    if(d.secondary!==preset.secondary)put(a,'tt.onAccent2.strong',ink(d.secondary));
    for (const [variant,color] of [['accent',d.primary],['primary',d.secondary]]) {
      if(color===(variant==='accent'?preset.primary:preset.secondary) && d.gradient===preset.gradient && d.shadow===preset.shadow && d.border===preset.border)continue;
      const prefix='btn.'+variant+'.';
      for(const state of ['default','hover','active']){
        const base=state==='default'?color:mix(color,state==='hover'?'#ffffff':'#000000',.09);
        const p=paint(d,base);
        put(c,prefix+'bg.start.'+state,p.start);
        put(c,prefix+'bg.end.'+state,p.end);
        if(!inverse){
          put(4,prefix+'bg.'+state,p.fill);
          put(4,prefix+'br.'+state,p.line);
          put(4,prefix+'color.'+state,p.text);
        }
      }
      put(4,prefix+'boxShadow.default',[{x:'0',y:'4',blur:'12',spread:'0',color:paint(d,color).shade,type:'dropShadow'}]);
    }
  }
  if(d.primaryText)for(const state of ['default','hover','active']){
    put(4,'btn.accent.color.'+state,d.primaryText);
  }
  if(d.radius!==preset.radius)put(4,'thumb.general.borderRadius',String(d.radius));
  if(d.radius!==preset.radius)put(4,'banner.borderRadius',String(d.radius));
  if(d.secondary!==preset.secondary)put(4,'banner.start',mix(d.secondary,'#000000',.58));
  if(d.secondary!==preset.secondary)put(4,'banner.end',d.gradient?d.secondary:mix(d.secondary,'#000000',.58));
  if(d.surface!==preset.surface)put(4,'tabBar.fill','{header.bg}');
  if(d.border!==preset.border)put(4,'tabBar.border',d.border?'{br.primary}':'transparent');
  const theme=(name:string,group:string,indices:number[])=>({
    id:crypto.randomUUID().replaceAll('-',''),name,group,
    selectedTokenSets:Object.fromEntries(indices.map(i=>[names[i],i===0?'source':'enabled'])),
    $figmaStyleReferences:{},$figmaVariableReferences:{}
  });
  return {...Object.fromEntries(names.map((name,i)=>[name,sets[i]])),
    $themes:[theme(d.name.trim()||'Custom','Product',[0,1,2]),theme(slug+' Default','Theme',[3,4]),theme(slug+' Inverse','Theme',[3,4,5,6])],
    $metadata:{tokenSetOrder:names}};
}
