/* A fixed lantern casts a geometric shadow from a movable weather screen. */
"use strict";
const ServiceCourt=(()=>{
 const room="servicecourt";
 const names=Object.freeze(["West","Middle","East"]);
 const lanes=Object.freeze([-3,0,3]);
 const fresh=()=>({screen:-1,side:-1,filed:false,gate:false});
 const traverses=Object.freeze([5.6,4.8,4.1,3.45,2.8]);
 const lampZ=0,screenZ=1.65,half=0.64;
 function design(seed){
   const n=Number(seed)>>>0;
   const trail=n%3,lamp=[-.52,0,.52][Math.floor(n/3)%3];
   const locks=lanes.map((lane)=>lamp+(lane-lamp)*.425);
   return Object.freeze({trail,lamp,locks:Object.freeze(locks)});
 }
 function obscured(board,screen,x,z,margin=.055){
   if(!Number.isInteger(screen)||!names[screen]||z<=screenZ)return false;
   const hit=board.lamp+(x-board.lamp)*(screenZ-lampZ)/(z-lampZ);
   return Math.abs(hit-board.locks[screen])<=half-margin;
 }
 const safe=(board,screen,id)=>Number.isInteger(id)&&Boolean(names[id])&&traverses.every(z=>obscured(board,screen,lanes[id],z));
 function restore(raw,e){
   const s=fresh();
   if(Number.isInteger(raw?.screen)&&names[raw.screen])s.screen=raw.screen;
   if(Number.isInteger(raw?.side)&&names[raw.side]&&safe(e,s.screen,raw.side))s.side=raw.side;
   s.filed=raw?.filed===true&&s.side===e.trail;
   s.gate=raw?.gate===true&&s.screen>=0;
   return s;
 }
 function act(s,e,roomName,key,id){
   if(roomName!==room)return "ignored";
   if(key==="screen"&&s.side<0&&Number.isInteger(id)&&names[id]&&s.screen!==id){s.screen=id;return "screen";}
   if(key==="cross"&&s.side<0&&Number.isInteger(id)&&names[id]){
     if(!safe(e,s.screen,id))return "seen";
     s.side=id;return id===e.trail?"trail":"dry";
   }
   if(key==="gate"&&s.side>=0){s.gate=true;return "gate";}
   if(key==="back"&&s.side>=0&&!s.filed){s.side=-1;return "back";}
   if(key==="recover"&&!s.filed&&s.side===e.trail){s.filed=true;return "filed";}
   return "ignored";
 }
 return Object.freeze({room,names,lanes,half,screenZ,traverses,design,obscured,safe,fresh,restore,act});
})();
if(typeof module!=="undefined"&&module.exports)module.exports=ServiceCourt;
