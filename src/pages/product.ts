import type { BrandId } from '../lib/tokens';

export const styles: Array<{title:string;brand:BrandId;primary:string;secondary:string;background:string;surface:string;font:string;heading:string;radius:number;pill:number;gradient:boolean;shadow:boolean;border:boolean}> = [
  { title:'Porcelain', brand:'mb', primary:'#215dda', secondary:'#7044cb', background:'#f5f7fc', surface:'#ffffff', font:'Inter', heading:'Inter', radius:10, pill:10, gradient:false, shadow:false, border:true },
  { title:'City Lights', brand:'sc', primary:'#ff4800', secondary:'#2669e8', background:'#edf3ff', surface:'#ffffff', font:'Fira Sans', heading:'Fira Sans', radius:16, pill:24, gradient:true, shadow:true, border:false },
  { title:'Neon Noir', brand:'xon', primary:'#f40084', secondary:'#17e1ff', background:'#0b1021', surface:'#161e36', font:'Inter', heading:'Inter', radius:12, pill:12, gradient:true, shadow:true, border:true },
  { title:'Candy Club', brand:'bb', primary:'#b32870', secondary:'#7643e8', background:'#fff1df', surface:'#fffaf3', font:'Open Sans', heading:'Fira Sans', radius:24, pill:30, gradient:true, shadow:true, border:true },
];
export type Design = typeof styles[number] & {name:string};
export function mix(a:string,b:string,f:number) {
  const part=(s:string,i:number)=>parseInt(s.slice(i,i+2),16);
  return '#'+[1,3,5].map(i=>Math.round(part(a,i)*(1-f)+part(b,i)*f).toString(16).padStart(2,'0')).join('');
}
export function ink(hex:string) {
  const [r,g,b]=[1,3,5].map(i=>{
    const v=parseInt(hex.slice(i,i+2),16)/255;
    return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;
  });
  return r*.2126+g*.7152+b*.0722>.179?'#080b18':'#ffffff';
}
export function paint(d:Design, color:string) {
  const start=d.gradient?mix(color,'#ffffff',.16):color;
  const end=d.gradient?mix(color,'#000000',.14):color;
  return {start,end,fill:d.gradient?'linear-gradient(180deg, '+start+' 0%, '+end+' 100%)':color,
    text:ink(color),line:d.border?mix(color,ink(color),.32):'transparent',
    shade:d.shadow?color+'40':'transparent'};
}
