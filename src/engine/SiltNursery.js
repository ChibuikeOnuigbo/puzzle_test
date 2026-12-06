/* The keeper of the drowned nursery follows an actual dry channel. */
"use strict";
const SiltNursery=(()=>{
 const room="siltnursery",home="lowercistern",key="silt-nursery";
 const mod=n=>(n%3+3)%3,feeds=Object.freeze([-1,0,1]);
 const x=Object.freeze([264,494,735,942]),y=Object.freeze([321,409,497]);
 function edition(seed){
   const n=(Number(seed)>>>0)%12,origin=n%3,dry=mod(origin+1+Math.floor(n/3)%2),spindle=mod(dry+1+Math.floor(n/6));
   return Object.freeze({origin,dry,spindle});
 }
 function restore(raw,e){
   const gate=id=>feeds.includes(raw?.[id])?raw[id]:0,cloth=raw?.cloth===true;
   const a=gate("a"),b=gate("b"),capable=e&&mod(e.origin+a)===e.dry&&mod(e.dry+b)===e.spindle;
   const out=cloth&&capable===true&&raw?.out===true;
   return {a,b,cloth,out,filed:out&&raw?.filed===true};
 }
 const linked=(a,b,available)=>a===room&&b===home||a===home&&b===room&&available===true;
 const session=(seed,raw)=>{const e=edition(seed);return {e,s:restore(raw,e),motion:null};};
 const path=t=>{const {e,s}=t,m=mod(e.origin+s.a);return {entry:e.origin,mid:m,final:mod(m+s.b),wet:m!==e.dry};};
 function act(t,id){
   const s=t.s;
   if(t.motion||s.filed)return "";
   if(id==="cloth"&&!s.cloth){s.cloth=true;return "cloth";}
   if(id==="take"&&s.out){s.filed=true;return "filed";}
   if(s.out)return "";
   if(id==="a"||id==="b"){s[id]=s[id]===1?-1:s[id]+1;return "gate";}
   if(id!=="lift")return "";
   if(!s.cloth)return "bright";
   const p=path(t);
   t.motion={...p,seconds:0,length:p.wet?1.28:2.05,success:!p.wet&&p.final===t.e.spindle};
   return "start";
 }
 function position(t){
   const m=t.motion,tile=(i,lane)=>[x[i],y[lane]];
   if(!m)return t.s.out?tile(3,t.e.spindle):tile(0,t.e.origin);
   const a=tile(0,m.entry),b=tile(1,m.mid),c=tile(2,m.final),d=tile(3,m.final);
   const lerp=(a,b,q)=>{
     const u=1-q,px=3*u*u*q*.36+3*u*q*q*.62+q*q*q,py=q*q*(3-2*q);
     return [a[0]+(b[0]-a[0])*px,a[1]+(b[1]-a[1])*py];
   };
   const q=m.seconds/m.length;
   if(m.wet)return lerp(a,b,q<.55?q/.55*.93:(1-q)/.45*.93);
   if(!m.success){const u=q<.54?q/.54:(1-q)/.46;return u<.49?lerp(a,b,u/.49):lerp(b,c,(u-.49)/.51);}
   if(q<.34)return lerp(a,b,q/.34);
   if(q<.73)return lerp(b,c,(q-.34)/.39);
   return lerp(c,d,(q-.73)/.27);
 }
 function tick(t,dt){
   const m=t.motion;
   if(!m||!Number.isFinite(dt)||dt<=0)return "";
   m.seconds=Math.min(m.length,m.seconds+Math.min(.08,dt));
   if(m.seconds<m.length)return "";
   t.motion=null;
   if(m.success){t.s.out=true;return "open";}
   return m.wet?"wet":"blind";
 }
 return {room,home,key,x,y,feeds,edition,restore,linked,session,path,act,position,tick};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=SiltNursery;
