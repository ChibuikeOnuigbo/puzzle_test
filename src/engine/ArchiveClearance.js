/* The same millimetre-scale profile drives the picture and the pass.
 * An adjustment always brings the tool back to the operator's stop. */
"use strict";
const ArchiveClearance=(()=>{
 const floor=Object.freeze([54,52,38]),rails=Object.freeze([54,52,50]),margin=5;
 const valid=v=>v===0||v===1;
 const fresh=()=>({height:[26,26],at:[0,0],felt:false,jammed:null});
 const top=(s,i)=>s.height[i]+(i===1&&s.felt?margin:0);
 const ready=(s,i)=>s.at[i]===2&&top(s,i)===floor[2]&&(i===0||s.felt);
 function operate(s,action,i,value){
   s.jammed=null;
   if(action==="height"&&valid(i)){
     if(!Number.isInteger(value)||value<24||value>54)return "invalid";
     if(s.height[i]===value)return "same";
     s.height[i]=value;s.at[i]=0;return "adjusted";
   }
   if(action==="felt"){
     s.at[1]=0;s.felt=!s.felt;
     return s.felt?"fitted":"removed";
   }
   if(action==="slide"&&valid(i)){
     if(s.at[i]===2){s.at[i]=0;return "returned";}
     const next=s.at[i]+1;
     if(top(s,i)>floor[next]){
       s.jammed={i,at:next};return "caught";
     }
     s.at[i]=next;
     if(next!==2)return "slid";
     return ready(s,i)?"contact":"loose";
   }
   if(action==="stamp"){
     if(!ready(s,0))return "bare";
     if(!s.felt)return "no-felt";
     return ready(s,1)?"done":"equipment";
   }
   return "invalid";
 }
 return Object.freeze({floor,rails,margin,fresh,top,ready,operate});
})();
if(typeof module==="object"&&module.exports)module.exports=ArchiveClearance;
