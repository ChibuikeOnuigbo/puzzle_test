/* Two rays meet the same shelf. The screen needs to stop only the higher one. */
"use strict";
const LowShelf=(()=>{
 const home="hdproof",loft="sightloft",shelf="lowshelf",key="low-shelf";
 const rails=Object.freeze([34,50,66]);
 const slot=n=>Number.isInteger(n)&&n>=0&&n<3;
 const own=r=>r===loft||r===shelf;
 const linked=(a,b,open)=>open===true&&((a===home||a===shelf)&&b===loft||a===loft&&(b===home||b===shelf));
 function edition(seed){
   const n=Math.imul((Number(seed)>>>0)^0x70c0fd71,0x9e3779b1)>>>0;
   return {clerk:[18,50,82][n%3],order:(n>>>8)%3};
 }
 function restore(raw){
   return {rail:slot(raw?.rail)?raw.rail:null,low:raw?.low===true,kept:raw?.kept===true};
 }
 function sample(y,z){
   // Halfway from x=0 (the parcel) to x=10 (walkway), at the screen.
   const t=5/10;
   return {y:50+(y-50)*t,z:1.25+(z-1.25)*t};
 }
 function blocks(ray,rail){
   return slot(rail)&&Math.abs(ray.y-rails[rail])<=5.6&&ray.z>=1.06&&ray.z<=2.13;
 }
 function check(s,e){
   const watch=sample(e.clerk,2.6),reach=sample(e.clerk,s.low?.5:1.95);
   if(!blocks(watch,s.rail))return "seen";
   if(blocks(reach,s.rail))return "blocked";
   return "clear";
 }
 function act(s,e,action,n){
   if(action==="rail"&&slot(n)){s.rail=s.rail===n?null:n;return "adjust";}
   if(action==="crouch"){s.low=!s.low;return "adjust";}
   if(s.kept||action!=="reach")return "";
   const result=check(s,e);
   if(result==="clear")s.kept=true;
   return result;
 }
 return {home,loft,shelf,key,rails,own,linked,edition,restore,sample,blocks,check,act};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=LowShelf;
