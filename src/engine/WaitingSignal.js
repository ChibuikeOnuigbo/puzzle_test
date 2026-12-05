/* A protected street branch. Real playing-room edges never depend on sound. */
"use strict";
const WaitingSignal=(()=>{
 const home="porch", awning="signalawning", desk="signalbooth", street="signalstreet", key="waiting-signal";
 const owns=id=>[awning,desk,street].includes(id);
 const blocked=seed=>(Math.abs(Math.trunc(Number(seed)))||0)%2;
 const sides=Object.freeze(["left","right"]);
 const bounds=Object.freeze({idle:.22, loud:.72, threshold:.46});
 function state(raw){
   return {
     gates:[raw?.gates?.[0]===true,raw?.gates?.[1]===true],
     actor:[0,1].includes(raw?.actor)?raw.actor:null,
     crossed:raw?.crossed===true,
     met:raw?.crossed===true&&raw?.met===true,
   };
 }
 // Strength moves with the shutters' physical exposed area. Soft wall
 // attenuation still sends a little sound, but not a lure or a warning.
 function gains(s,seed){
   const shadow=blocked(seed);
   return s.gates.map((open,i)=>(open?bounds.loud:bounds.idle)*(i===shadow?.94:1));
 }
 function step(raw,seed,room,action){
   const s=state(raw);
   if(room===street&&action==="witness"&&s.crossed)return {s:{...s,met:true},event:"witness"};
   if(room===awning&&action==="cross"){
     if(s.crossed)return {s,event:"cross"};
     if(s.actor!==1-blocked(seed))return {s,event:"guard"};
     return {s:{...s,crossed:true},event:"cross"};
   }
   if(room!==desk||s.crossed)return {s,event:"none"};
   if(action===0||action===1){
     const gates=[...s.gates];gates[action]=!gates[action];
     return {s:{...s,gates},event:"shutter"};
   }
   if(action!=="ring")return {s,event:"none"};
   const heard=gains(s,seed).map(v=>v>=bounds.threshold);
   if(heard[blocked(seed)])return {s:{...s,actor:null},event:"warning"};
   if(!heard.some(Boolean))return {s,event:"muffled"};
   return {s:{...s,actor:1-blocked(seed)},event:"lure"};
 }
 function linked(a,b,on,raw){
   if(!on)return false;
   const s=state(raw);
   return (a===home&&b===awning)||(a===awning&&(b===home||b===desk||b===street&&s.crossed))||
     (a===desk&&b===awning)||(a===street&&b===awning);
 }
 return {home,awning,desk,street,key,sides,blocked,bounds,owns,state,gains,step,linked};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=WaitingSignal;
