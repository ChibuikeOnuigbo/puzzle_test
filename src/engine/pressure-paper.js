"use strict";
const PressurePaper = (() => {
const seams = ["round", "ragged", "needle", "elbow", "split", "long", "tooth"];
const SOURCE = "weight-of-paper";
const ITEMS = Object.freeze(["foil","shoe"]);
const PLACES = Object.freeze(["reference","statements","letter"]);
const wrap=(n,k)=>((n%k)+k)%k;
function edition(seed) {
 const key=Number.isSafeInteger(seed)?seed:0;
 const seamsOrdered=Array.from({length:4},(_,i)=>seams[wrap(key+i*2,seams.length)]);
 const t=wrap(Math.floor(key/7),3);
 // A physical sheet has left/right tear shapes in room orientation.
 // A sheet picked up upside down reverses both edges, not just a label.
 const pages=Array.from({length:3},(_,i)=>{
  const place=PLACES[(i+t)%3], flipped=wrap(Math.floor(key/(3**i)),2)===1;
  const left=seamsOrdered[i],right=seamsOrdered[i+1];
  return {place, left:flipped?right:left, right:flipped?left:right, inked:i===1};
 });
 return {pages,start:seamsOrdered[0],end:seamsOrdered[3],mark:seams[wrap(Math.floor(key/4)+1,seams.length)]};
}
function fresh(){return {seen:[],held:[],fitted:[],order:[],flip:{},lamp:"face",clamped:false,slips:0,jammed:false,filed:false};}
function clean(raw) {
 const s=fresh();if(!raw||typeof raw!=="object")return s;
 for(const k of ["clamped","jammed","filed"])s[k]=raw[k]===true;
 s.lamp=raw.lamp==="side"?"side":"face";
 s.seen=[SOURCE,...PLACES].filter(p=>Array.isArray(raw.seen)&&raw.seen.includes(p));
 s.held=ITEMS.filter(p=>Array.isArray(raw.held)&&raw.held.includes(p));
 s.fitted=ITEMS.filter(p=>s.held.includes(p)&&Array.isArray(raw.fitted)&&raw.fitted.includes(p));
 const ord=Array.isArray(raw.order)?raw.order.filter(p=>PLACES.includes(p)&&s.seen.includes(p)):[];
 s.order=[...new Set(ord)].slice(0,3);
 for(const place of PLACES)s.flip[place]=raw.flip?.[place]===true;
 s.slips=Number.isSafeInteger(raw.slips)?Math.min(3,Math.max(0,raw.slips)):0;
 if(s.fitted.length<2||s.order.length!==3)s.clamped=false;
 return s;
}
function fits(e,s){
 if(s.order.length!==3)return false;
 let seam=e.start;
 for(const p of s.order){
   const page=e.pages.find(g=>g.place===p);if(!page)return false;
   const [left,right]=s.flip[p]?[page.right,page.left]:[page.left,page.right];
   if(left!==seam)return false;
   seam=right;
 }
 return seam===e.end;
}
function reduce(e,raw,action,value){
 const s=clean(raw),next={...s,seen:[...s.seen],held:[...s.held],fitted:[...s.fitted],order:[...s.order],flip:{...s.flip}};
 if(s.filed)return {state:s,notice:"kept"};
 if(s.jammed&&action!=="release")return {state:s,notice:"lift clamp"};
 if(action==="inspect"&&[SOURCE,...PLACES].includes(value)&&!s.seen.includes(value))next.seen.push(value);
 else if(action==="take"&&ITEMS.includes(value)&&!s.held.includes(value))next.held.push(value);
 else if(action==="place"&&PLACES.includes(value)&&s.seen.includes(value)&&!s.clamped&&!s.order.includes(value))next.order.push(value);
 else if(action==="remove"&&!s.clamped)next.order=s.order.filter(p=>p!==value);
 else if(action==="flip"&&s.order.includes(value)&&!s.clamped)next.flip[value]=!s.flip[value];
 else if(action==="lamp")next.lamp=s.lamp==="side"?"face":"side";
 else if(action==="fit"&&s.held.includes(value)&&!s.fitted.includes(value)&&!s.clamped)next.fitted.push(value);
 else if(action==="clamp"&&s.fitted.length===2&&s.order.length===3)next.clamped=true;
 else if(action==="release"){next.clamped=false;next.jammed=false;next.slips=0;}
 else if(action==="press"){
  if(!s.seen.includes(SOURCE)||s.lamp!=="side"||!s.clamped||s.order.length!==3)return {state:s,notice:"no impression"};
  if(fits(e,s)){next.filed=true;return {state:next,notice:"original impression"};}
  next.slips+=1;next.jammed=next.slips===3;return {state:next,notice:next.jammed?"lift clamp":"seam does not meet"};
 }
 return {state:next,notice:"placed"};
}
return {edition,fresh,clean,fits,reduce,SOURCE,ITEMS,PLACES};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=PressurePaper;
