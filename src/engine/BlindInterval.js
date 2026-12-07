"use strict";
/* Optional follow-on from the Fixed Landing tally. The shutter brace is outside the playback mechanism. */
const BlindInterval=(()=>{
 const main="blindinterval",witness="intervalshelter",home="landingwitness",key="blind-interval";
 const stops=Object.freeze([0,1,2,3,4]);
 const pins=Object.freeze([{id:"short",size:.12},{id:"fork",size:.19},{id:"long",size:.28}].map(Object.freeze));
 function edition(seed){
   const n=(Number(seed)>>>0)%18,gate=2+n%3,deck=Math.floor(n/3)%2;
   return {gate,deck,pin:pins[Math.floor(n/6)].id};
 }
 const validPin=id=>pins.some(x=>x.id===id);
 function state(raw,e){
   const phase=stops.includes(raw?.phase)?raw.phase:0,hold=raw?.hold===true&&raw?.pin===e.pin&&raw?.heldAt===e.gate;
   return {phase,hold,heldAt:hold?e.gate:null,pin:hold?e.pin:validPin(raw?.pin)?raw.pin:null,crossed:hold&&raw?.crossed===true,filed:hold&&raw?.crossed===true&&raw?.filed===true};
 }
 const session=(seed,raw)=>{const e=edition(seed);return {e,s:state(raw,e),motion:null};};
 const shutter=(t,phase=t.s.phase)=>t.s.hold?1:Math.max(0,1-Math.abs(t.e.gate-phase)*.68);
 const deck=(t,phase=t.s.phase)=>Math.max(0,1-Math.abs(t.e.deck-phase)*.54);
 const safe=t=>!t.motion&&t.s.phase===t.e.deck&&t.s.hold;
 function act(t,id,side=main){
   const s=t.s;
   if(side===witness){
     if(id==="file"&&s.crossed&&!s.filed){s.filed=true;return "file";}
     return "";
   }
   if(side!==main||t.motion)return "";
   if(id==="cross"&&safe(t)){s.crossed=true;return "cross";}
   if(id==="cross")return s.hold?"floor":"low";
   if(id==="feed"||id==="rewind"){
     const to=s.phase+(id==="feed"?1:-1);
     if(!stops.includes(to))return "end";
     t.motion={from:s.phase,to,time:0};return "motion";
   }
   if(s.hold)return "";
   if(validPin(id)){s.pin=s.pin===id?null:id;return "pin";}
   if(id!=="brace")return "";
   if(s.phase!==t.e.gate)return "low";
   if(s.pin!==t.e.pin)return "misfit";
   s.hold=true;s.heldAt=s.phase;return "braced";
 }
 function tick(t,dt){
   if(!t.motion||!(dt>0)||!Number.isFinite(dt))return false;
   const f=t.motion;
   f.time=Math.min(.44,f.time+Math.min(.1,dt));
   if(f.time<.44)return false;
   t.s.phase=f.to;t.motion=null;return true;
 }
 function draw(t){
   const f=t.motion,step=f?f.time/.44:1,phase=f?f.from+(f.to-f.from)*step*step*(3-2*step):t.s.phase;
   return {phase,gate:shutter(t,phase),deck:deck(t,phase)};
 }
 function linked(a,b,ok,t){
   if(a===main&&b===home||a===witness&&b===main)return true;
   if(a===home&&b===main)return ok===true;
   return a===main&&b===witness&&t.s.crossed&&safe(t);
 }
 return {main,witness,home,key,stops,pins,edition,session,safe,act,tick,draw,linked};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=BlindInterval;
