/* Matching angular travel on an open train; the idler changes sign, never the ratio. */
"use strict";
const DutyGear=(()=>{
 const room="dutygear",home="unplayednote",key="duty-gear",teeth=Object.freeze([8,12,16]),TAU=Math.PI*2;
 const pairs=Object.freeze(teeth.flatMap(a=>teeth.filter(b=>b!==a).map(b=>Object.freeze([a,b]))));
 const linked=(a,b,ready)=>a===room&&b===home||a===home&&b===room&&ready===true;
 const output=(a,b,idler)=>teeth.includes(a)&&teeth.includes(b)&&a!==b?(idler?1:-1)*24*a/b:0;
 const match=(s,e)=>output(s.driver,s.output,s.idler)===e.target;
 const edition=seed=>{
   const n=(Number(seed)>>>0)%12,[driver,driven]=pairs[Math.floor(n/2)],idler=!!(n%2);
   return Object.freeze({target:output(driver,driven,idler)});
 };
 function restored(raw,e){
   const driver=teeth.includes(raw?.driver)?raw.driver:null,
     out=teeth.includes(raw?.output)&&raw.output!==driver?raw.output:null,
     hand=teeth.includes(raw?.hand)&&raw.hand!==driver&&raw.hand!==out?raw.hand:null;
   const s={driver,output:out,hand,idler:raw?.idler===true,latch:false,filed:false,last:0};
   const amount=output(driver,out,s.idler);
   if(amount&&raw?.last===amount)s.last=amount;
   s.latch=match(s,e)&&s.last===e.target&&raw?.latch===true;
   s.filed=s.latch&&raw?.filed===true;
   return s;
 }
 const session=(seed,raw)=>{const e=edition(seed);return {e,s:restored(raw,e),motion:null};};
 function act(t,id){
   const s=t.s;
   if(t.motion||s.filed)return "";
   if(id==="take"&&s.latch){s.filed=true;return "filed";}
   if(s.latch)return "";
   if(id==="hand"){if(s.hand!==null){s.hand=null;return "changed";}return "";}
   if(/^gear-(8|12|16)$/.test(id)){
     const n=Number(id.split("-")[1]);if(n===s.driver||n===s.output)return "";
     s.hand=s.hand===n?null:n;return "changed";
   }
   if(id==="driver"||id==="output"){
     if(s.hand===null&&s[id]===null)return "";
     const previous=s[id];s[id]=s.hand;s.hand=previous;s.last=0;return "changed";
   }
   if(id==="idler"){s.idler=!s.idler;s.last=0;return "changed";}
   if(id!=="crank")return "";
   const amount=output(s.driver,s.output,s.idler);
   if(!amount)return "missing";
   s.last=0;t.motion={amount,time:0,length:1.15};return "moving";
 }
 const turns=t=>t.motion?t.motion.time/t.motion.length:t.s.last?1:0;
 function pose(t){
   const s=t.s,k=turns(t),amount=output(s.driver,s.output,s.idler),from=TAU*k;
   return {input:from,output:(s.idler?0:Math.PI+(s.output?Math.PI/s.output:0))+from*amount/24,
     idler:Math.PI+Math.PI/10-from*(s.driver||0)/10,index:s.last||amount*k};
 }
 function tick(t,seconds){
   const m=t.motion;
   if(!m||!Number.isFinite(seconds)||seconds<=0)return "";
   m.time=Math.min(m.length,m.time+Math.min(seconds,.085));
   if(m.time<m.length)return "";
   t.s.last=m.amount;t.motion=null;
   if(t.s.last===t.e.target){t.s.latch=true;return "latch";}
   return "miss";
 }
 return {room,home,key,teeth,output,edition,linked,restored,session,act,pose,tick};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=DutyGear;
