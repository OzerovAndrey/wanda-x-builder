import './home-bindings.mjs';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
for(const [device,id,layout,header,footer] of [
  ['mobile','83452:218654','Layout/2xs','Header/2xs','Footer/3xs'],
  ['desktop','83624:288274','Layout/3xl','Header/2xl','Footer/xl']
]){
  const base='src/figma/home-'+device;
  const css=readFileSync(base+'.css','utf8');
  const data=readFileSync(base+'.json','utf8');
  assert(!/localhost|data:image|https?:\/\/|figd_/.test(data+css));
  const root=JSON.parse(data);
  assert.equal(root[1],layout);
  const names=[],assets=new Set();
  function visit(layer){
    if(typeof layer==='string')return;
    const [style,name,children]=layer;
    assert(css.includes('.wh'+style+'{'));
    if(name.startsWith('@')){
      assert(name.startsWith('@I'+id+';'));
      assets.add(name);
    }else names.push(name);
    children.forEach(visit);
  }
  visit(root);
  for(const name of [header,'Main Area','Slider','Navigation','Thumb/Default','Card Carousel','Card / Sport','Card / Welcome bonus',footer,device==='mobile'?'TabBar':'Sidebar/Desktop'])assert(names.includes(name),name);
  assert(names.indexOf(header)<names.indexOf('Main Area') && names.indexOf('Main Area')<names.indexOf(footer));
  console.log(layout,names.length,'layers,',assets.size,'unique Figma artwork nodes');
}

const {slots,assets}=JSON.parse(readFileSync('src/figma/home-artwork.json','utf8'));
const layouts=['mobile','desktop'].map(d=>readFileSync('src/figma/home-'+d+'.json','utf8'));
for(const [slot,name] of Object.entries(slots)){
  if(slot.startsWith('I'))assert(layouts.some(t=>t.includes('"@'+slot+'"')),slot);
  assert(assets[name],name);
}
for(const [name,asset] of Object.entries(assets)){
  assert(['icons','images'].includes(asset.src));
  const ids=['mb','sc','bb','xon'].map(b=>asset[b]);
  assert(ids.every(id=>/^\d+:\d+$/.test(id)),name);
  assert.equal(new Set(ids).size,4,name);
}
for(const name of ['mobileLogo','desktopLogo','slider-back-01-EXAMPLE','slider-front-01-EXAMPLE']){
  assert(Object.values(slots).includes(name),name);
}
console.log(Object.keys(assets).length,'artwork sets with four brand variants');
