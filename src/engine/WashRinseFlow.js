/* Render-only fixture model, in metres and seconds. This cannot change
 * accessibility, inventory, or Washhouse progression. */
"use strict";
const WashRinseFlow=(()=>{
 const top=352,bottom=432,gravity=9.81,height=.66,launch=.97;
 const shut=.98,totalMs=1470,total=totalMs/1000;
 const arrival=(Math.sqrt(launch*launch+2*gravity*height)-launch)/gravity;
 const clamp=(v,max=1)=>Math.max(0,Math.min(max,v));
 const fall=t=>{const dt=clamp(Number.isFinite(t)?t:0,arrival);return dt>=arrival?1:clamp((launch*dt+gravity*.5*dt*dt)/height);};
 function sample(t){
   const seconds=clamp(Number.isFinite(t)?t:0,total);
   const head=fall(seconds),tail=fall(seconds-shut);
   const y=top+(bottom-top)*tail,h=(bottom-top)*Math.max(0,head-tail);
   const water=clamp((seconds-arrival)/.13)*clamp((shut+arrival+.16-seconds)/.16);
   return {head,tail,y,h,water};
 }
 const keyframes=()=>[...new Set([0,.023,.049,.083,.116,.150,.186,.223,.254,arrival,arrival+.12,.63,shut,shut+.045,shut+.097,shut+.151,shut+.196,shut+.234,shut+arrival,total])].sort((a,b)=>a-b).map(t=>({t,...sample(t)}));
 return Object.freeze({top,bottom,gravity,height,launch,shut,totalMs,arrival,fall,sample,keyframes});
})();
if(typeof module==="object"&&module.exports)module.exports=WashRinseFlow;
