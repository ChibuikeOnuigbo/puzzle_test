/* One real silhouette cast from the player’s chosen floor position. */
"use strict";
const BorrowedOutline=(()=>{
 const room="outlineward",wash="outlinemount",home="unplayednote",key="borrowed-outline";
 const owns=id=>id===room||id===wash;
 const linked=(a,b,enabled)=>a===home&&b===room&&enabled===true||a===room&&(b===home||b===wash)||a===wash&&b===room;
 const zScreen=4.42,width=2.77,height=2.64;
 const lamps=Object.freeze([-1,1].map(hand=>Object.freeze({x:hand*.96,y:1.52,z:.70})));
 const slabs=Object.freeze([1.55,2.35,3.15].flatMap(z=>[-.76,0,.76].map(x=>Object.freeze({x,y:0,z}))));
 const proj=(lamp,p)=>{
  const t=(zScreen-lamp.z)/(p.z-lamp.z);
  return {x:lamp.x+(p.x-lamp.x)*t,y:lamp.y+(p.y-lamp.y)*t,t};
 };
 function shadeAt(s,low,i){
  const l=lamps[i];if(!l||!s||s.z<=l.z+.007||s.z>=zScreen)return null;
  const h=low?1.24:1.69,k=low?.84:1;
  const p=(x,y,z=0)=>proj(l,{x:s.x+x,y,z:s.z+z});
  // The wrist rests on the waist apron, the other arm hangs down. It is
  // the same avatar outline in both heights, not hand-placed screen art.
  const head=p(low?.032:0,h,-.022),hand=p(.31*k,h-.41,.085);
  const body=[p(-.095,h-.08),p(-.235*k,h-.21),p(-.262*k,h-.55),p(-.15*k,h-.60),
   p(-.16*k,.36),p(-.09*k,0),p(.145*k,0),p(.154*k,.38),p(.196*k,h-.52),hand,
   p(.31*k,h-.32,.046),p(.211*k,h-.193),p(.082,h-.08)];
  return {head,hand,body};
 }
 const shade=(slot,low,i)=>shadeAt(slabs[slot],low,i);
 const valid=p=>Math.abs(p.x)<width-.19&&p.y>.19&&p.y<height-.19;
 const delta=(a,b)=>Math.max(Math.abs(a.head.x-b.head.x),Math.abs(a.head.y-b.head.y),
   Math.abs(a.hand.x-b.hand.x),Math.abs(a.hand.y-b.hand.y));
 const options=[0,1].flatMap(i=>slabs.flatMap((_,slot)=>[false,true].map(low=>({i,slot,low,p:shade(slot,low,i)}))));
 const real=options.filter(x=>valid(x.p.head)&&valid(x.p.hand)&&options.every(o=>o===x||delta(o.p,x.p)>.14));
 const edition=seed=>{
  const n=(Math.imul((Number(seed)>>>0)^0x367221ad,0x9e3779b1)>>>0);
  const o=real[n%real.length];
  return {head:{x:o.p.head.x,y:o.p.head.y},hand:{x:o.p.hand.x,y:o.p.hand.y}};
 };
 const match=(s,e)=>{
  const i=s.mask===1?0:s.mask===2?1:null;
  return i!==null&&delta(shade(s.slot,s.low,i),e)<.035;
 };
 function restore(raw,e){
  const s={slot:Number.isInteger(raw?.slot)&&slabs[raw.slot]?raw.slot:4,low:raw?.low===true,
   mask:Number.isInteger(raw?.mask)&&raw.mask>=0&&raw.mask<=3?raw.mask:3,open:false,filed:false};
  s.open=raw?.open===true&&match(s,e);s.filed=s.open&&raw?.filed===true;return s;
 }
 function act(s,e,id,val){
  if(id==="file"&&s.open&&!s.filed){s.filed=true;return "filed";}
  if(s.open)return "";
  if(id==="walk"&&Number.isInteger(val)&&slabs[val]&&val!==s.slot){s.slot=val;return "move";}
  if(id==="posture"){s.low=!s.low;return "stance";}
  if(id==="lamp"&&Number.isInteger(val)&&lamps[val]){s.mask=s.mask^(1<<val);return "light";}
  if(id==="shutter"){
   if(!match(s,e))return "wrong";
   s.open=true;return "open";
  }
  return "";
 }
 return {room,wash,home,key,owns,linked,zScreen,width,height,lamps,slabs,proj,shade,shadeAt,edition,restore,act,match};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=BorrowedOutline;
