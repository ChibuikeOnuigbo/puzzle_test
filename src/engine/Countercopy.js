/* Coarse paper and ink model for the House’s letter copying press.
 * All distances are in bed units; this is a tactile puzzle, not a craft guide. */
"use strict";
const Countercopy=(()=>{
 const room="countercopy",bay="copywash",home="dutygear",key="countercopy";
 const ids=Object.freeze([0,1,2]);
 const stocks=Object.freeze([
  Object.freeze({name:"ribbed tissue",wick:.76,marks:"parallel ridges"}),
  Object.freeze({name:"laid tissue",wick:1,marks:"crosshatched ridges"}),
  Object.freeze({name:"felted tissue",wick:1.28,marks:"felt stipple"})
 ]);
 const dampness=Object.freeze([.72,1,1.31]);
 const roller=Object.freeze([.76,1,1.30]);
 const owns=id=>id===room||id===bay;
 const linked=(a,b,enabled)=>a===home&&b===room&&enabled===true||a===room&&(b===home||b===bay)||a===bay&&b===room;
 const fold=(v,n)=>((v%n)+n)%n;
 const choose=(xs,i)=>xs[fold(i,xs.length)];
 function imprint(e,stock,wet,load){
  if(!ids.includes(stock)||!ids.includes(wet)||!ids.includes(load))return null;
  const w=dampness[wet]*stocks[stock].wick*e.humidity;
  const p=roller[load]*e.spring;
  return {reach:22*w,edge:17*p,bleed:w*p,stock,wet,load};
 }
 function edition(seed){
  let n=Math.imul((Number(seed)>>>0)^0x788f37c3,0x9e3779b1)>>>0;
  const stock=n%3, wet=Math.floor(n/3)%3, load=Math.floor(n/9)%3;
  const e={humidity:choose([.94,1.025,1.075],Math.floor(n/27)),spring:choose([.94,1.07],Math.floor(n/81)),stock};
  const {reach,edge}=imprint(e,stock,wet,load);
  return {...e,reach,edge};
 }
 function verdict(e,p){
  if(!p)return "empty";
  if(p.stock!==e.stock)return "stock";
  if(p.reach<e.reach-.73)return "dry";
  if(p.reach>e.reach+.73)return "washed";
  if(p.edge<e.edge-.65)return "pale";
  if(p.edge>e.edge+.65)return "crushed";
  return "copy";
 }
 function restore(raw,e){
  const stock=ids.includes(raw?.stock)?raw.stock:null, wet=ids.includes(raw?.wet)?raw.wet:0,load=ids.includes(raw?.load)?raw.load:0;
  const copy=raw?.copy===true&&verdict(e,imprint(e,stock,wet,load))==="copy";
  return {stock,wet,load,copy,read:copy&&raw?.read===true};
 }
 function act(s,e,verb,v){
  if(verb==="flip"&&s.copy&&!s.read){s.read=true;return "read";}
  if(s.copy)return "";
  if(verb==="stock"&&ids.includes(v)&&v!==s.stock){s.stock=v;return "stock";}
  if(verb==="wet"&&ids.includes(v)&&v!==s.wet){s.wet=v;return "wet";}
  if(verb==="load"&&ids.includes(v)&&v!==s.load){s.load=v;return "load";}
  if(verb==="pull"){
   const r=verdict(e,imprint(e,s.stock,s.wet,s.load));
   if(r==="copy")s.copy=true;
   return r==="stock"?"surface":r;
  }
  return "";
 }
 return {room,bay,home,key,ids,owns,linked,edition,restore,imprint,verdict,act,stocks,dampness,roller};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=Countercopy;
