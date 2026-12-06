"use strict";
// Quarter-turn wing, plan-view metres; prototype, not a playable scene.
const ShutWindGeometry=(()=>{
const travelRadius=1.95, bodyRadius=.31;
const angles=Object.freeze([0,Math.PI/2,Math.PI,Math.PI*1.5]);
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
function wing(angle,r=travelRadius){
 const x=Math.cos(angle)*r,z=Math.sin(angle)*r;
 return Object.freeze({x1:-x,z1:-z,x2:x,z2:z});
}
function distance(x,z,blade) {
 const dx=blade.x2-blade.x1,dz=blade.z2-blade.z1;
 const t=clamp(((x-blade.x1)*dx+(z-blade.z1)*dz)/(dx*dx+dz*dz),0,1);
 return Math.hypot(x-(blade.x1+t*dx),z-(blade.z1+t*dz));
}
// A diameter swept by a quarter turn covers two opposed sectors.
// Constrain staging to the fixed exterior apron, outside the swept disc.
function mayTurn(pos){
 return Number.isFinite(pos?.x)&&Number.isFinite(pos?.z)&&
  Math.hypot(pos.x,pos.z)>=travelRadius+bodyRadius+.06;
}
function touch(angle,pos){
 if(!Number.isFinite(angle)||!Number.isFinite(pos?.x)||!Number.isFinite(pos?.z))return true;
 return distance(pos.x,pos.z,wing(angle))<bodyRadius+.06;
}
function canWalk(angle,a,b){
 if(!Number.isFinite(angle)||![a?.x,a?.z,b?.x,b?.z].every(Number.isFinite))return false;
 const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/(.4*bodyRadius)));
 if(n>200)return false;
 for(let i=0;i<=n;i++){
   const t=i/n;
   if(touch(angle,{x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t}))return false;
 }
 return true;
}
function safeAngle(raw) { return Number.isInteger(raw)&&raw>=0&&raw<angles.length?raw:0; }
const turn=(pose,dir,pos)=>mayTurn(pos)&&(dir===-1||dir===1)?(safeAngle(pose)+dir+4)%4:safeAngle(pose);
return Object.freeze({wing,distance,mayTurn,touch,canWalk,turn,safeAngle,angles,travelRadius,bodyRadius});
})();
if(typeof module!=="undefined"&&module.exports)module.exports=ShutWindGeometry;
