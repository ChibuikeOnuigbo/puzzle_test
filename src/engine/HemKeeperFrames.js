/* Immutable facing and stride frame for the native Hem keeper. */
"use strict";
const HemKeeperFrames=(()=>{
 const STEPS=[0,-1,0,1],TAU=Math.PI*2;
 const mod=(i,n)=>((i%n)+n)%n;
 function index(v,e){
   const yaw=Math.atan2(v.x-e.position.x,v.z-e.position.z)-(e.facing||0);
   const direction=mod(Math.round(yaw/(TAU/8)),8);
   // Position/stride stop in the AI. Pin the already-selected pose instead
   // of popping back to idle as soon as the beam reaches the keeper.
   const stride=Math.max(0,Number.isFinite(e.stride)?e.stride:0);
   return direction*4+(Math.floor(stride*5)%4);
 }
 function pose(id){
   const i=mod(Math.trunc(Number(id))||0,32),direction=i>>2,phase=i%4;
   const yaw=direction*TAU/8,look=Math.cos(yaw),side=Math.sin(yaw);
   return {direction,phase,look,side,step:STEPS[phase],settle:phase===2?-1:0};
 }
 return Object.freeze({index,pose});
})();
if(typeof module!=="undefined"&&module.exports)module.exports=HemKeeperFrames;
