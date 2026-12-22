// Derive bindings from the packed Home instances. Run after pack-home.py.
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>readFileSync('src/'+p,'utf8');
const {catalog}=JSON.parse(read('figma/catalog.json'));
const sets=new Map(Object.entries(catalog).flatMap(([page,sets])=>sets.map(s=>[s.title,page])));
sets.set('Progress/Linear','progress');
const tokens=new Map(Object.values(JSON.parse(read('generated/catalog.json'))).flat().map(({name})=>[name.replaceAll('-',''),name]));
const bindings={pages:{},tokens:{},mobile:{},desktop:{}};
for(const device of ['mobile','desktop']){
  const css=read('figma/home-'+device+'.css');
  const styles=css.split('\n');
  for(const [,name] of css.matchAll(/var\(--home-([\w-]+)/g)){
    const token=tokens.get(name.replaceAll('-',''));
    if(token)bindings.tokens[name]=token;
  }
  function visit([id,name,children]){
    if(sets.has(name))bindings.pages[name]=sets.get(name);
    if(name==='Button'){
      const rule=styles[id];
      const size=rule.match(/btn-borderradius-(sm|md|lg)/)?.[1]||'lg';
      const variant=rule.includes('btn-accent-contrast')?'static':rule.match(/--home-btn-(accent|secondary|primary|text)-/)?.[1]||'accent';
      const layout=Object.fromEntries([...rule.matchAll(/[;{](width|flex|flex-shrink|position|top|right|left|bottom|translate|min-width):([^;}]+)/g)]
        .map(([,k,v])=>[k.replace(/-(.)/g,(_,s)=>s.toUpperCase()),v]));
      const iconOnly=children[0][1]!=='Wrapper';
      const disabled=rule.includes('-disabled');
      const match=catalog.button[0].options.find(({props:p})=>
        p.Size===size&&p.Variant.toLowerCase()===variant&&p.State===(disabled?'Disabled':'Default')&&
        p['Only Icon']===(iconOnly?'True':'False'));
      assert(match,device+' button '+id+' is missing from Components');
      bindings[device][id]={size,variant,layout,disabled,'data-variant-id':match.id};
    }
    for(const child of children)if(Array.isArray(child))visit(child);
  }
  visit(JSON.parse(read('figma/home-'+device+'.json')));
}
const output=JSON.stringify(bindings,null,2)+'\n';
if(!process.argv.includes('--write'))assert.equal(read('figma/home-bindings.json'),output,'Run node scripts/home-bindings.mjs --write');
else writeFileSync('src/figma/home-bindings.json',output);
console.log(new Set(Object.values(bindings.pages)).size,'catalog pages,',Object.keys(bindings.pages).length,'Home parts,',Object.keys(bindings.tokens).length,'shared token bindings');
