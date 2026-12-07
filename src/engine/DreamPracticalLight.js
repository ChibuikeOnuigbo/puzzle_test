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
 // A tested segment, not a camera-dependent shadow. Keep both endpoints
 // out so a source touching its mount or a lit cabinet face stays visible.
 const travel=[.002,.998];
 function blocked(source,p,solid){
   let enter=travel[0],exit=travel[1];
   for(const k of ["x","y","z"]){
     const start=source[k],span=p[k]-start,lo=solid[k+"0"],hi=solid[k+"1"];
     if(Math.abs(span)<.001){if(start<lo||start>hi)return false;continue;}
     const a=(lo-start)/span,b=(hi-start)/span;
     enter=Math.max(enter,Math.min(a,b));exit=Math.min(exit,Math.max(a,b));
     if(exit<enter)return false;
   }
   return true;
 }
 function solids(input){
   if(!Array.isArray(input))return [];
   return input.filter(o=>o&&["x","y","z"].every(k=>Number.isFinite(o[k+"0"])&&
     Number.isFinite(o[k+"1"])&&o[k+"0"]<o[k+"1"])).slice(0,3);
 }
 // Equivalent reference for QA. Spatial bounds match the native renderer.
 function pool(source,p,quality,seconds=0,reduced=false,blocks=[]){
   if(p.x<source.zone[0]||p.x>source.zone[1]||p.z<source.zone[2]||p.z>source.zone[3])return 0;
   if(solids(blocks).some(o=>blocked(source,p,o)))return 0;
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
 return Object.freeze({tier,power,pool,config,blocked,solids});
})();
if(typeof module!=="undefined"&&module.exports)module.exports=DreamPracticalLight;
