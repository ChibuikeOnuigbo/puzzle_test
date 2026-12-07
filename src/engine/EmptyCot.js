/* Read the marks on the wash bay floor, then fold the matching iron cot. */
"use strict";
const EmptyCot=(()=>{
 const home="sillwitness",ward="cotward",bay="cotwash",key="empty-cot";
 const rooms=Object.freeze([ward,bay]),names=Object.freeze(["double cut","slanted chip","round socket"]);
 const owns=id=>rooms.includes(id);
 const linked=(from,to,open)=>from===home&&to===ward&&open===true||from===ward&&(to===home||to===bay)||from===bay&&to===ward;
 const wrap=(n,m)=>(n%m+m)%m;
 function edition(seed){
   const n=(Math.imul((Number(seed)>>>0)^0x4543a2fd,0x9e3779b1)>>>0);
   const cot=n%3,side=(n>>>3)&1;
   const l=(n>>>4)%3,r=wrap(l+1+((n>>>7)&1),3);
   const positions=Array.from({length:3},(_,i)=>{
     if(i===cot)return [l,r];
     if(wrap(i-cot,3)===1)return [l,wrap(r+1,3)];
     return [wrap(l+2,3),r];
   });
   return {cot,side,positions,marks:positions[cot].slice()};
 }
 function restore(raw,e){
   const folded=raw?.folded===e.cot?e.cot:null;
   return {folded,filed:folded!==null&&raw?.filed===true};
 }
 function release(s,e,i,side){
   if(!Number.isInteger(i)||i<0||i>2||!Number.isInteger(side)||side<0||side>1||s.filed||s.folded!==null)return "";
   if(i!==e.cot||side!==e.side)return "still";
   s.folded=i;return "lifted";
 }
 function take(s,e){
   if(s.folded!==e.cot||s.filed)return false;
   s.filed=true;return true;
 }
 return {home,ward,bay,key,names,owns,linked,edition,restore,release,take};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=EmptyCot;
