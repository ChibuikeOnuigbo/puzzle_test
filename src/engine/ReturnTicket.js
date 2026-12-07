"use strict";

// A working ticket comparator. A copied dark mark looks like a hole until
// the card is held against the lamp. Only the original was actually cut.
const ReturnTicket=(()=>{
 const key="return-ticket",room="returnbench",parent="behindreturns",N=6;
 function edition(seed){
  const text=String(seed??"");
  let hash=2166136261;
  for(const c of text)hash=Math.imul(hash^c.charCodeAt(0),16777619)>>>0;
  const turn=hash%N,flip=Boolean(hash&128),position=(hash>>>16)%3;
  const perm=i=>(turn+(flip?N-i:i))%N;
  const target=[0,1,3].map(perm);
  const cards=[[0,1,3],[0,1,4],[0,2,3]].map(slots=>{
   const card=slots.map(perm);return Array.from({length:N},(_,i)=>card.includes(i));
  });
  return {die:Array.from({length:N},(_,i)=>target.includes(i)),
   cards:[0,1,2].map(i=>cards[(i+3-position)%3])};
 }
 const normalize=raw=>{
  const card=Number.isInteger(raw?.card)&&raw.card>=0&&raw.card<3?raw.card:null;
  const lit=raw?.lit===true;
  const filed=raw?.filed===true;
  return {lit,card,filed};
 };
 const matches=(s,e)=>s.card!==null&&e.cards[s.card].every((v,i)=>v===e.die[i]);
 function step(s,e,op,i){
  if(s.filed)return "";
  if(op==="lamp"){s.lit=!s.lit;return "lamp";}
  if(op==="seat"&&Number.isInteger(i)&&i>=0&&i<3){
   s.card=s.card===i?null:i;return "seat";
  }
  if(op!=="recover"||!s.lit||s.card===null)return "";
  if(!matches(s,e))return "copy";
  s.filed=true;
  return "filed";
 }
 return Object.freeze({key,room,parent,edition,normalize,matches,step});
})();
if(typeof module==="object"&&module.exports)module.exports=ReturnTicket;
