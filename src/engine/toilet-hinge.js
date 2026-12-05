/* Horizontal rear hinge seen straight on. Orthographic projection transforms
   only depth/height; there is no screen-space sideways shear. */
"use strict";
const ToiletHinge=(()=>{
 const OPEN=Math.PI*102/180, LIFT=2, MS=280;
 const clamp=t=>Math.max(0,Math.min(1,t));
 const ease=t=>t*t*(3-2*t);
 const pitch=(from,to,fraction)=>from+(to-from)*ease(clamp(fraction));
 const vertical=angle=>Math.cos(angle)-LIFT*Math.sin(angle);
 const frame=(from,to,elapsed)=>vertical(pitch(from,to,elapsed/MS));
 function track(from,to,elapsed){
  const start=clamp(elapsed/MS);
  const remaining=1-start;
  const sample=t=>vertical(pitch(from,to,t));
  if(remaining<=0)return {initial:sample(1),remaining:0,values:[],keys:[]};
  const tail=Array.from({length:16},(_,i)=>(i+1)/16).filter(t=>t>start);
  return {initial:sample(start),remaining:remaining*MS,values:[sample(start),...tail.map(sample)],
    keys:[0,...tail.map(t=>(t-start)/remaining)]};
 }
 return {OPEN,MS,pitch,vertical,frame,track};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=ToiletHinge;
