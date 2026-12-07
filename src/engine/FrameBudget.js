/* Hysteresis for low-resolution world buffers only. No gameplay clock,
 * target position or animation time depends on the chosen resolution. */
"use strict";
const FrameBudget=(()=>{
 const scales=Object.freeze([1,.84,.70,.60]);
 function create(){
   let index=0,slow=0,good=0,rest=0;
   function sample(elapsed,active=true){
     if(!active||!Number.isFinite(elapsed)||elapsed<=0||elapsed>900){
       slow=good=0;return null;
     }
     rest=Math.max(0,rest-elapsed);
     if(elapsed>48){slow++;good=0;}
     else if(elapsed<25){good++;slow=Math.max(0,slow-2);}
     else{good=Math.max(0,good-2);slow=Math.max(0,slow-1);}
     if(rest>0)return null;
     if(slow>=8&&index<scales.length-1){
       index++;slow=good=0;rest=850;return scales[index];
     }
     if(good>=100&&index>0){
       index--;good=slow=0;rest=2200;return scales[index];
     }
     return null;
   }
   return {sample,current:()=>scales[index]};
 }
 return {create};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=FrameBudget;
