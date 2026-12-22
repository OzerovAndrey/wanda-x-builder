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
