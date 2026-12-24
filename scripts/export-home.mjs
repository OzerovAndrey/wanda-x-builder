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
const missing=[];
for(const id of ids)try{await access(path(id))}catch{missing.push(id)}
while(missing.length){
  const batch=missing.splice(0,32);
  const query=new URLSearchParams({ids:batch.join(','),format:'png',scale:'2',use_absolute_bounds:'true'});
  const response=await fetch('https://api.figma.com/v1/images/3MbdWPLOGBjBj92Y3EnPYN?'+query,{headers:{'X-Figma-Token':process.env.FIGMA_TOKEN}});
  if(!response.ok)throw Error('Figma HTTP '+response.status+'; rerun to resume');
  const {images}=await response.json();
  while(batch.length)await Promise.all(batch.splice(0,5).map(async id=>{
    if(!images[id])throw Error('Missing Figma image '+id);
    const res=await fetch(images[id]);
    if(!res.ok || !res.headers.get('content-type')?.startsWith('image/png'))throw Error('Failed PNG '+id);
    await writeFile(path(id),new Uint8Array(await res.arrayBuffer()));
  }));
  console.log(missing.length,'remaining');
}
