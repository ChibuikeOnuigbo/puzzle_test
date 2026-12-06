/* Fictional inspection jig. Its paper pocket is not a door lock. */
"use strict";
const KeeperBolt=(()=>{
 const bench="keeperbolt",rear="keeperback";
 const names=Object.freeze(["Upper","Middle","Lower"]);
 const fresh=()=>({rail:-1,lip:0,seen:false,released:false,filed:false});
 function edition(seed){
   const n=Number(seed)>>>0;
   const rail=n%3,lip=Math.floor(n/3)%2;
   return Object.freeze({rail,lip,rearLip:1-lip});
 }
 const fits=(s,e)=>s.rail===e.rail&&s.lip===e.lip;
 function restore(raw,e){
   const s=fresh();
   if(Number.isInteger(raw?.rail)&&names[raw.rail])s.rail=raw.rail;
   s.lip=raw?.lip===1?1:0;s.seen=raw?.seen===true;
   s.released=s.seen&&fits(s,e)&&raw?.released===true;
   s.filed=s.released&&raw.filed===true;
   return s;
 }
 function act(s,e,room,key,value){
   if(room===rear&&key==="see"&&!s.seen){s.seen=true;return "seen";}
   if(room!==bench||s.filed)return "ignore";
   if(key==="rail"&&!s.released&&Number.isInteger(value)&&names[value]){
     s.rail=value;return "rail";
   }
   if(key==="reverse"&&!s.released){s.lip=1-s.lip;return "reverse";}
   if(key==="draw"&&!s.released){
     if(s.rail<0)return "noseat";
     if(!s.seen)return "unseen";
     if(s.rail!==e.rail)return "jam";
     if(s.lip!==e.lip)return "reversejam";
     s.released=true;return "release";
   }
   if(key==="take"&&s.released){s.filed=true;return "filed";}
   return "ignore";
 }
 return Object.freeze({bench,rear,names,edition,fresh,restore,act});
})();
if(typeof module!=="undefined"&&module.exports)module.exports=KeeperBolt;
