/* A modest bounded pool: scene lights do not alter watcher perception. */
"use strict";
const DreamPracticalLight=(()=>{
 const downward=Object.freeze([0,-1,0]),warm=Object.freeze([1,.63,.32]);
 const tier=quality=>quality==="low"?0:quality==="medium"?.68:1;
 const ramp=(a,b,x)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k);};
 function power(source,quality,seconds,reduced=false){
   const swing=quality==="high"&&!reduced&&source.steady!==true?1+.031*Math.sin(seconds*.77+source.phase)+.018*Math.sin(seconds*1.92+source.phase):1;
   return source.level*tier(quality)*swing;
 }
 // Equivalent reference for QA. Spatial bounds match the native renderer.
 function pool(source,p,quality,seconds=0,reduced=false){
   if(p.x<source.zone[0]||p.x>source.zone[1]||p.z<source.zone[2]||p.z>source.zone[3])return 0;
   const dx=p.x-source.x,dy=p.y-source.y,dz=p.z-source.z,d=Math.hypot(dx,dy,dz),
      axis=source.axis||downward,cosine=(dx*axis[0]+dy*axis[1]+dz*axis[2])/Math.max(d,.0001);
   return power(source,quality,seconds,reduced)*ramp(.19,.89,cosine)/(1+.29*d*d);
 }
 function config({x,y,z,zone,level,phase,axis=downward,tint=warm,steady=false}){
   if(!Array.isArray(zone)||zone.length!==4||![x,y,z,level,phase,...zone].every(Number.isFinite)||level<0||level>1||zone[0]>=zone[1]||zone[2]>=zone[3])throw new TypeError("Invalid practical");
   const vector=v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite);
   if(!vector(axis)||!vector(tint)||tint.some(c=>c<0||c>1)||typeof steady!=="boolean")throw new TypeError("Invalid practical direction or tint");
   const length=Math.hypot(...axis);
   if(!Number.isFinite(length)||length<.0001)throw new TypeError("Degenerate practical direction");
   return Object.freeze({x,y,z,zone:Object.freeze(zone.slice()),level,phase,axis:Object.freeze(axis.map(c=>c/length)),tint:Object.freeze(tint.slice()),steady});
 }
 return Object.freeze({tier,power,pool,config});
})();
if(typeof module!=="undefined"&&module.exports)module.exports=DreamPracticalLight;
