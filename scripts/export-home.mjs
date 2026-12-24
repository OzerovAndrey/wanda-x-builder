import {readFile,mkdir,writeFile,access} from 'node:fs/promises';
const homes=JSON.parse(await readFile('src/figma/product-homes.json','utf8'));
const ids=new Set();
function visit(layer){
  if(typeof layer==='string')return;
  const id=layer[1].split('@')[1];
  if(id)ids.add(id);
  layer[2].forEach(visit);
}
for(const brand of Object.values(homes))for(const layout of Object.values(brand))visit(layout.tree);
const path=id=>'src/home-art/'+id.replaceAll(':','_').replaceAll(';','-')+'.png';
if(!ids.size || [...ids].some(id=>!/^I?\d+:\d+(;\d+:\d+)*$/.test(id)))throw Error('Unexpected artwork IDs');
console.log(ids.size,'unique Home images');
if(!process.env.FIGMA_TOKEN)throw Error('Set FIGMA_TOKEN for the export only');
await mkdir('src/home-art',{recursive:true});
const {assets,slots}=JSON.parse(await readFile('src/figma/home-artwork.json','utf8'));
const aliases=new Map(Object.entries(slots).map(([id,name])=>[id.slice(id.indexOf(';')),name]));
const todo=new Set(ids);
for(const id of ids)try{await access(path(id));todo.delete(id)}catch{}
const sources={images:'9Pp8g8zwll0en8ymuogOnH',icons:'xLqv6Ivl9TtRuJYdKRJ502',home:'3MbdWPLOGBjBj92Y3EnPYN'};
async function exportBatch(source,entries){
  const groups=Map.groupBy(entries.filter(([id])=>todo.has(id)),entry=>entry[1]);
  const keys=[...groups.keys()];
  while(keys.length){
    const batch=keys.splice(0,40);
    const query=new URLSearchParams({ids:batch.join(','),format:'png',scale:'2',use_absolute_bounds:'true'});
    const response=await fetch('https://api.figma.com/v1/images/'+sources[source]+'?'+query,{headers:{'X-Figma-Token':process.env.FIGMA_TOKEN}});
    if(!response.ok){console.log('Export HTTP',response.status);break}
    const {images}=await response.json();
    const available=batch.filter(key=>images[key]);
    if(source==='home' && !available.length && batch[0].startsWith('I'))break;
    while(available.length)await Promise.all(available.splice(0,5).map(async key=>{
      const res=await fetch(images[key]).catch(()=>null);
      if(!res?.ok || !res.headers.get('content-type')?.startsWith('image/png'))return;
      const png=new Uint8Array(await res.arrayBuffer());
      for(const [id] of groups.get(key)){
        await writeFile(path(id),png);
        todo.delete(id);
      }
    }));
  }
  console.log('Remaining Home images:',todo.size);
}
const libraries={images:[],icons:[]};
function mapLayer(layer,brand,device,parent){
  if(typeof layer==='string')return;
  const [name,id]=layer[1].split('@');
  const asset=assets[name==='Logo'?device+'Logo':name]||assets[aliases.get(id?.slice(id.indexOf(';')))]||parent;
  if(id && asset?.[brand])libraries[asset.src].push([id,asset[brand]]);
  for(const child of layer[2])mapLayer(child,brand,device,asset);
}
for(const [brand,layouts] of Object.entries(homes))
  for(const [device,layout] of Object.entries(layouts))mapLayer(layout.tree,brand,device);
await exportBatch('home',[...todo].map(id=>[id,id]));
for(const source of ['images','icons'])await exportBatch(source,libraries[source]);
await exportBatch('home',[...todo].map(id=>[id,id.split(';').at(-1)]));
if(todo.size===ids.size)throw Error('No Home artwork available');

// Keep Dynamic Icons separate from Home instance renders and their placeholders.
const sidebar=JSON.parse(await readFile('src/figma/sidebar-icons.json','utf8'));
const icons=[];
for(const name of Object.values(sidebar))for(const brand of Object.keys(homes)){
  const node=assets[name][brand];
  if(!node || assets[name].src!=='icons')throw Error('Missing sidebar icon '+name+' '+brand);
  const key='icons_'+node;
  try{await access(path(key))}catch{todo.add(key);icons.push([key,node])}
}
await exportBatch('icons',icons);
console.log('Missing sidebar icons:',icons.filter(([key])=>todo.has(key)).length);
