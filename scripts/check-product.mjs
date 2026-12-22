import {readFileSync} from 'node:fs';
import {createServer} from 'vite';
import assert from 'node:assert/strict';
const vite=await createServer({server:{middlewareMode:true,hmr:false,ws:false},appType:'custom',optimizeDeps:{noDiscovery:true}});
try{
 const {makeProduct}=await vite.ssrLoadModule('/src/pages/exportProduct.ts');
 const {styles,paint,product}=await vite.ssrLoadModule('/src/pages/product.ts');
 for(const preset of styles){
   const data=JSON.parse(JSON.stringify(await makeProduct({...preset,name:'Test'})));
   const names=data.$metadata.tokenSetOrder;
   assert.equal(names.length,7);
   const sources=[preset.brand+'/core',preset.brand+'/map',preset.brand+'/custom','default/alias','default/component','inverse/alias','inverse/component'];
   sources.forEach((source,i)=>assert.deepEqual(data[names[i]],JSON.parse(readFileSync('tokens/'+source+'.json','utf8'))));
   for(const mode of ['default','inverse']){
     const draft={...product(preset.brand,mode),primary:'#123456',name:'Draft'};
     const copy=await makeProduct(draft);
     const core=copy[copy.$metadata.tokenSetOrder[0]];
     assert.equal(core[mode].accent1.value,draft.primary);
     const other=mode==='default'?'inverse':'default';
     assert.deepEqual(core[other],data[names[0]][other]);
     if(mode==='default')assert.equal(copy[copy.$metadata.tokenSetOrder[4]].btn.accent.bg.default.value,paint(draft,draft.primary).fill);
   }
   for(const theme of data.$themes.slice(1)){
     const tokens=new Map();
     function collect(tree,path=[]){
       if(tree.type && 'value' in tree){tokens.set(path.join('.'),tree.value);return}
       for(const [k,v] of Object.entries(tree)) if(typeof v==='object' && v && !k.startsWith('$'))collect(v,[...path,k]);
     }
     for(const name of Object.keys({...data.$themes[0].selectedTokenSets,...theme.selectedTokenSets}))collect(data[name]);
     const done=new Set(),pending=new Set();
     function check(path){
       if(done.has(path))return;
       assert(!pending.has(path),path);
       pending.add(path);
       for(const [,ref] of JSON.stringify(tokens.get(path)).matchAll(/\{([\w. -]+)\}/g)){
         assert(tokens.has(ref),path+' -> '+ref);check(ref);
       }
       done.add(path);pending.delete(path);
     }
     for(const path of tokens.keys())check(path);
     console.log(preset.brand,theme.name,tokens.size);
   }
 }
}finally{await vite.close()}
