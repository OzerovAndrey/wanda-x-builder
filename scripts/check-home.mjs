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

// Fail if a product accidentally points at a different brand's Home.
const homes=JSON.parse(readFileSync('src/figma/product-homes.json','utf8'));
const rules=readFileSync('src/figma/product-homes.css','utf8').trim().split('\n');
const bindings=JSON.parse(readFileSync('src/figma/home-bindings.json','utf8'));
const frames={mb:[92256,92257],sc:[141445,141446],bb:[145208,145209],xon:[150090,150091]};
for(const [brand,ids] of Object.entries(frames)){
  for(const [index,device] of ['mobile','desktop'].entries()){
    const {frame,tree}=homes[brand][device];
    assert.equal(frame,'89669:'+ids[index]);
    const art=new Set(),parts=[];
    function check([hook,name,children,rule]){
      assert(rules[rule]?.startsWith('.wx-home .ph'+rule+'{'),name+' style '+rule);
      const [part,node]=name.split('@');
      if(node){
        assert(node.startsWith('I'+frame+';'),node);
        art.add(node);
      }
      if(part==='Button')assert(bindings[device][hook]?.['data-variant-id']);
      if(part)parts.push(part);
      for(const child of children)if(Array.isArray(child))check(child);
    }
    check(tree);
    const sequence=index?['Layout/3xl','Sidebar/Desktop','Header/2xl','Main Area','Main Banner','Slider','Navigation','Thumb/Default','Card / Welcome bonus','Card Carousel','Footer/xl']:
      ['Layout/2xs','TabBar','Header/2xs','Main Area','Slider','Navigation','Thumb/Default','Card / Welcome bonus','Card Carousel','Footer/3xs'];
    let cursor=-1;
    for(const part of sequence){
      cursor=parts.indexOf(part,cursor+1);
      assert(cursor>=0,brand+' '+device+' '+part);
    }
    assert(art.size>=(index?180:120));
    assert(!/data:image|https?:|figd_/.test(JSON.stringify(tree)+rules.join('')));
    console.log(brand,device,frame,art.size,'artwork nodes');
  }
}
