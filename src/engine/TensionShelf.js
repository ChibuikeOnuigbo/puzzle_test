/* The ceiling keeper follows the loaded thread, not a UI guess or the cursor. */
"use strict";
const TensionShelf=(()=>{
 const room="tensionshelf",home="backlitalibi",key="tension-shelf";
 const slots=Object.freeze([0,1,2]);
 const perch=[644,269],decoys=[[385,235],[793,231],[1015,263]],cover=[292,590],rail=[635,607],shelf=[909,515];
 const edition=seed=>({sound:(Number(seed)>>>0)%3});
 const linked=(a,b,ok)=>a===room&&b===home||a===home&&b===room&&ok===true;
 function restore(raw,e){
   const rod=raw?.rod===true,attached=rod&&raw?.attached===e.sound?e.sound:null,latched=attached!==null&&raw?.latched===true;
   return {rod,attached,latched,filed:latched&&raw?.filed===true};
 }
 const session=(seed,raw)=>{
   const e=edition(seed),state=restore(raw,e);
   return {e,state,place:0,actor:state.latched?decoys[e.sound].slice():perch.slice(),motion:null,steps:0};
 };
 function action(t,id){
   const s=t.state;
   if(t.motion)return "";
   if(id==="rod"&&!s.rod&&t.place===0){s.rod=true;return "rod";}
   if(id==="back"){t.place=0;return "cover";}
   if(s.filed)return "";
   if(s.rod&&t.place===0&&!s.latched&&/^line-[0-2]$/.test(id)){
     const n=Number(id.at(-1));if(n!==t.e.sound){s.attached=null;return "loose";}
     s.attached=n;return "attached";
   }
   if(id==="release"&&s.attached===t.e.sound&&!s.latched&&t.place===0){
     t.motion={kind:"lure",time:0,length:1.28,from:t.actor.slice(),to:decoys[s.attached]};
     return "lured";
   }
   if(id==="cross"&&t.place===0){
     t.motion={kind:s.latched?"cross":"catch",time:0,length:s.latched?.77:1.08,from:t.actor.slice(),to:s.latched?t.actor.slice():[571,390]};
     return "stepping";
   }
   if(id==="reach"&&t.place===1&&s.latched){
     t.motion={kind:"reach",time:0,length:.62,from:t.actor.slice(),to:t.actor.slice()};
     return "stepping";
   }
   if(id==="take"&&t.place===2&&s.latched){s.filed=true;t.place=0;return "filed";}
   return "";
 }
 const lerp=(a,b,t)=>a+(b-a)*t;
 const eased=t=>t*t*(3-2*t);
 const lerp2=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];
 function player(t){
   const m=t.motion;
   if(!m||m.kind==="lure")return [cover,rail,shelf][t.place].slice();
   const u=m.time/m.length;
   if(m.kind==="catch"){const q=u<.54?u/.54:(1-u)/.46;return lerp2(cover,rail,eased(q)*.62);}
   return m.kind==="reach"?lerp2(rail,shelf,eased(u)):lerp2(cover,rail,eased(u));
 }
 function tick(t,dt){
   const m=t.motion;
   if(!m||!Number.isFinite(dt)||dt<=0)return "";
   m.time=Math.min(m.length,m.time+Math.min(.085,dt));
   const p=m.time/m.length;
   const next=m.kind==="catch"?lerp2(m.from,m.to,eased(p<.65?p/.65:(1-p)/.35)):lerp2(m.from,m.to,eased(p));
   t.steps+=Math.hypot(next[0]-t.actor[0],next[1]-t.actor[1]);t.actor=next;
   if(m.time<m.length)return "";
   t.motion=null;
   if(m.kind==="lure"){t.state.latched=true;return "held";}
   if(m.kind==="catch"){t.place=0;return "caught";}
   t.place=m.kind==="reach"?2:1;return m.kind;
 }
 return {room,home,key,slots,perch,decoys,cover,rail,shelf,edition,linked,restore,session,action,player,tick};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=TensionShelf;
