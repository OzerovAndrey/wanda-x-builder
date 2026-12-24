import { BRANDS, type BrandId, type ThemeId } from '../lib/tokens';
import products from '../generated/products.json';

export function product(brand:BrandId,theme:ThemeId='default'){
  return {brand,theme,name:BRANDS.find(b=>b.id===brand)!.name as string,
    ...products[brand][theme],primaryText:undefined as string|undefined,gradient:true,shadow:true,border:true};
}
export type Design=ReturnType<typeof product>;
export const styles=BRANDS.map(b=>product(b.id));
export function mix(a:string,b:string,f:number) {
  const part=(s:string,i:number)=>parseInt(s.slice(i,i+2),16);
  return '#'+[1,3,5].map(i=>Math.round(part(a,i)*(1-f)+part(b,i)*f).toString(16).padStart(2,'0')).join('');
}
function luminance(hex:string) {
  const [r,g,b]=[1,3,5].map(i=>{
    const v=parseInt(hex.slice(i,i+2),16)/255;
    return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;
  });
  return r*.2126+g*.7152+b*.0722;
}
export function contrast(a:string,b:string){
  const x=luminance(a)+.05, y=luminance(b)+.05;
  return Math.max(x,y)/Math.min(x,y);
}
export function ink(hex:string){
  return luminance(hex)>.179?'#080b18':'#ffffff';
}
export function paint(d:Design, color:string) {
  const start=d.gradient?mix(color,'#ffffff',.16):color;
  const end=d.gradient?mix(color,'#000000',.14):color;
  return {start,end,fill:d.gradient?'linear-gradient(180deg, '+start+' 0%, '+end+' 100%)':color,
    text:ink(color),line:d.border?mix(color,ink(color),.32):'transparent',
    shade:d.shadow?color+'40':'transparent'};
}
